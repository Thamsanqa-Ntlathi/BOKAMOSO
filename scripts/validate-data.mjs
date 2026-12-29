import { readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const root = process.cwd()
const errors = []

function readSource(relativePath) {
  const sourceText = readFileSync(path.join(root, relativePath), 'utf8')
  return ts.createSourceFile(relativePath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
}

function getPropertyName(property, sourceFile) {
  if (!property.name) return ''
  return ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)
    ? property.name.text
    : property.name.getText(sourceFile)
}

function getProperty(object, name, sourceFile) {
  if (!ts.isObjectLiteralExpression(object)) return undefined
  return object.properties.find(
    (property) => ts.isPropertyAssignment(property) && getPropertyName(property, sourceFile) === name,
  )?.initializer
}

function stringValue(node) {
  if (!node) return undefined
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  return undefined
}
function resolvedStringValue(node, sourceFile) {
  const direct = stringValue(node)
  if (direct !== undefined) return direct
  if (node && ts.isIdentifier(node)) return stringValue(findVariableInitializer(sourceFile, node.text))
  return undefined
}

function numberValue(node) {
  if (node && ts.isNumericLiteral(node)) return Number(node.text)
  return undefined
}

function arrayElements(node) {
  return node && ts.isArrayLiteralExpression(node) ? [...node.elements] : []
}

function resolvedArrayElements(node, sourceFile) {
  if (node && ts.isIdentifier(node)) {
    return arrayElements(findVariableInitializer(sourceFile, node.text))
  }
  return arrayElements(node)
}

function findVariableInitializer(sourceFile, variableName) {
  let initializer
  function visit(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === variableName) {
      initializer = node.initializer
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return initializer
}

function assert(condition, message) {
  if (!condition) errors.push(message)
}

function duplicates(values) {
  const seen = new Set()
  const repeated = new Set()
  for (const value of values) {
    if (seen.has(value)) repeated.add(value)
    seen.add(value)
  }
  return [...repeated]
}

const universitySource = readSource('src/data/universities.ts')
const courseSource = readSource('src/data/courses.ts')
const tvetSource = readSource('src/data/tvet.ts')

const universityText = readFileSync(path.join(root, 'src/data/universities.ts'), 'utf8')
const universityRows = [...universityText.matchAll(
  /^[ \t]*id: '([^']+)',\r?\n[ \t]*name: '([^']+)',[\s\S]*?^[ \t]*method: '([^']+)',[\s\S]*?^[ \t]*max: (\d+(?:\.\d+)?),/gm,
)].map((match) => ({
  id: match[1],
  name: match[2],
  method: match[3],
  max: Number(match[4]),
}))

const universityIds = new Set(universityRows.map((row) => row.id).filter(Boolean))
assert(universityRows.length === 26, `Expected 26 public universities; found ${universityRows.length}.`)
assert(duplicates(universityRows.map((row) => row.id).filter(Boolean)).length === 0, 'University IDs must be unique.')
assert(duplicates(universityRows.map((row) => row.name).filter(Boolean)).length === 0, 'University names must be unique.')
const universityObjects = arrayElements(findVariableInitializer(universitySource, 'UNIVERSITIES'))
  .filter(ts.isObjectLiteralExpression)
for (const university of universityObjects) {
  const id = stringValue(getProperty(university, 'id', universitySource))
  const method = stringValue(getProperty(university, 'method', universitySource))
  const note = stringValue(getProperty(university, 'methodNote', universitySource))
  if (method === 'pending') {
    assert(Boolean(note && note.length >= 100),
      `Pending university ${id ?? 'unknown'} needs a specific learner-facing explanation of why its score is unavailable.`)
    assert(!note?.includes('This institution is included in the national directory'),
      `Pending university ${id ?? 'unknown'} still has the generic placeholder admission note.`)
  }
  if (id === 'uzulu') {
    const vibe = stringValue(getProperty(university, 'vibe', universitySource)) ?? ''
    assert(!/\bVUT\b/.test(vibe),
      'UNIZULU directory copy must not accidentally point learners to another university.')
  }
}
for (const row of universityRows) {
  assert(Boolean(row.id && row.name && row.method), `University entry is missing an ID, name or APS method: ${JSON.stringify(row)}`)
  if (row.method === 'pending') assert(row.max === 0, `${row.name} is pending but has a non-zero score maximum.`)
  else assert(typeof row.max === 'number' && row.max > 0, `${row.name} has a configured method but no valid score maximum.`)
}

const apsSource = readSource('src/lib/aps.ts')
const implementedApsMethods = new Set()
let hasFailClosedApsDefault = false
function collectApsMethodCases(node) {
  if (ts.isSwitchStatement(node) && node.expression.getText(apsSource) === 'uni.method') {
    for (const clause of node.caseBlock.clauses) {
      if (ts.isCaseClause(clause) && ts.isStringLiteral(clause.expression)) {
        implementedApsMethods.add(clause.expression.text)
      } else if (ts.isDefaultClause(clause)) {
        hasFailClosedApsDefault = true
      }
    }
  }
  ts.forEachChild(node, collectApsMethodCases)
}
collectApsMethodCases(apsSource)
for (const row of universityRows) {
  if (row.method !== 'pending') {
    assert(implementedApsMethods.has(row.method),
      `${row.name} is configured with APS method "${row.method}", but computeAps has no matching implementation.`)
  }
}
assert(hasFailClosedApsDefault,
  'computeAps must fail closed when an unknown university APS method reaches its scoring switch.')

const courseObjects = arrayElements(findVariableInitializer(courseSource, 'COURSES'))
  .filter(ts.isObjectLiteralExpression)
function collectCoursePushes(node) {
  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'push' &&
    node.expression.expression.getText(courseSource) === 'COURSES'
  ) {
    for (const argument of node.arguments) {
      if (ts.isObjectLiteralExpression(argument)) courseObjects.push(argument)
    }
  }
  ts.forEachChild(node, collectCoursePushes)
}
collectCoursePushes(courseSource)

const courseRows = courseObjects.map((object) => ({
  id: stringValue(getProperty(object, 'id', courseSource)),
  uni: stringValue(getProperty(object, 'uni', courseSource)),
  minAps: numberValue(getProperty(object, 'minAps', courseSource)),
  maxAps: numberValue(getProperty(object, 'maxAps', courseSource)),
  thresholdDescription: resolvedStringValue(getProperty(object, 'thresholdDescription', courseSource), courseSource),
  applicationDeadline: resolvedStringValue(getProperty(object, 'applicationDeadline', courseSource), courseSource),
  programmeSourceUrl: resolvedStringValue(getProperty(object, 'programmeSourceUrl', courseSource), courseSource),
  programmeSourceLabel: resolvedStringValue(getProperty(object, 'programmeSourceLabel', courseSource), courseSource),
  supportingSources: getProperty(object, 'supportingSources', courseSource),
  admissionAlternatives: getProperty(object, 'admissionAlternatives', courseSource),
  admissionReview: resolvedStringValue(getProperty(object, 'admissionReview', courseSource), courseSource),
  requirements: getProperty(object, 'requirements', courseSource),
  nscEndorsement: stringValue(getProperty(object, 'nscEndorsement', courseSource)),
  apsBonusSubjects: getProperty(object, 'apsBonusSubjects', courseSource),
  minApsBySubject: getProperty(object, 'minApsBySubject', courseSource),
  apsMethod: stringValue(getProperty(object, 'apsMethod', courseSource)),
}))
assert(courseRows.length > 0, 'No university course records were discovered.')
assert(duplicates(courseRows.map((row) => row.id).filter(Boolean)).length === 0, 'Course IDs must be unique.')

const coursePatchSource = readSource('src/data/course-verified-updates.ts')
const coursePatchInitializer = findVariableInitializer(coursePatchSource, 'VERIFIED_COURSE_PATCHES')
const coursePatches = arrayElements(coursePatchInitializer).filter(ts.isObjectLiteralExpression)
assert(coursePatches.length > 100, 'Verified course patch module must contain the reviewed programme updates.')
const coursePatchIds = coursePatches.map((item) => stringValue(getProperty(item, 'id', coursePatchSource))).filter(Boolean)
assert(duplicates(coursePatchIds).length === 0, 'Verified course patch IDs must be unique.')
for (const patchId of coursePatchIds) {
  assert(courseRows.some((row) => row.id === patchId), `Verified course patch references unknown course ID "${patchId}".`)
}

// Keep the public APS research board and release audit synchronised with the
// university directory and the live programme catalogue. These are release
// controls: a stale lead count or a missing/prematurely enabled institution
// must fail data validation rather than survive as documentation drift.
const universityDetails = universityObjects.map((object) => ({
  id: stringValue(getProperty(object, 'id', universitySource)),
  name: stringValue(getProperty(object, 'name', universitySource)),
  short: stringValue(getProperty(object, 'short', universitySource)),
  method: stringValue(getProperty(object, 'method', universitySource)),
})).filter((row) => row.id && row.name && row.short && row.method)

const pendingUniversities = universityDetails.filter((row) => row.method === 'pending')
const pendingBoardText = readFileSync(
  path.join(root, 'docs/admissions/2027-pending-aps-verification-board.md'),
  'utf8',
)
const pendingBoardRows = pendingBoardText.split('\n').flatMap((line) => {
  const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean)
  if (
    cells.length < 5 ||
    !/^[A-Z][A-Z0-9]*$/.test(cells[0]) ||
    !/^\d+$/.test(cells[1]) ||
    !/^Pending(?:\b|\s*[—;-])/i.test(cells[cells.length - 1])
  ) return []
  return [{ short: cells[0], programmeLeads: Number(cells[1]) }]
})
const pendingBoardShorts = pendingBoardRows.map((row) => row.short)
if (pendingUniversities.length === 0) {
  assert(pendingBoardText.includes('0 pending institutions'),
    'When all 26 public universities have configured APS methods, the verification board must state 0 pending institutions.')
} else {
  assert(pendingBoardRows.length === pendingUniversities.length,
    'Pending APS board must list exactly the universities whose calculators are pending.')
  assert(duplicates(pendingBoardShorts).length === 0,
    'Pending APS board must not duplicate an institution row.')
  for (const university of pendingUniversities) {
    const boardRow = pendingBoardRows.find((row) => row.short === university.short)
    assert(Boolean(boardRow),
      `Pending APS board is missing ${university.short} (${university.id}).`)
    const liveProgrammeCount = courseRows.filter((row) => row.uni === university.id).length
    assert(boardRow?.programmeLeads === liveProgrammeCount,
      `${university.short} pending-board lead count is ${boardRow?.programmeLeads ?? 'missing'}; the live catalogue contains ${liveProgrammeCount}.`)
  }
  const boardLeadTotal = pendingBoardRows.reduce((total, row) => total + row.programmeLeads, 0)
  const boardSummaryLine = pendingBoardText.split('\n').find((line) => line.startsWith('**Total:**'))
  const countWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
  const pendingInstitutionCountLabel = pendingUniversities.length === 1
    ? 'one pending institution'
    : `${countWords[pendingUniversities.length] ?? String(pendingUniversities.length)} pending institutions`
  assert(Boolean(boardSummaryLine),
    'Pending APS board must publish its total programme-lead and institution counts.')
  assert(boardSummaryLine?.includes(`${boardLeadTotal} programme research leads across ${pendingInstitutionCountLabel}`),
    `Pending APS board total must match ${boardLeadTotal} programme leads across ${pendingUniversities.length} pending institutions.`)
}
const releaseAuditText = readFileSync(
  path.join(root, 'docs/admissions/2027-university-aps-method-release-audit.md'),
  'utf8',
)
const auditSectionStart = releaseAuditText.indexOf('## University-by-university status')
const auditTableSection = auditSectionStart < 0
  ? ''
  : releaseAuditText.slice(auditSectionStart).split('\n## ')[0]
const releaseAuditRows = auditTableSection.split('\n').flatMap((line) => {
  if (!line.startsWith('|')) return []
  const columns = line.split('|')
  return [{ short: columns[1]?.trim() ?? '', state: columns[2]?.trim() ?? '' }]
}).filter((row) => row.short && row.state && row.short !== 'University' && !/^[-:]+$/.test(row.short))
const releaseAuditShorts = releaseAuditRows.map((row) => row.short)
assert(releaseAuditRows.length === universityDetails.length,
  `APS release audit must have one row per public university; found ${releaseAuditRows.length} rows for ${universityDetails.length} universities.`)
assert(duplicates(releaseAuditShorts).length === 0,
  'APS release audit must not duplicate university rows.')
for (const university of universityDetails) {
  const auditRow = releaseAuditRows.find((row) => row.short === university.short)
  assert(Boolean(auditRow),
    `APS release audit is missing ${university.short} (${university.id}).`)
  if (university.method === 'pending') {
    assert(auditRow?.state.includes('Pending — no score'),
      `${university.short} has a pending calculator but the release audit does not mark it pending.`)
  } else {
    assert(!auditRow?.state.includes('Pending — no score'),
      `${university.short} has a configured calculator but the release audit still marks it pending.`)
  }
}
const completionAssessment = releaseAuditText
  .split('## Current completion assessment')[1]
  ?.split('\n## ')[0] ?? ''
const configuredUniversityCount = universityDetails.filter((row) => row.method !== 'pending').length
assert(completionAssessment.includes(
  `- **${universityDetails.length}/${universityDetails.length}** public universities are represented in the directory.`,
), 'APS release audit directory count must match the live university directory.')
assert(completionAssessment.includes(
  `- **${configuredUniversityCount}/${universityDetails.length}** have a configured general or institution/faculty-specific APS/AP/AS scoring method; **${pendingUniversities.length}/${universityDetails.length}** remain in the pending state.`,
), 'APS release audit configured/pending totals must match the live university methods.')
for (const row of courseRows) {
  assert(Boolean(row.id && row.uni), `Course entry is missing an ID or university (ID: ${row.id ?? 'missing'}, university: ${row.uni ?? 'missing'}).`)
  assert(universityIds.has(row.uni), `Course ${row.id} references unknown university ID "${row.uni}".`)
  assert(typeof row.minAps === 'number' && Number.isFinite(row.minAps) && row.minAps >= 0, `Course ${row.id} has an invalid APS/AP threshold.`)
  if (row.minAps === 0) {
    assert(Boolean(row.thresholdDescription && row.thresholdDescription.length >= 30),
      `Course ${row.id} has no numeric APS but is missing its published threshold description.`)
  }
  if (row.applicationDeadline !== undefined) {
    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(row.applicationDeadline)
    assert(Boolean(isoDate),
      `Course ${row.id} has an application deadline that is not an ISO calendar date.`)
    if (isoDate) {
      const [, yearText, monthText, dayText] = isoDate
      const year = Number(yearText)
      const month = Number(monthText)
      const day = Number(dayText)
      const parsedDate = new Date(Date.UTC(year, month - 1, day))
      assert(
        parsedDate.getUTCFullYear() === year &&
          parsedDate.getUTCMonth() === month - 1 &&
          parsedDate.getUTCDate() === day,
        `Course ${row.id} has an impossible application calendar date: ${row.applicationDeadline}.`,
      )
    }
    assert(Boolean(row.programmeSourceUrl),
      `Course ${row.id} needs a direct official source for its application deadline.`)
  }
  if (row.maxAps !== undefined) {
    assert(Number.isFinite(row.maxAps) && row.maxAps >= row.minAps,
      `Course ${row.id} has an invalid maximum APS score for its entry route.`)
  }
  assert(row.nscEndorsement === undefined || ['bachelor', 'diploma'].includes(row.nscEndorsement), `Course ${row.id} has an invalid NSC endorsement rule.`)
  if (row.apsMethod !== undefined) {
    const allowedByUniversity = {
      cput: ['method1', 'method2', 'method3'],
      smu: ['smu-six-excl-lo'],
      uzulu: ['uzulu-six-band7'],
      mut: ['mut-best-six'],
    }
    assert(allowedByUniversity[row.uni]?.includes(row.apsMethod), `Course ${row.id} has an invalid or misplaced APS method "${row.apsMethod}" for ${row.uni}.`)
  }
  if (row.uni === 'cput') {
    assert(Boolean(row.apsMethod), `CPUT course ${row.id} must specify its published APS method.`)
  }
  if (row.programmeSourceUrl) {
    assert(/^https:\/\//.test(row.programmeSourceUrl), `Course ${row.id} has a programme source URL that is not HTTPS.`)
  }
  if (row.programmeSourceLabel !== undefined) {
    assert(Boolean(row.programmeSourceUrl), `Course ${row.id} has a custom programme source label but no primary source URL.`)
    assert(row.programmeSourceLabel.trim().length >= 8,
      `Course ${row.id} has a custom programme source label that is too short.`)
  }
  if (row.supportingSources) {
    const sources = resolvedArrayElements(row.supportingSources, courseSource)
    assert(sources.length > 0, `Course ${row.id} has an empty supporting source list.`)
    for (const source of sources) {
      const label = resolvedStringValue(getProperty(source, 'label', courseSource), courseSource)
      const url = resolvedStringValue(getProperty(source, 'url', courseSource), courseSource)
      assert(Boolean(label && label.trim().length >= 8), `Course ${row.id} has a supporting source without a useful label.`)
      assert(Boolean(url && /^https:\/\//.test(url)), `Course ${row.id} has a supporting source that is missing or not HTTPS.`)
      assert(url !== row.programmeSourceUrl, `Course ${row.id} repeats its primary programme source as a supporting source.`)
    }
  }
  if (row.admissionAlternatives) {
    const alternatives = resolvedArrayElements(row.admissionAlternatives, courseSource)
    assert(alternatives.length > 0, `Course ${row.id} has an empty admission-alternatives list.`)
    for (const alternative of alternatives) {
      const label = resolvedStringValue(getProperty(alternative, 'label', courseSource), courseSource)
      const description = resolvedStringValue(getProperty(alternative, 'description', courseSource), courseSource)
      const sourceUrl = resolvedStringValue(getProperty(alternative, 'sourceUrl', courseSource), courseSource)
      assert(Boolean(label && label.trim().length >= 8), `Course ${row.id} has an admission alternative without a useful label.`)
      assert(Boolean(description && description.trim().length >= 40), `Course ${row.id} has an admission alternative without a clear source description.`)
      assert(Boolean(sourceUrl && /^https:\/\//.test(sourceUrl)), `Course ${row.id} has an admission alternative without an official HTTPS source.`)
    }
  }
  if (row.admissionReview) {
    assert(Boolean(row.programmeSourceUrl), `Course ${row.id} needs a direct programme URL when an admission review is required.`)
    assert(row.admissionReview.trim().length >= 40, `Course ${row.id} has an admission review explanation that is too short.`)
  }
  if (row.apsBonusSubjects) {
    const bonusSubjects = arrayElements(row.apsBonusSubjects).map(stringValue).filter(Boolean)
    assert(bonusSubjects.length > 0, `Course ${row.id} has an empty APS bonus subject list.`)
    for (const subject of bonusSubjects) {
      const referenced = arrayElements(row.requirements).some((requirement) => {
        if (!ts.isObjectLiteralExpression(requirement)) return false
        return resolvedArrayElements(getProperty(requirement, 'anyOf', courseSource), courseSource)
          .map(stringValue)
          .includes(subject)
      })
      assert(referenced, `Course ${row.id} scores bonus subject "${subject}" but does not declare it as a programme requirement.`)
    }
    assert(row.uni === 'wsu', `Course ${row.id} uses WSU-style APS bonus subjects outside WSU.`)
  }
  if (row.apsBonusSubjects) {
    const bonusSubjects = arrayElements(row.apsBonusSubjects).map(stringValue).filter(Boolean)
    assert(bonusSubjects.length > 0, `Course ${row.id} has an empty APS bonus subject list.`)
    for (const subject of bonusSubjects) {
      const referenced = arrayElements(row.requirements).some((requirement) => {
        if (!ts.isObjectLiteralExpression(requirement)) return false
        return resolvedArrayElements(getProperty(requirement, 'anyOf', courseSource), courseSource)
          .map(stringValue)
          .includes(subject)
      })
      assert(referenced, `Course ${row.id} scores bonus subject "${subject}" but does not declare it as a programme requirement.`)
    }
    assert(row.uni === 'wsu', `Course ${row.id} uses WSU-style APS bonus subjects outside WSU.`)
  }
  if (row.minApsBySubject && ts.isObjectLiteralExpression(row.minApsBySubject)) {
    for (const property of row.minApsBySubject.properties) {
      if (!ts.isPropertyAssignment(property)) continue
      const subject = getPropertyName(property, courseSource)
      const threshold = numberValue(property.initializer)
      assert(threshold !== undefined && Number.isFinite(threshold) && threshold >= 0, `Course ${row.id} has an invalid conditional APS threshold for ${subject}.`)
      const definedSubjects = arrayElements(row.requirements).filter(ts.isObjectLiteralExpression)
        .flatMap((requirement) => arrayElements(getProperty(requirement, 'anyOf', courseSource)).map(stringValue))
      assert(definedSubjects.includes(subject), `Course ${row.id} has a conditional APS threshold for ${subject} without a matching subject requirement.`)
    }
  }
  for (const requirement of arrayElements(row.requirements)) {
    if (!ts.isObjectLiteralExpression(requirement)) continue
    const minimum = numberValue(getProperty(requirement, 'min', courseSource))
    const requiredSubjectCount = numberValue(getProperty(requirement, 'minSubjects', courseSource))
    const minimumTotalPoints = numberValue(getProperty(requirement, 'minTotalPoints', courseSource))
    const publishedTotalPoints = numberValue(getProperty(requirement, 'publishedTotalPoints', courseSource))
    const publishedThresholdText = stringValue(getProperty(requirement, 'publishedThresholdText', courseSource))
    const distinctFromPrevious = getProperty(requirement, 'distinctFromPrevious', courseSource)
    if (distinctFromPrevious) {
      assert(distinctFromPrevious.kind === ts.SyntaxKind.TrueKeyword || distinctFromPrevious.kind === ts.SyntaxKind.FalseKeyword,
        `Course ${row.id} has an invalid distinct-subject allocation flag.`)
    }
    const excludedCategories = getProperty(requirement, 'excludeApsCategories', courseSource)
    if (excludedCategories) {
      const allowedCategories = new Set(['category1', 'category2', 'category3'])
      for (const category of arrayElements(excludedCategories).map(stringValue).filter(Boolean)) {
        assert(allowedCategories.has(category), `Course ${row.id} has an invalid excluded APS category "${category}".`)
      }
    }
    if (minimumTotalPoints !== undefined) {
      assert(Number.isFinite(minimumTotalPoints) && minimumTotalPoints > 0,
        `Course ${row.id} has an invalid combined APS points minimum.`)
      assert(row.uni === 'wsu', `Course ${row.id} uses combined WSU APS points outside WSU.`)
      assert(requiredSubjectCount !== undefined && Number.isInteger(requiredSubjectCount) && requiredSubjectCount >= 1,
        `Course ${row.id} has combined APS points but no valid minimum distinct-subject count.`)
    }
    if (publishedTotalPoints !== undefined) {
      assert(Number.isFinite(publishedTotalPoints) && publishedTotalPoints > 0,
        `Course ${row.id} has an invalid published combined subject-points requirement.`)
      assert(row.uni === 'vut',
        `Course ${row.id} uses a published VUT subject-points requirement outside VUT.`)
      assert(requiredSubjectCount !== undefined && Number.isInteger(requiredSubjectCount) && requiredSubjectCount >= 1,
        `Course ${row.id} has a published aggregate points threshold but no distinct-subject count.`)
      assert(Boolean(publishedThresholdText),
        `Course ${row.id} has a published aggregate points threshold without learner-facing wording.`)
    }
    if (requiredSubjectCount !== undefined) {
      const alternativesNode = getProperty(requirement, 'anyOf', courseSource)
      const alternativeCount = resolvedArrayElements(alternativesNode, courseSource).length
      assert(Number.isInteger(requiredSubjectCount) && requiredSubjectCount >= 1 && requiredSubjectCount <= alternativeCount,
        `Course ${row.id} has an invalid minimum distinct-subject count.`)
    }
    if (minimum !== undefined) assert(minimum >= 0 && minimum <= 100, `Course ${row.id} has a subject minimum outside 0–100%.`)
    const alternatives = getProperty(requirement, 'minimumBySubject', courseSource)
    if (alternatives && ts.isObjectLiteralExpression(alternatives)) {
      for (const property of alternatives.properties) {
        if (!ts.isPropertyAssignment(property)) continue
        const threshold = numberValue(property.initializer)
        assert(threshold !== undefined && threshold >= 0 && threshold <= 100, `Course ${row.id} has an invalid alternative-subject threshold.`)
      }
    }
  }
}

const collegeObjects = arrayElements(findVariableInitializer(tvetSource, 'TVET_COLLEGES'))
  .filter(ts.isObjectLiteralExpression)
const collegeNames = new Set()
const canonicalCollegeNames = []
const validProvinces = new Set([
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
])
for (const college of collegeObjects) {
  const name = stringValue(getProperty(college, 'name', tvetSource))
  const province = stringValue(getProperty(college, 'province', tvetSource))
  const website = stringValue(getProperty(college, 'website', tvetSource))
  assert(Boolean(name), 'A TVET college is missing its canonical name.')
  assert(Boolean(website && /^https:\/\//.test(website)),
    `TVET college ${name || '(unnamed)'} must have an official HTTPS website link.`)
  assert(validProvinces.has(province), `TVET college ${name || '(unnamed)'} has an invalid province "${province}".`)
  if (name) {
    canonicalCollegeNames.push(name)
    collegeNames.add(name)
  }
  for (const alias of arrayElements(getProperty(college, 'aliases', tvetSource))) {
    const value = stringValue(alias)
    assert(Boolean(value), `TVET college ${name || '(unnamed)'} has an empty alias.`)
    if (value) collegeNames.add(value)
  }
}
assert(collegeObjects.length === 50, `Expected 50 public TVET colleges; found ${collegeObjects.length}.`)
assert(collegeObjects.every((college) =>
  Boolean(stringValue(getProperty(college, 'website', tvetSource))),
), 'Every one of the 50 public TVET colleges must link to its official website.')
assert(duplicates(canonicalCollegeNames).length === 0, 'Canonical TVET college names must be unique.')

const programmeElements = arrayElements(findVariableInitializer(tvetSource, 'TVET_PROGRAMMES'))
const programmeRows = []
for (const element of programmeElements) {
  if (ts.isObjectLiteralExpression(element)) {
    programmeRows.push({
      id: stringValue(getProperty(element, 'id', tvetSource)),
      saqaId: stringValue(getProperty(element, 'saqaId', tvetSource)),
      programmeCode: stringValue(getProperty(element, 'programmeCode', tvetSource)),
      field: stringValue(getProperty(element, 'field', tvetSource)),
      nsfasAllowances: stringValue(getProperty(element, 'nsfasAllowances', tvetSource)),
      colleges: arrayElements(getProperty(element, 'colleges', tvetSource)).map(stringValue).filter(Boolean),
      sourceSection: stringValue(getProperty(element, 'sourceSection', tvetSource)),
      sourceYear: numberValue(getProperty(element, 'sourceYear', tvetSource)),
      nqfLevel: numberValue(getProperty(element, 'nqfLevel', tvetSource)),
    })
    continue
  }
  if (!ts.isCallExpression(element) || !ts.isIdentifier(element.expression)) continue
  const helperName = element.expression.text
  if (helperName !== 'trade' && helperName !== 'supported') continue
  const isTrade = helperName === 'trade'
  const collegesIndex = isTrade ? 4 : 6
  programmeRows.push({
    id: stringValue(element.arguments[0]),
    saqaId: stringValue(element.arguments[2]),
    programmeCode: stringValue(element.arguments[3]),
    field: isTrade ? 'Engineering & trades' : stringValue(element.arguments[4]),
    nsfasAllowances: isTrade ? 'No' : stringValue(element.arguments[5]),
    colleges: arrayElements(element.arguments[collegesIndex]).map(stringValue).filter(Boolean),
    sourceSection: 'DHET occupational qualifications',
    sourceYear: 2026,
    nqfLevel: isTrade ? undefined : numberValue(element.arguments[7]),
  })
}
assert(programmeRows.length >= 40, `Expected at least 40 DHET TVET programme/provider entries; found ${programmeRows.length}.`)
assert(duplicates(programmeRows.map((row) => row.id).filter(Boolean)).length === 0, 'TVET programme IDs must be unique.')
const collegeOfferingElements = arrayElements(findVariableInitializer(tvetSource, 'TVET_COLLEGE_OFFERINGS'))
const collegeOfferingRows = collegeOfferingElements
  .filter(ts.isCallExpression)
  .map((element) => ({
    id: resolvedStringValue(element.arguments[0], tvetSource),
    college: resolvedStringValue(element.arguments[1], tvetSource),
    programme: resolvedStringValue(element.arguments[2], tvetSource),
    system: resolvedStringValue(element.arguments[3], tvetSource),
    levelLabel: resolvedStringValue(element.arguments[4], tvetSource),
    sourceUrl: resolvedStringValue(element.arguments[5], tvetSource),
    campus: resolvedStringValue(element.arguments[6], tvetSource),
    statusNote: resolvedStringValue(element.arguments[7], tvetSource),
    statusSourceUrl: resolvedStringValue(element.arguments[8], tvetSource),
    sourceCheckedAt: resolvedStringValue(element.arguments[9], tvetSource),
    sourceYear: numberValue(element.arguments[10]),
    saqaId: resolvedStringValue(element.arguments[11], tvetSource),
    durationLabel: resolvedStringValue(element.arguments[12], tvetSource),
    entryRequirements: resolvedStringValue(element.arguments[13], tvetSource),
  }))
assert(collegeOfferingRows.length >= 70,
  `Expected at least 70 college-page programme listings; found ${collegeOfferingRows.length}.`)
assert(duplicates(collegeOfferingRows.map((row) => row.id).filter(Boolean)).length === 0,
  'College-page TVET offering IDs must be unique.')
const collegeOfferingColleges = new Set()
// College-page source tranches can be rechecked independently. Validate every
// explicitly configured date rather than requiring one shared date for all rows.
const sourceCheckedAtDates = [...tvetSource.getText().matchAll(
  /const\s+[A-Z0-9_]*SOURCE_CHECK_DATE\s*=\s*'([^']+)'/g,
)].map((match) => match[1])
assert(sourceCheckedAtDates.length > 0 && sourceCheckedAtDates.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)),
  'College-page TVET entries need valid source-check dates for every source tranche.')
for (const row of collegeOfferingRows) {
  assert(Boolean(row.id && row.college && row.programme),
    'A college-page TVET offering is missing its ID, college or programme name.')
  assert(canonicalCollegeNames.includes(row.college),
    `College-page offering ${row.id} must use a canonical public-college name, not an alias: "${row.college}".`)
  assert(['NC(V)', 'NATED / Report 191', 'Occupational qualification'].includes(row.system),
    `College-page offering ${row.id} has an unsupported qualification system.`)
  assert(Boolean(row.levelLabel && row.levelLabel.length >= 6),
    `College-page offering ${row.id} must state its published level or that the source does not specify it.`)
  assert(Boolean(row.sourceUrl && /^https:\/\//.test(row.sourceUrl)),
    `College-page offering ${row.id} must have an official HTTPS source URL.`)
  if (row.campus !== undefined) assert(row.campus.trim().length > 0,
    `College-page offering ${row.id} has an empty campus label.`)
  assert(Boolean(row.statusNote) === Boolean(row.statusSourceUrl),
    `College-page offering ${row.id} must provide both a transition note and official source, or neither.`)
  if (row.statusNote) {
    assert(row.statusNote.length >= 60,
      `College-page offering ${row.id} has an incomplete transition note.`)
    assert(/^https:\/\//.test(row.statusSourceUrl ?? ''),
      `College-page offering ${row.id} has an invalid transition-source URL.`)
  }
  if (row.sourceYear !== undefined) {
    assert(Number.isInteger(row.sourceYear) && row.sourceYear >= 2000 && row.sourceYear <= 2100,
      `College-page offering ${row.id} has an invalid source edition year.`)
  }
  if (row.saqaId !== undefined) {
        assert(/^\d{4,8}$/.test(row.saqaId),
      `College-page offering ${row.id} has an invalid SAQA identifier.`)
  }
  if (row.durationLabel !== undefined) {
    assert(row.durationLabel.trim().length >= 3,
      `College-page offering ${row.id} has an empty duration label.`)
  }
  if (row.entryRequirements !== undefined) {
    assert(row.entryRequirements.trim().length >= 20,
      `College-page offering ${row.id} has incomplete source-backed entry wording.`)
  }
  if (row.college) collegeOfferingColleges.add(row.college)
}
assert(collegeOfferingColleges.size >= 3,
  'The pilot college-page catalogue should cover at least three public TVET colleges.')
assert(collegeOfferingRows.some((row) => row.system === 'Occupational qualification'),
  'College-published occupational routes must remain distinct from the DHET provider snapshot.')

for (const row of programmeRows) {
  assert(Boolean(row.id), 'A TVET programme is missing its ID.')
  assert(Boolean(row.saqaId), `TVET programme ${row.id} is missing its SAQA ID.`)
  assert(Boolean(row.programmeCode), `TVET programme ${row.id} is missing its programme number.`)
  assert(Boolean(row.field), `TVET programme ${row.id} is missing its field.`)
  assert(['Yes', 'No', 'Not stated'].includes(row.nsfasAllowances),
    `TVET programme ${row.id} has an invalid source NSFAS allowance value.`)
  assert(['DHET occupational qualifications', 'Dual System Pilot Project'].includes(row.sourceSection),
    `TVET programme ${row.id} has an invalid source section.`)
  assert(row.sourceYear === 2026, `TVET programme ${row.id} has an unexpected source year.`)
  if (row.nqfLevel !== undefined) {
    assert(Number.isInteger(row.nqfLevel) && row.nqfLevel >= 1 && row.nqfLevel <= 10,
      `TVET programme ${row.id} has an invalid NQF level.`)
  }
  assert(duplicates(row.colleges).length === 0, `TVET programme ${row.id} repeats a provider name.`)
  for (const collegeName of row.colleges) {
    assert(collegeNames.has(collegeName), `TVET programme ${row.id} references unknown college "${collegeName}".`)
  }
}

if (errors.length > 0) {
  console.error('Bokamoso data validation failed:')
  for (const error of errors) console.error(` - ${error}`)
  process.exitCode = 1
} else {
  const configuredCount = universityRows.filter((row) => row.method !== 'pending').length
  console.log(`Bokamoso data checks passed: ${universityRows.length} universities (${configuredCount} configured APS/AP methods), ${courseRows.length} programme records, ${collegeObjects.length} public TVET colleges, ${programmeRows.length} DHET TVET qualification/provider records, and ${collegeOfferingRows.length} college-page programme listings across ${collegeOfferingColleges.size} colleges.`)
}
