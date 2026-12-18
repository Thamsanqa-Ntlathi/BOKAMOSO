import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'

const tsApi = ts.default ?? ts

function compileModule(path, replacements = []) {
  const source = readFileSync(resolve(process.cwd(), path), 'utf8')
  let javascript = tsApi.transpileModule(source, {
    compilerOptions: {
      module: tsApi.ModuleKind.ESNext,
      target: tsApi.ScriptTarget.ES2022,
      jsx: tsApi.JsxEmit.ReactJSX,
    },
    fileName: path,
  }).outputText

  for (const [specifier, replacement] of replacements) {
    javascript = javascript
      .replaceAll(`from '${specifier}'`, `from '${replacement}'`)
      .replaceAll(`from "${specifier}"`, `from "${replacement}"`)
  }

  return `data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`
}

const subjectsModule = compileModule('src/data/subjects.ts')
const coursesModule = compileModule('src/data/courses.ts', [
  ['./subjects', subjectsModule],
])
const apsModule = compileModule('src/lib/aps.ts', [
  ['@/data/subjects', subjectsModule],
])
const universitiesModule = compileModule('src/data/universities.ts', [
  ['./subjects', subjectsModule],
])
const matchingModule = compileModule('src/lib/matching.ts', [
  ['@/data/courses', coursesModule],
  ['@/data/subjects', subjectsModule],
  ['./aps', apsModule],
])

const [subjects, aps, matching, courses, universities] = await Promise.all([
  import(subjectsModule),
  import(apsModule),
  import(matchingModule),
  import(coursesModule),
  import(universitiesModule),
])

const { band7, band8, computeAps, matricPassType, apsDisplayDecimals } = aps
const { evaluateCourse, matchesForUniversity, allMatches, findAlternatives } = matching
const { COURSES } = courses
const { UNIVERSITIES } = universities

let assertions = 0
function check(condition, message) {
  assert.ok(condition, message)
  assertions += 1
}

function same(actual, expected, message) {
  assert.equal(actual, expected, message)
  assertions += 1
}

same(apsDisplayDecimals('univen'), 1, 'UNIVEN decimal APS remains visible in the results UI')
same(apsDisplayDecimals('cput'), 1, 'CPUT raw-percentage APS displays one decimal place')
same(apsDisplayDecimals('rhodes'), 1, 'Rhodes decimal APS remains visible in the results UI')
same(apsDisplayDecimals('maties'), 1, 'Stellenbosch decimal APS remains visible in the results UI')
same(apsDisplayDecimals('dut'), 0, 'DUT integer-based APS is displayed without unnecessary decimals')
same(apsDisplayDecimals('ufs'), 0, 'Integer-based UFS AP is displayed without unnecessary decimals')
same(apsDisplayDecimals('pending'), 0, 'Pending score precision is irrelevant and remains integer default')

function profile(markEntries, grade = '12', nscCertificateSubjects) {
  return {
    name: 'Test learner',
    grade,
    province: 'Limpopo',
    interests: [],
    subjects: Object.entries(markEntries).map(([subject, mark]) => ({ subject, mark })),
    ...(nscCertificateSubjects ? { nscCertificateSubjects } : {}),
  }
}

function university(id, method, max, extra = {}) {
  return {
    id,
    name: id.toUpperCase(),
    short: id.toUpperCase(),
    city: '',
    province: '',
    method,
    methodNote: 'Test fixture',
    scaleLabel: `out of ${max}`,
    max,
    website: 'https://example.org',
    vibe: 'Test fixture',
    ...extra,
  }
}

function course(uni, overrides = {}) {
  return {
    id: 'test-course',
    uni: uni.id,
    name: 'Test programme',
    faculty: 'Test faculty',
    minAps: 1,
    requirements: [],
    careers: [],
    ...overrides,
  }
}

// Validate every subject reference in the live course and university data.
const knownSubjectKeys = new Set(subjects.SUBJECTS.map((subject) => subject.key))
const knownUniversityIds = new Set(UNIVERSITIES.map((institution) => institution.id))
const smuInstitution = UNIVERSITIES.find((institution) => institution.id === 'smu')
check(smuInstitution?.methodNote.includes('current APS or selection formula has not yet been verified'), 'SMU keeps its own pending-method explanation')
const tutInstitution = UNIVERSITIES.find((institution) => institution.id === 'tut')
same(tutInstitution?.method, 'pending', 'TUT remains unscored until its programme-specific APS rules are reconciled')
check(tutInstitution?.methodNote.includes('programme-specific weighting of required and critical subjects'), 'TUT pending card explains its official programme-specific scoring policy')
check(tutInstitution?.methodNote.includes('exact common six-subject score basket is not established'), 'TUT pending card does not imply that a generic six-best formula is verified')
const tutRoutes = COURSES.filter((item) => item.uni === 'tut')
same(tutRoutes.length, 4, 'Four selected 2027 TUT engineering routes are included')
check(tutRoutes.every((item) => item.minAps === undefined && typeof item.publishedApsMinimum === 'number' && Boolean(item.selectionNote) && Boolean(item.sourceUrl)), 'TUT routes retain published APS minimums without pretending the learner score is calculable')
const tutEngineeringProfile = profile({
  'sepedi-hl': 65,
  'english-fal': 65,
  maths: 70,
  'physical-sciences': 65,
  'life-sciences': 60,
  geography: 60,
  accounting: 60,
  'life-orientation': 60,
})
const tutMechanical = tutRoutes.find((item) => item.id === 'tut-bengtech-mechanical')
check(Boolean(tutMechanical), 'TUT Mechanical Engineering route is present')
const tutMechanicalMatch = evaluateCourse(tutMechanical, tutInstitution, tutEngineeringProfile)
same(tutMechanicalMatch.status, 'pending', 'TUT route remains pending even when all encoded subject gates are met')
check(tutMechanicalMatch.gaps.some((gap) => gap.includes('publishes an APS minimum of 28')), 'TUT route reports its published threshold without comparing an unverified score')
check(!tutMechanicalMatch.gaps.some((gap) => gap.startsWith('Incomplete APS estimate')), 'TUT score-pending routes do not falsely tell learners to add marks to complete an unverified calculator')
check(!tutMechanicalMatch.gaps.some((gap) => gap.includes('APS 0 vs 28')), 'TUT route never compares a fabricated zero score with the published threshold')
const tutElectrical = tutRoutes.find((item) => item.id === 'tut-bengtech-electrical')
check(Boolean(tutElectrical?.minimumSubjectGroup), 'TUT Electrical Engineering includes its three additional-subject gate')
const tutElectricalMatch = evaluateCourse(tutElectrical, tutInstitution, tutEngineeringProfile)
check(!tutElectricalMatch.gaps.some((gap) => gap.includes('Three additional subjects')), 'TUT Electrical passes the three additional-subject gate with three further subjects at 50%+')
const tutElectricalMissingExtras = evaluateCourse(tutElectrical, tutInstitution, profile({
  'sepedi-hl': 65,
  'english-fal': 65,
  maths: 70,
  'physical-sciences': 65,
  'life-orientation': 60,
}))
check(tutElectricalMissingExtras.gaps.some((gap) => gap.includes('Three additional subjects')), 'TUT Electrical flags missing additional subjects separately from its score check')
same(allMatches(tutEngineeringProfile, [tutInstitution]).length, 0, 'Pending-score TUT routes are never presented as confirmed recommendations to the AI guide')
same(findAlternatives('engineer', tutEngineeringProfile, [tutInstitution]).length, 0, 'Unverified TUT score routes are excluded from automated alternatives')
const univenCourses = COURSES.filter((item) => item.uni === 'univen')
same(univenCourses.length, 48, 'Forty-eight selected UNIVEN 2027 programme routes are included')
check(univenCourses.every((item) => item.sourceUrl === 'https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf'), 'Every selected UNIVEN route links to the official 2027 prospectus')
const univenNursing = univenCourses.find((item) => item.id === 'univen-bachelor-nursing')
check(Boolean(univenNursing), 'UNIVEN Bachelor of Nursing route is present')
const univenNursingMatch = evaluateCourse(univenNursing, UNIVERSITIES.find((item) => item.id === 'univen'), profile({
  'english-hl': 65, 'maths': 55, 'physical-sciences': 65, 'life-sciences': 65,
  'geography': 60, 'accounting': 55, 'sepedi-hl': 70, 'life-orientation': 90,
}, '12', ['sepedi-hl', 'english-hl', 'maths', 'physical-sciences', 'life-sciences', 'geography', 'life-orientation']))
same(univenNursingMatch.aps.total, 43.5, 'UNIVEN Nursing applicant reaches the published 38-point score before certificate endorsement is considered')
same(univenNursingMatch.aps.complete, true, 'UNIVEN score is complete with seven eligible academic subjects plus LO')
same(univenNursingMatch.status, 'qualify', 'UNIVEN Nursing can confirm its subject and Bachelor endorsement checks after the learner selects the certified seven NSC subjects')
const univenNursingAgricultureOnly = evaluateCourse(univenNursing, UNIVERSITIES.find((item) => item.id === 'univen'), profile({
  'english-hl': 65, 'maths': 55, 'physical-sciences': 65, 'agricultural-sciences': 65,
  'geography': 60, 'accounting': 55, 'sepedi-hl': 70, 'life-orientation': 90,
}, '12', ['sepedi-hl', 'english-hl', 'maths', 'physical-sciences', 'agricultural-sciences', 'geography', 'life-orientation']))
check(univenNursingAgricultureOnly.gaps.some((gap) => gap.startsWith('Life Sciences')), 'UNIVEN Nursing does not substitute Agricultural Sciences for its explicitly required Life Sciences')
const univenNursingWrongScience = evaluateCourse(univenNursing, UNIVERSITIES.find((item) => item.id === 'univen'), profile({
  'english-hl': 65, 'maths': 55, 'physical-sciences': 55, 'life-sciences': 65,
  'geography': 60, 'accounting': 55, 'sepedi-hl': 70, 'life-orientation': 90,
}, '12', ['sepedi-hl', 'english-hl', 'maths', 'physical-sciences', 'life-sciences', 'geography', 'life-orientation']))
check(univenNursingWrongScience.gaps.some((gap) => gap.startsWith('Physical Sciences')), 'UNIVEN Nursing flags Physical Sciences below its 60% programme minimum')
const univenElectricalSubjectPool = univenCourses.find((item) => item.id === 'univen-bed-senior-fet-humanities')
const univenBedProfile = profile({
  'english-hl': 60, 'sepedi-hl': 55, 'tshivenda-hl': 55, 'maths': 40,
  'physical-sciences': 40, 'life-sciences': 40, 'geography': 40, 'history': 40,
  'accounting': 40, 'life-orientation': 50,
})
check(Boolean(univenElectricalSubjectPool), 'UNIVEN BEd Humanities stream is present')
const univenBedMatch = evaluateCourse(univenElectricalSubjectPool, UNIVERSITIES.find((item) => item.id === 'univen'), univenBedProfile)
check(!univenBedMatch.gaps.some((gap) => gap.includes('Two subjects from History, Geography')), 'UNIVEN BEd Humanities accepts two qualifying subjects in the same named stream')
const univenScienceBsc = univenCourses.find((item) => item.id === 'univen-bsc-computer-science')
check(Boolean(univenScienceBsc?.minimumSubjectsAtLevel), 'UNIVEN BSc routes enforce the general four-subject 50% rule')
const umpInstitution = UNIVERSITIES.find((institution) => institution.id === 'ump')
const unizuluInstitution = UNIVERSITIES.find((institution) => institution.id === 'uzulu')
same(umpInstitution?.method, 'pending', 'UMP remains unscored until the institution-wide APS basket is verified beyond the BEd-specific rule')
same(unizuluInstitution?.method, 'pending', 'UNIZULU remains unscored until current faculty-specific APS baskets are reconciled')
const mutInstitution = UNIVERSITIES.find((institution) => institution.id === 'mut')
same(mutInstitution?.method, 'pending', 'MUT remains unscored until its full 2027 scoring and exclusion rules are verified')
check(mutInstitution?.methodNote.includes('best five subjects'), 'MUT pending card reports the official best-five faculty aggregate evidence')
check(mutInstitution?.methodNote.includes('does not define the universal Life Orientation treatment or the 0–39% scoring rule'), 'MUT pending card preserves the unresolved LO and lower-band rules')
check(mutInstitution?.methodNote.includes('six recognised NSC 20-credit subjects'), 'MUT pending card distinguishes registration subject count from APS basket')
check(mutInstitution?.methodNote.includes('best-six, Life-Orientation-excluded rule for selected Information Technology routes'), 'MUT pending card preserves the official IT-specific best-six exception')
check(mutInstitution?.methodNote.includes('five subjects at level 4 for diploma study'), 'MUT pending card reports the current minimum subject-level rule')
check(umpInstitution?.methodNote.includes('halves the Life Orientation rating'), 'UMP pending card explains the verified BEd-only half-LO method without generalizing it')
check(umpInstitution?.methodNote.includes('institution-wide APS basket'), 'UMP pending card identifies the unresolved institution-wide rule')
check(unizuluInstitution?.methodNote.includes('Education publishes an 8-point percentage scale'), 'UNIZULU pending card explains the Education scoring evidence')
check(unizuluInstitution?.methodNote.includes('Science describes a 7-point NSC-level scale'), 'UNIZULU pending card explains the conflicting Science scoring evidence')
check(unizuluInstitution?.methodNote.includes('worked example does not clearly establish'), 'UNIZULU pending card flags the unresolved 2027 booklet subject basket')
const pendingUmpAps = computeAps(umpInstitution, profile({ 'english-hl': 90, maths: 90, 'life-orientation': 90, geography: 80, history: 80, 'physical-sciences': 80, 'life-sciences': 80 }))
same(pendingUmpAps.complete, false, 'UMP must not display a provisional score from a faculty-specific formula')
same(pendingUmpAps.total, 0, 'UMP pending method must not fabricate a numeric APS')
const courseIds = new Set()
const ulProgrammeRecords = COURSES.filter((item) => item.uni === 'ul')
same(ulProgrammeRecords.length, 48, 'UL selected programme catalogue retains its 48 reviewed routes')
check(
  ulProgrammeRecords.every((item) => item.sourceUrl === 'https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf'),
  'Every selected UL programme links to the public University of Limpopo 2027 prospectus, not its staging host',
)
function validateGroup(group, label) {
  check(Array.isArray(group) && group.length > 0, `${label} has a non-empty subject group`)
  for (const key of group) {
    check(knownSubjectKeys.has(key), `${label} uses known NSC subject key "${key}"`)
  }
}
function validateRequirement(requirement, label) {
  validateGroup(requirement.anyOf, label)
  check(Number.isFinite(requirement.min) && requirement.min >= 0 && requirement.min <= 100, `${label} has a valid percentage threshold`)
}
for (const institution of UNIVERSITIES) {
  for (const requirement of institution.generalRequirements ?? []) {
    validateRequirement(requirement, `${institution.id} general requirement`)
  }
  if (institution.minimumSubjectsAtLevel?.anyOf) {
    validateGroup(institution.minimumSubjectsAtLevel.anyOf, `${institution.id} minimum-subject rule`)
  }
  if (institution.additionalMinimumSubjectsAtLevel) {
    const rule = institution.additionalMinimumSubjectsAtLevel
    check(Number.isInteger(rule.count) && rule.count > 0, `${institution.id} additional subject rule has a positive subject count`)
    check(Number.isFinite(rule.min) && rule.min >= 0 && rule.min <= 100, `${institution.id} additional subject rule has a valid percentage threshold`)
    if (rule.anyOf) validateGroup(rule.anyOf, `${institution.id} additional minimum-subject rule`)
  }
}
for (const item of COURSES) {
  check(!courseIds.has(item.id), `course ID "${item.id}" is unique`)
  courseIds.add(item.id)
  check(knownUniversityIds.has(item.uni), `course "${item.id}" maps to a public university`)
  for (const [index, requirement] of (item.requirements ?? []).entries()) {
    validateRequirement(requirement, `${item.id} requirement ${index + 1}`)
  }
  for (const [index, requirement] of (item.oneOfRequirements ?? []).entries()) {
    validateRequirement(requirement, `${item.id} alternative ${index + 1}`)
  }
  for (const [index, alternatives] of (item.alternativeRequirementGroups ?? []).entries()) {
    for (const requirement of alternatives) validateRequirement(requirement, `${item.id} alternative group ${index + 1}`)
  }
  if (item.uni === 'cput') {
    check(['method1', 'method2', 'method3'].includes(item.cputApsMethod), `CPUT course "${item.id}" selects a published APS formula`)
    check(item.apsScaleLabel === 'out of 60' || item.apsScaleLabel === 'out of 80', `CPUT course "${item.id}" has the correct method-specific score scale`)
  } else {
    check(!item.cputApsMethod, `Non-CPUT course "${item.id}" does not carry a CPUT-only score formula`)
  }
  if (item.apsSubjectGroups) {
    for (const [index, group] of item.apsSubjectGroups.entries()) validateGroup(group, `${item.id} APS basket ${index + 1}`)
  }
  if (item.minimumSubjectGroup) validateGroup(item.minimumSubjectGroup.anyOf, `${item.id} minimum-subject group`)
  for (const [index, group] of (item.combinedSubjectPoints?.subjectGroups ?? []).entries()) {
    validateGroup(group, `${item.id} combined AP group ${index + 1}`)
  }
}

same(COURSES.length, 439, 'The selected programme catalogue contains 439 records, including 64 UFH, 46 VUT, 48 UNIVEN and four TUT routes')
same(UNIVERSITIES.filter((institution) => institution.method !== 'pending').length, 18, 'Eighteen of 26 university scoring methods are enabled')
same(UNIVERSITIES.filter((institution) => institution.method === 'pending').length, 8, 'Eight universities remain pending until their complete method is verified')
same(COURSES.filter((item) => item.uni === 'nmu').length, 15, 'Fifteen selected NMU 2027 programme records are present')
same(COURSES.filter((item) => item.uni === 'cput').length, 17, 'Seventeen selected CPUT 2027 programme routes are present')

// Smoke-test every published programme against a complete, valid profile.
// This catches bad subject references, unhandled requirement combinations,
// NaN scores, and status regressions that a few hand-picked fixtures miss.
const fullProfile = profile(Object.fromEntries(
  subjects.SUBJECTS.map((subject) => [subject.key, 70]),
))
for (const institution of UNIVERSITIES) {
  // Wits and UWC use institution-specific seven-subject baskets. Use a
  // realistic NSC-sized fixture for these summary scores while retaining the
  // broad profile for course-level subject and matching smoke tests.
  const scoringProfile = ['wits', 'uwc'].includes(institution.id)
    ? profile({
        'english-hl': 70,
        maths: 70,
        'physical-sciences': 70,
        'life-sciences': 70,
        geography: 70,
        accounting: 70,
        'life-orientation': 70,
      })
    : fullProfile
  const result = aps.computeAps(institution, scoringProfile)
  check(Number.isFinite(result.total), `${institution.id} produces a finite score`)
  check(result.total >= 0 && result.total <= institution.max, `${institution.id} score stays within its published scale`)
  const institutionCourses = COURSES.filter((item) => item.uni === institution.id)
  const matches = institution.id === 'cput'
    ? institutionCourses.map((item) => matching.evaluateCourse(item, institution, fullProfile))
    : matchesForUniversity(institution, fullProfile)
  same(matches.length, institutionCourses.length, `${institution.id} evaluates every selected programme`)
  for (const match of matches) {
    check(Number.isFinite(match.aps.total), `${match.course.id} produces a finite programme APS/AP`)
    check(['qualify', 'close', 'pending', 'miss'].includes(match.status), `${match.course.id} returns a valid match status`)
    check(match.gaps.every((gap) => typeof gap === 'string' && gap.length > 0), `${match.course.id} has valid gap messages`)
  }
}
same(
  matchesForUniversity(UNIVERSITIES.find((item) => item.id === 'unisa'), fullProfile).length,
  COURSES.filter((item) => item.uni === 'unisa').length,
  'UNISA programme routes are all evaluated by the institution matcher',
)

same(band7(0), 1, 'The NSC 1–7 band maps 0–29% to one point')
same(band7(80), 7, 'The NSC 1–7 band maps 80–100% to seven points')
same(band8(90), 8, 'The extended band maps 90–100% to eight points')

const nmu = university('nmu', 'nmu', 607, { scoreLabel: 'Applicant Score (AS)' })
const nmuSeven = {
  ...profile({
    'sepedi-hl': 80,
    'english-fal': 70,
    maths: 60,
    'physical-sciences': 70,
    'life-sciences': 65,
    geography: 75,
    'life-orientation': 80,
  }),
  schoolQuintile: '2',
}
const nmuSevenResult = computeAps(nmu, nmuSeven)
same(nmuSevenResult.total, 427, 'NMU adds six percentages directly and awards the verified 7-point quintile bonus')
same(nmuSevenResult.counted.length, 6, 'NMU Applicant Score uses six 20-credit subjects')
same(nmuSevenResult.complete, true, 'NMU seven-subject calculation is complete when quintile and LO are known')
check(!nmuSevenResult.counted.some((item) => item.subject === 'life-orientation'), 'NMU excludes LO from the six-subject score')
const nmuEight = {
  ...profile({
    'sepedi-hl': 80,
    'english-fal': 70,
    maths: 60,
    'physical-sciences': 70,
    'life-sciences': 65,
    geography: 75,
    history: 90,
    'life-orientation': 80,
  }),
  schoolQuintile: '4',
}
const nmuEightResult = computeAps(nmu, nmuEight, [['history']])
same(nmuEightResult.total, 445, 'NMU eight-subject route prioritises a programme-required subject and does not award quintile bonus')
check(nmuEightResult.counted.some((item) => item.subject === 'history'), 'NMU includes the programme-required subject in the six-subject basket')
same(nmuEightResult.complete, true, 'NMU eight-subject calculation is complete with required subject and quintile known')
const nmuUnknownQuintile = computeAps(nmu, profile({
  'sepedi-hl': 80,
  'english-fal': 70,
  maths: 60,
  'physical-sciences': 70,
  'life-sciences': 65,
  geography: 75,
  'life-orientation': 80,
}))
same(nmuUnknownQuintile.total, 420, 'NMU shows the base Applicant Score when school quintile is unknown')
same(nmuUnknownQuintile.complete, false, 'NMU score remains provisional until the school quintile is confirmed')
const nmuTechnicalMaths = {
  ...profile({
    'sepedi-hl': 80,
    'english-fal': 70,
    'tech-maths': 60,
    'physical-sciences': 70,
    'life-sciences': 65,
    geography: 75,
    'life-orientation': 80,
  }),
  schoolQuintile: '4',
}
const nmuTechnicalMathsResult = computeAps(nmu, nmuTechnicalMaths)
same(nmuTechnicalMathsResult.total, 420, 'NMU recognises Technical Mathematics as the compulsory third fundamental subject')
same(nmuTechnicalMathsResult.complete, true, 'NMU Technical Mathematics route can produce a complete score')
const nmuNoLoKnownQuintile = computeAps(nmu, {
  ...profile({
    'sepedi-hl': 80,
    'english-fal': 70,
    maths: 60,
    'physical-sciences': 70,
    'life-sciences': 65,
    geography: 75,
  }),
  schoolQuintile: '4',
})
same(nmuNoLoKnownQuintile.total, 420, 'NMU does not fabricate a quintile bonus when LO is missing')
same(nmuNoLoKnownQuintile.complete, false, 'NMU keeps the subject-count route provisional until LO is entered')
const nmuOverlappingRequirements = computeAps(nmu, nmuEight, [['maths'], ['physical-sciences']])
same(nmuOverlappingRequirements.total, 445, 'NMU programme-required Mathematics already counted as a fundamental is not counted twice')
same(nmuOverlappingRequirements.complete, true, 'Overlapping fundamental and programme subject groups do not falsely mark NMU incomplete')
const nmuElectricalCourse = courses.COURSES.find((item) => item.id === 'nmu-bengtech-electrical')
const nmuElectricalMatch = matching.evaluateCourse(
  nmuElectricalCourse,
  nmu,
  {
    ...profile({
      'sepedi-hl': 80,
      'english-fal': 70,
      maths: 60,
      'physical-sciences': 70,
      'life-sciences': 65,
      geography: 75,
      'life-orientation': 80,
    }),
    schoolQuintile: '4',
  },
)
same(nmuElectricalMatch.aps.complete, true, 'NMU engineering programme basket remains complete when Mathematics is both fundamental and programme-required')
same(nmuElectricalMatch.status, 'qualify', 'NMU electrical engineering route qualifies when the verified score and subject minimums are met')
const nmuTechnicalEngineeringMatch = matching.evaluateCourse(
  nmuElectricalCourse,
  nmu,
  nmuTechnicalMaths,
)
same(nmuTechnicalEngineeringMatch.status, 'qualify', 'NMU electrical engineering route accepts the published Technical Mathematics pathway')

const wits = UNIVERSITIES.find((item) => item.id === 'wits')
const witsResult = computeAps(wits, profile({
  'english-hl': 70,
  maths: 70,
  'physical-sciences': 70,
  'life-sciences': 70,
  geography: 70,
  accounting: 70,
  'life-orientation': 70,
}))
same(witsResult.counted.length, 7, 'Wits score uses six academic subjects plus Life Orientation')
same(witsResult.total, 42, 'Wits seven-subject fixture stays within its published 56-point scale')
same(witsResult.max, 56, 'Wits retains its published maximum')

for (const key of [
  'ap-further-studies-afrikaans',
  'ap-further-studies-english',
  'ap-further-studies-mathematics',
  'ap-further-studies-physics',
]) {
  check(subjects.SUBJECTS.some((subject) => subject.key === key), `IEB Further Studies subject "${key}" is available in the learner subject selector`)
}
const witsEightResult = computeAps(wits, profile({
  'english-hl': 70,
  maths: 70,
  'physical-sciences': 70,
  'life-sciences': 70,
  geography: 70,
  accounting: 70,
  'life-orientation': 70,
  history: 90,
  'ap-physics': 95,
}))
same(witsEightResult.counted.length, 7, 'Wits caps the score at the best seven subjects even when extra results are entered')
same(witsEightResult.total, 46, 'Wits counts a high Further Studies result within the best seven without adding an eighth subject')
check(witsEightResult.counted.some((item) => item.subject === 'ap-physics'), 'Wits includes an eligible Further Studies subject in the seven-subject basket')
same(witsEightResult.complete, true, 'Wits can calculate a complete score from more than seven entered results')

const ambiguousEightSubjectSet = matricPassType(profile({
  'sepedi-hl': 60,
  'english-fal': 60,
  maths: 60,
  accounting: 60,
  'physical-sciences': 60,
  geography: 60,
  history: 60,
  'life-orientation': 60,
}))
same(ambiguousEightSubjectSet.type, 'Confirm NSC subject set', 'Eight NSC results do not trigger an assumed first-seven certificate-pass calculation')
same(ambiguousEightSubjectSet.qualifies, false, 'An ambiguous eight-subject NSC profile cannot be represented as a confirmed endorsement')
check(ambiguousEightSubjectSet.detail.includes('Select the seven subjects that form your certified NSC package'), 'The NSC certificate helper explains that the learner must select the certified seven')

const confirmedEightSubjectSet = matricPassType(profile({
  'sepedi-hl': 60,
  'english-fal': 60,
  maths: 60,
  accounting: 60,
  'physical-sciences': 60,
  geography: 60,
  history: 60,
  'life-orientation': 60,
}, '12', ['sepedi-hl', 'english-fal', 'maths', 'accounting', 'physical-sciences', 'geography', 'life-orientation']))
same(confirmedEightSubjectSet.type, "Bachelor's Degree access", 'A learner-confirmed seven-subject NSC package can produce a certificate endorsement estimate')
same(confirmedEightSubjectSet.qualifies, true, 'The confirmed NSC package is evaluated using only its seven selected results')

const incompleteCertificateSelection = matricPassType(profile({
  'sepedi-hl': 60,
  'english-fal': 60,
  maths: 60,
  accounting: 60,
  'physical-sciences': 60,
  geography: 60,
  history: 60,
  'life-orientation': 60,
}, '12', ['sepedi-hl', 'english-fal', 'maths', 'accounting', 'physical-sciences', 'geography']))
same(incompleteCertificateSelection.type, 'Confirm NSC subject set', 'Six selected subjects are insufficient for a seven-subject NSC package')

const diplomaWithFurtherStudiesFirst = matricPassType(profile({
  'ap-further-studies-mathematics': 100,
  'sepedi-hl': 40,
  'english-fal': 30,
  maths: 50,
  accounting: 50,
  'physical-sciences': 50,
  geography: 40,
  'life-orientation': 20,
}))
same(diplomaWithFurtherStudiesFirst.type, 'Diploma access', 'Further Studies results do not replace NSC subjects or inflate a Bachelor pass estimate')
check(diplomaWithFurtherStudiesFirst.detail.includes('excluded from the NSC certificate-pass estimate'), 'The certificate-pass explanation identifies Further Studies as non-NSC')

const standard7WithFurtherStudies = computeAps(UNIVERSITIES.find((item) => item.id === 'up'), profile({
  'ap-further-studies-mathematics': 100,
  'english-hl': 60,
  maths: 60,
  'physical-sciences': 50,
  'life-sciences': 50,
  geography: 50,
  accounting: 50,
  history: 50,
  'life-orientation': 90,
}))
same(standard7WithFurtherStudies.counted.length, 6, 'Standard 7-point universities do not count IEB Further Studies as NSC APS subjects')
check(!standard7WithFurtherStudies.counted.some((item) => item.subject.startsWith('ap-')), 'Standard 7-point APS excludes Further Studies subjects')


const witsRequiredSubjectResult = computeAps(wits, profile({
  'english-hl': 70,
  maths: 70,
  'physical-sciences': 40,
  'life-sciences': 70,
  geography: 70,
  accounting: 70,
  'life-orientation': 70,
  history: 90,
  tourism: 95,
}), [['physical-sciences']])
check(witsRequiredSubjectResult.counted.some((item) => item.subject === 'physical-sciences'), 'Wits keeps a programme-required subject in its seven-subject score even when lower than other results')

const witsEngineeringCourse = COURSES.find((item) => item.id === 'wits-eng')
check(Boolean(witsEngineeringCourse), 'Wits Engineering programme is present for course-basket testing')
const witsEngineeringMatch = evaluateCourse(witsEngineeringCourse, wits, profile({
  'english-hl': 70,
  maths: 70,
  'physical-sciences': 40,
  'life-sciences': 90,
  geography: 90,
  accounting: 90,
  history: 90,
  tourism: 95,
  'life-orientation': 70,
}))
check(witsEngineeringMatch.aps.counted.some((item) => item.subject === 'physical-sciences'), 'Wits course matcher derives faculty-required APS subjects from programme requirements')
check(witsEngineeringMatch.aps.counted.some((item) => item.subject === 'life-orientation'), 'Wits course matcher keeps LO in the seven-subject score while enforcing faculty subjects')

const uwc = UNIVERSITIES.find((item) => item.id === 'uwc')
const uwcResult = computeAps(uwc, profile({
  'english-hl': 70,
  'sepedi-hl': 70,
  maths: 70,
  'physical-sciences': 70,
  'life-sciences': 70,
  geography: 70,
  'life-orientation': 70,
}))
same(uwcResult.counted.length, 7, 'UWC counts exactly English, an additional language, Mathematics/Maths Literacy, LO and three other subjects')
same(uwcResult.total, 48, 'UWC applies the correct subject-specific point columns to its seven-subject basket')
same(uwcResult.complete, true, 'UWC score is complete when all seven required subject categories are present')

const uwcExtraResults = computeAps(uwc, profile({
  'english-hl': 70,
  'sepedi-hl': 60,
  maths: 70,
  'life-orientation': 70,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 65,
  history: 100,
  accounting: 100,
}))
same(uwcExtraResults.counted.length, 7, 'UWC does not add extra entered subjects beyond its seven specified categories')
same(uwcExtraResults.total, 52, 'UWC selects the three highest other subjects after reserving its four required categories')
const uwcMissingLanguage = computeAps(uwc, profile({
  'english-hl': 70,
  maths: 70,
  'life-orientation': 70,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 65,
  history: 100,
  accounting: 100,
}))
same(uwcMissingLanguage.complete, false, 'UWC does not call a score complete when the additional language is missing')
same(uwcMissingLanguage.counted.length, 6, 'UWC does not replace a missing compulsory language with a fourth other subject')
check(uwcMissingLanguage.notes.some((note) => note.includes('additional (non-English) language')), 'UWC explains that its second language is missing')

const maties = UNIVERSITIES.find((item) => item.id === 'maties')
const matiesLanguageResult = computeAps(maties, profile({
  'english-fal': 55,
  'afrikaans-hl': 50,
  'sepedi-hl': 90,
  maths: 100,
  'physical-sciences': 100,
  'life-sciences': 100,
  geography: 100,
  accounting: 100,
  history: 90,
  'life-orientation': 40,
  'ap-mathematics': 99,
}))
same(matiesLanguageResult.counted.length, 6, 'Stellenbosch averages the language-of-learning result plus five other eligible NSC subjects')
same(matiesLanguageResult.counted[0]?.subject, 'english-fal', 'Stellenbosch uses English/Afrikaans as its language-of-learning category, not another home language')
check(!matiesLanguageResult.counted.some((item) => item.subject === 'sepedi-hl'), 'A non-English/Afrikaans home language does not replace Stellenbosch language of learning when five higher eligible results exist')
check(!matiesLanguageResult.counted.some((item) => item.subject === 'ap-mathematics'), 'Stellenbosch excludes Advanced Programme / non-NSC subjects from its average')
same(matiesLanguageResult.total, 92.5, 'Stellenbosch average is calculated from the correct six subject results')

const ufs = university('ufs', 'ufs', 49, { scoreLabel: 'AP' })
const ufsMarks = {
  'english-hl': 90,
  maths: 80,
  'physical-sciences': 70,
  'life-sciences': 60,
  geography: 50,
  accounting: 25,
  'life-orientation': 59,
}
const ufsResult = computeAps(ufs, profile(ufsMarks))
same(ufsResult.total, 30, 'UFS gives zero for an academic mark below 30% and no LO point below 60%')
same(ufsResult.complete, true, 'UFS score is complete with six academic subjects and LO')
same(ufsResult.counted.find((item) => item.subject === 'accounting')?.points, 0, 'UFS sub-30 academic mark contributes zero')
same(ufsResult.counted.find((item) => item.subject === 'life-orientation')?.points, 0, 'UFS LO at 59% contributes zero')
const ufsLo60 = computeAps(ufs, profile({ ...ufsMarks, 'life-orientation': 60 }))
same(ufsLo60.total, 31, 'UFS adds one AP point for LO at 60%')
const ufsNoLo = computeAps(ufs, profile(Object.fromEntries(Object.entries(ufsMarks).filter(([key]) => key !== 'life-orientation'))))
same(ufsNoLo.complete, false, 'UFS score remains incomplete without the LO result')

const pending = university('cput', 'pending', 0)
const pendingResult = computeAps(pending, profile({
  'english-hl': 95,
  maths: 90,
  'physical-sciences': 85,
  'life-sciences': 80,
  geography: 75,
  accounting: 70,
  'life-orientation': 100,
}))
same(pendingResult.total, 0, 'An unverified university method must not fabricate an APS total')
same(pendingResult.max, 0, 'An unverified university method must not imply a score maximum')
same(pendingResult.counted.length, 0, 'An unverified university method must not select a subject basket')
same(pendingResult.complete, false, 'An unverified university method must remain incomplete')
check(pendingResult.notes.some((note) => note.includes('has not yet been verified')), 'Pending method explains why no score is displayed')



const cput = university('cput', 'cput', 80)
const cputMarks = profile({
  'english-hl': 50,
  maths: 50,
  'physical-sciences': 50,
  accounting: 50,
  'life-sciences': 50,
  geography: 50,
  'life-orientation': 100,
})
const cputMethod1 = computeAps(cput, cputMarks, [['maths'], ['physical-sciences']], false, 'method1')
same(cputMethod1.total, 30, 'CPUT Method 1 adds six eligible subject percentages and divides by ten')
same(cputMethod1.max, 60, 'CPUT Method 1 uses a 60-point maximum')
same(cputMethod1.complete, true, 'CPUT Method 1 is complete with six subjects and required subjects')
check(!cputMethod1.counted.some((item) => item.subject === 'life-orientation'), 'CPUT excludes Life Orientation from Method 1')
const cputMethod2 = computeAps(cput, cputMarks, [], false, 'method2')
same(cputMethod2.total, 30, 'CPUT Method 2 doubles Mathematics and Physical Sciences')
same(cputMethod2.max, 60, 'CPUT Method 2 uses a 60-point maximum')
same(cputMethod2.counted.length, 4, 'CPUT Method 2 counts Mathematics, Physical Sciences, English and one further subject')
const cputMethod3 = computeAps(cput, cputMarks, [], false, 'method3')
same(cputMethod3.total, 40, 'CPUT Method 3 doubles Mathematics and Accounting')
same(cputMethod3.max, 80, 'CPUT Method 3 uses an 80-point maximum')
same(cputMethod3.counted.length, 6, 'CPUT Method 3 counts six subjects')
const cputMethod2Missing = computeAps(cput, profile({ 'english-hl': 70, maths: 60, 'life-sciences': 65, geography: 55 }), [], false, 'method2')
same(cputMethod2Missing.complete, false, 'CPUT Method 2 remains incomplete without Physical Sciences')

const cputMethod2MissingMaths = computeAps(cput, profile({
  'english-hl': 80,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 70,
  accounting: 65,
}), [], false, 'method2')
same(cputMethod2MissingMaths.complete, false, 'CPUT Method 2 remains incomplete without Mathematics even when other marks are high')
check(cputMethod2MissingMaths.notes.some((note) => note.includes('Mathematics, Physical Sciences, English')), 'CPUT Method 2 explains its compulsory weighted subject basket')

const cputMethod2MissingEnglish = computeAps(cput, profile({
  maths: 80,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 70,
  accounting: 65,
}), [], false, 'method2')
same(cputMethod2MissingEnglish.complete, false, 'CPUT Method 2 remains incomplete without English')

const cputMethod3MissingAccounting = computeAps(cput, profile({
  'english-hl': 80,
  maths: 80,
  'physical-sciences': 75,
  'life-sciences': 70,
  geography: 65,
  'business-studies': 60,
}), [], false, 'method3')
same(cputMethod3MissingAccounting.complete, false, 'CPUT Method 3 remains incomplete without Accounting')
check(cputMethod3MissingAccounting.notes.some((note) => note.includes('Mathematics, Accounting, English')), 'CPUT Method 3 explains its compulsory weighted subject basket')

const cputMethod3MissingMaths = computeAps(cput, profile({
  'english-hl': 80,
  accounting: 80,
  'physical-sciences': 75,
  'life-sciences': 70,
  geography: 65,
  'business-studies': 60,
}), [], false, 'method3')
same(cputMethod3MissingMaths.complete, false, 'CPUT Method 3 remains incomplete without Mathematics even when Accounting and other marks are high')

const cputMethod1MissingMaths = computeAps(cput, profile({
  'english-hl': 80,
  'physical-sciences': 75,
  accounting: 70,
  'life-sciences': 65,
  geography: 60,
  'business-studies': 55,
  'life-orientation': 100,
}), [['maths'], ['accounting']], false, 'method1')
same(cputMethod1MissingMaths.complete, false, 'CPUT Method 1 remains incomplete when a programme-required subject group is missing')

const cputUniversity = UNIVERSITIES.find((item) => item.id === 'cput')
const cputNursing = COURSES.find((item) => item.id === 'cput-bachelor-nursing')
const cputRadiography = COURSES.find((item) => item.id === 'cput-bsc-diagnostic-radiography')
const cputMedicalLab = COURSES.find((item) => item.id === 'cput-bhsc-medical-laboratory-sciences')
check(Boolean(cputUniversity && cputNursing && cputRadiography && cputMedicalLab), 'Three additional CPUT 2027 health programmes are present')
const cputMathsLitProfile = profile({
  'sepedi-hl': 70,
  'english-fal': 60,
  'maths-lit': 60,
  'physical-sciences': 50,
  geography: 70,
  accounting: 70,
  'business-studies': 70,
  'life-orientation': 70,
}, '12', ['sepedi-hl', 'english-fal', 'maths-lit', 'physical-sciences', 'accounting', 'business-studies', 'life-orientation'])
const cputNursingSubjectRules = { ...cputNursing, requiredNscPassLevel: undefined }
const cputNursingSubjectMatch = matching.evaluateCourse(cputNursingSubjectRules, cputUniversity, cputMathsLitProfile)
same(
  cputNursingSubjectMatch.status,
  'qualify',
  'CPUT Nursing subject and programme APS rules accept the published Mathematical Literacy level-5 and science alternative routes'
)
const cputNursingFullMatch = matching.evaluateCourse(cputNursing, cputUniversity, cputMathsLitProfile)
same(cputNursingFullMatch.status, 'qualify', 'CPUT Nursing confirms the published score, subject alternatives and Bachelor endorsement after the NSC certificate package is selected')
const cputMathsLitBelowThreshold = profile({
  'sepedi-hl': 70,
  'english-fal': 60,
  'maths-lit': 59,
  'physical-sciences': 50,
  geography: 70,
  accounting: 70,
  'business-studies': 70,
  'life-orientation': 70,
}, '12', ['sepedi-hl', 'english-fal', 'maths-lit', 'physical-sciences', 'accounting', 'business-studies', 'life-orientation'])
same(
  matching.evaluateCourse(cputNursingSubjectRules, cputUniversity, cputMathsLitBelowThreshold).status,
  'close',
  'CPUT Nursing flags Mathematical Literacy one percentage point below its published level-5 threshold as within reach'
)
const cputRadiographyLifeSciencesRoute = profile({
  'sepedi-hl': 70,
  'english-fal': 60,
  maths: 60,
  'life-sciences': 50,
  geography: 70,
  accounting: 70,
  'business-studies': 70,
  'life-orientation': 70,
}, '12', ['sepedi-hl', 'english-fal', 'maths', 'life-sciences', 'accounting', 'business-studies', 'life-orientation'])
const cputRadiographySubjectRules = { ...cputRadiography, requiredNscPassLevel: undefined }
same(
  matching.evaluateCourse(cputRadiographySubjectRules, cputUniversity, cputRadiographyLifeSciencesRoute).status,
  'qualify',
  'CPUT Diagnostic Radiography accepts Life Sciences as the standard science route without requiring Physical Sciences'
)
same(
  matching.evaluateCourse(cputRadiography, cputUniversity, cputRadiographyLifeSciencesRoute).status,
  'qualify',
  'CPUT Diagnostic Radiography confirms the Life Sciences alternative and Bachelor endorsement after the seven-subject certificate package is selected'
)
same(cputMedicalLab.minAps, 38, 'CPUT Medical Laboratory Sciences uses the published 38-point mainstream threshold')

const cputNuclearMedicine = COURSES.find((item) => item.id === 'cput-bsc-nuclear-medicine-technology')
const cputOpticianry = COURSES.find((item) => item.id === 'cput-bhsc-opticianry')
check(Boolean(cputNuclearMedicine && cputOpticianry), 'CPUT Nuclear Medicine Technology and Opticianry routes are present')
const cputNuclearMissingLifeScience = profile({
  'sepedi-hl': 70,
  'english-fal': 60,
  maths: 60,
  'physical-sciences': 70,
  geography: 70,
  accounting: 70,
  'business-studies': 70,
  'life-orientation': 70,
}, '12', ['sepedi-hl', 'english-fal', 'maths', 'physical-sciences', 'geography', 'accounting', 'life-orientation'])
const cputNuclearMissingLifeMatch = matching.evaluateCourse(cputNuclearMedicine, cputUniversity, cputNuclearMissingLifeScience)
same(cputNuclearMissingLifeMatch.status, 'miss', 'CPUT Nuclear Medicine Technology requires both Life Sciences and Physical Sciences')
check(cputNuclearMissingLifeMatch.gaps.some((gap) => gap.startsWith('Life Sciences')), 'CPUT Nuclear Medicine identifies the missing Life Sciences gate')
const cputOpticianryMathsLit = profile({
  'sepedi-hl': 70,
  'english-fal': 60,
  'maths-lit': 60,
  'life-sciences': 50,
  'physical-sciences': 50,
  geography: 70,
  accounting: 70,
  'business-studies': 70,
  'life-orientation': 70,
}, '12', ['sepedi-hl', 'english-fal', 'maths-lit', 'life-sciences', 'physical-sciences', 'accounting', 'life-orientation'])
same(
  matching.evaluateCourse(cputOpticianry, cputUniversity, cputOpticianryMathsLit).status,
  'qualify',
  'CPUT Opticianry accepts Mathematical Literacy at level 5 after the learner confirms the seven-subject NSC certificate package'
)
check(!cputMethod1MissingMaths.counted.some((item) => item.subject === 'life-orientation'), 'CPUT excludes Life Orientation from Method 1 even when the LO mark is the highest')

const unisa = university('unisa', 'unisa', 42)
const unisaResult = computeAps(unisa, profile({
  'english-hl': 95,
  maths: 85,
  'physical-sciences': 75,
  'life-sciences': 65,
  geography: 55,
  accounting: 25,
  'life-orientation': 99,
}))
same(unisaResult.total, 30, 'UNISA uses six NSC 1–7 subject bands')
same(unisaResult.counted.length, 6, 'UNISA counts exactly six academic subjects')
check(!unisaResult.counted.some((item) => item.subject === 'life-orientation'), 'UNISA excludes Life Orientation even when its mark is high')
same(unisaResult.complete, true, 'UNISA score is complete with six eligible subjects')

const ul = university('ul', 'ul', 42, {
  generalRequirements: [{ anyOf: ['life-orientation'], min: 40, label: 'Life Orientation' }],
  minimumSubjectsAtLevel: { count: 4, min: 50, label: 'Four subjects at 50%' },
})
const ulMarks = {
  'english-hl': 80,
  maths: 75,
  'physical-sciences': 70,
  'life-sciences': 65,
  geography: 60,
  accounting: 55,
  'life-orientation': 45,
}
const ulResult = computeAps(ul, profile(ulMarks), [
  subjects.ENGLISH,
  ['maths'],
  ['physical-sciences'],
])
same(ulResult.complete, true, 'UL programme APS is complete when the required faculty subjects are in the six')
check(ulResult.counted.some((item) => item.subject === 'maths'), 'UL keeps required Mathematics in the six-subject basket')
check(ulResult.counted.some((item) => item.subject === 'physical-sciences'), 'UL keeps required Physical Sciences in the six-subject basket')
const ulCourse = course(ul, {
  id: 'ul-test-programme',
  minAps: 24,
  apsSubjectGroups: [subjects.ENGLISH, ['maths'], ['physical-sciences']],
  requirements: [
    { anyOf: subjects.ENGLISH, min: 50, label: 'English' },
    { anyOf: ['maths'], min: 60, label: 'Mathematics' },
  ],
})
same(evaluateCourse(ulCourse, ul, profile(ulMarks)).status, 'qualify', 'UL match passes when APS and general/programme gates are met')
same(evaluateCourse(ulCourse, ul, profile({ ...ulMarks, 'life-orientation': 35 })).status, 'close', 'UL match cannot be labelled as meeting minimums when its general Life Orientation gate is missed by five points')
const ulWithoutMaths = computeAps(ul, profile(Object.fromEntries(Object.entries(ulMarks).filter(([key]) => key !== 'maths'))), [
  subjects.ENGLISH,
  ['maths'],
  ['physical-sciences'],
])
same(ulWithoutMaths.complete, false, 'UL programme APS is incomplete when a required subject is absent')

const univen = university('univen', 'univen', 70)
const univenResult = computeAps(univen, profile({
  'english-hl': 65,
  maths: 95,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 60,
  accounting: 50,
  'sepedi-hl': 90,
  'business-studies': 39,
  'life-orientation': 100,
}))
same(univenResult.total, 51.5, 'UNIVEN sums seven eligible percentage/10 values, retaining one decimal')
same(univenResult.counted.length, 7, 'UNIVEN counts exactly seven eligible subjects')
same(univenResult.complete, true, 'UNIVEN score is complete with seven eligible subjects')
check(!univenResult.counted.some((item) => item.subject === 'life-orientation'), 'UNIVEN excludes Life Orientation even when its mark is high')
check(!univenResult.counted.some((item) => item.subject === 'business-studies'), 'UNIVEN excludes subjects below 40% from its APS basket')
same(univenResult.max, 70, 'UNIVEN uses a seven-subject maximum of 70 points')
const univenIncomplete = computeAps(univen, profile({
  'english-hl': 65,
  maths: 95,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 60,
  accounting: 50,
  'life-orientation': 100,
}))
same(univenIncomplete.complete, false, 'UNIVEN score stays incomplete with fewer than seven NSC results')
const univenWithSub40 = computeAps(univen, profile({
  'english-hl': 65,
  maths: 95,
  'physical-sciences': 80,
  'life-sciences': 75,
  geography: 60,
  accounting: 50,
  'business-studies': 39,
  'life-orientation': 100,
}))
same(univenWithSub40.complete, true, 'UNIVEN can complete the seven-result APS when one entered subject is below 40%')
same(univenWithSub40.counted.length, 6, 'UNIVEN excludes the sub-40 result without treating it as a missing result')

const rhodes = university('ru', 'rhodes', 60)
const rhodesResult = computeAps(rhodes, profile({
  'english-hl': 78,
  'afrikaans-fal': 73,
  maths: 69,
  'life-sciences': 70,
  'dramatic-arts': 89,
  accounting: 73,
  'life-orientation': 90,
}), [subjects.ENGLISH])
same(rhodesResult.total, 45.2, 'Rhodes converts percentages to one-decimal points by dividing by ten')
same(rhodesResult.complete, true, 'Rhodes APS includes English and six eligible subjects')
check(!rhodesResult.counted.some((item) => item.subject === 'life-orientation'), 'Rhodes excludes Life Orientation')

const wsu = university('wsu', 'wsu', 48)
const wsuMarks = {
  'sepedi-hl': 80,
  'english-fal': 75,
  maths: 70,
  'physical-sciences': 65,
  'life-sciences': 60,
  geography: 55,
  'life-orientation': 90,
}
const wsuResult = computeAps(wsu, profile(wsuMarks), [['maths'], ['physical-sciences']])
same(wsuResult.total, 33, 'WSU standard APS uses the two language categories and four other subjects')
same(wsuResult.complete, true, 'WSU standard APS is complete with both languages and four other subjects')
check(!wsuResult.counted.some((item) => item.subject === 'life-orientation'), 'WSU excludes LO from the standard six-subject APS')
const wsuFoundation = computeAps(wsu, profile(wsuMarks), [['maths'], ['physical-sciences']], true)
same(wsuFoundation.total, 41, 'WSU Foundation Phase exception adds Life Orientation as a seventh subject')
same(wsuFoundation.max, 56, 'WSU Foundation Phase exception uses a 56-point maximum')
same(wsuFoundation.complete, true, 'WSU Foundation Phase exception requires and accepts the LO mark')

const cut = UNIVERSITIES.find((institution) => institution.id === 'cut')
check(Boolean(cut), 'CUT remains present in the 26-university directory')
same(cut.method, 'pending', 'CUT remains unscored until its academic-subject basket is verified')
check(cut.methodNote.includes('30–39% = 2 points'), 'CUT pending card reports the current official lower NSC points band')
check(cut.methodNote.includes('Life Orientation contributes at most 1 point'), 'CUT pending card reports the official LO cap')
check(cut.methodNote.includes('does not state the academic-subject selection basket'), 'CUT pending card explains why no total is calculated')

const dut = UNIVERSITIES.find((institution) => institution.id === 'dut')
check(Boolean(dut), 'DUT remains present in the 26-university directory')
same(dut.method, 'dut', 'DUT uses its verified 2027 six-best-subject method')
same(dut.max, 42, 'DUT general NSC APS maximum is 42 points')
const dutResult = computeAps(dut, profile({
  'english-fal': 35,
  maths: 32,
  'physical-sciences': 95,
  'life-sciences': 90,
  geography: 85,
  accounting: 80,
  'business-studies': 75,
  history: 70,
  'life-orientation': 100,
}))
same(dutResult.total, 40, 'DUT adds the six highest NSC achievement levels and excludes LO')
same(dutResult.complete, true, 'DUT score is complete when six eligible NSC subjects are present')
check(!dutResult.counted.some((item) => item.subject === 'life-orientation'), 'DUT never counts Life Orientation')
check(!dutResult.counted.some((item) => item.subject === 'english-fal'), 'DUT generic APS does not force English into the top-six basket')
check(!dutResult.counted.some((item) => item.subject === 'maths'), 'DUT generic APS does not force Mathematics into the top-six basket')
check(dutResult.notes.some((note) => note.includes('Programme-specific subject minimums')), 'DUT score warns that course requirements and selection are separate')
const dutIncomplete = computeAps(dut, profile({
  'english-fal': 65,
  maths: 60,
  'physical-sciences': 70,
  'life-sciences': 75,
  geography: 55,
  'life-orientation': 100,
}))
same(dutIncomplete.complete, false, 'DUT does not label fewer than six eligible subjects as a complete APS')

const scorelessDutCourse = course(dut, {
  id: 'dut-scoreless-selection-test',
  minAps: undefined,
  selectionNote: 'DUT does not publish a numeric APS threshold for this test route; selection is based on the stated subject rules and ranking.',
  requirements: [{ anyOf: subjects.ENGLISH, min: 40, label: 'English' }],
})
const scorelessDutMatch = evaluateCourse(scorelessDutCourse, dut, profile({
  'english-fal': 65,
  maths: 60,
  'physical-sciences': 70,
  'life-sciences': 75,
  geography: 55,
  accounting: 50,
  'life-orientation': 100,
}))
same(scorelessDutMatch.status, 'qualify', 'A scoreless programme can pass its published subject gates when the institutional score is complete')
same(scorelessDutMatch.apsShort, 0, 'A programme without a published numeric threshold has no invented APS gap')
check(!scorelessDutMatch.gaps.some((gap) => gap.includes('undefined needed')), 'Scoreless programme matching never prints an undefined threshold')

const vut = UNIVERSITIES.find((institution) => institution.id === 'vut')
check(Boolean(vut), 'VUT remains present in the 26-university directory')
same(vut.method, 'pending', 'VUT remains score-pending until cross-faculty scoring and bonus rules are reconciled')
check(vut.methodNote.includes('programme- and faculty-specific'), 'VUT pending explanation warns that programme rules differ by faculty')
check(vut.methodNote.includes('six-subject APS basket only for Information Technology'), 'VUT pending explanation does not generalise the IT six-subject basket to every faculty')
const vutCourses = COURSES.filter((item) => item.uni === 'vut')
same(vutCourses.length, 46, 'Forty-six selected official VUT 2027 routes are present, including nine extended Engineering routes')
check(vutCourses.every((item) => item.minAps === undefined && Boolean(item.selectionNote) && Boolean(item.sourceUrl)), 'VUT routes do not pretend published point thresholds were compared with a learner score')
const vutExtendedRoutes = vutCourses.filter((item) => item.id.endsWith('-engineering-extended'))
same(vutExtendedRoutes.length, 9, 'Nine four-year VUT Extended Engineering routes are included')
check(vutExtendedRoutes.every((item) => item.pathway && item.publishedApsMinimum === 22 && item.requiredNscPassLevel === 'diploma'), 'VUT Extended Engineering routes retain their 22-point published threshold and Diploma endorsement')
check(vutExtendedRoutes.every((item) => item.requirements.length === 3 && item.requirements.every((rule) => rule.min === 40)), 'VUT Extended Engineering routes apply level-3 (40%) subject gates for Mathematics, Physical Sciences and English')
const vutMechanical = vutCourses.find((item) => item.id === 'vut-dip-mechanical-engineering')
check(Boolean(vutMechanical), 'VUT Mechanical Engineering mainstream route is present')
const vutProfile = profile({
  'english-hl': 65, maths: 65, 'physical-sciences': 65, geography: 55,
  accounting: 55, 'life-sciences': 55, 'sepedi-hl': 60, 'life-orientation': 80,
})
const vutEngineeringMatch = evaluateCourse(vutMechanical, vut, vutProfile)
const vutAgriculture = vutCourses.find((item) => item.id === 'vut-dip-agricultural-management')
const vutAgricultureMathLit40 = evaluateCourse(vutAgriculture, vut, profile({
  'english-hl': 50, 'maths-lit': 40, 'agricultural-sciences': 40,
  geography: 50, history: 50, accounting: 50, 'life-orientation': 50,
}))
check(!vutAgricultureMathLit40.gaps.some((gap) => gap.startsWith('Mathematical Literacy')), 'VUT Agricultural Management accepts Mathematical Literacy at level 3 (40%)')
const vutBiotechnology = vutCourses.find((item) => item.id === 'vut-dip-biotechnology')
const vutBiotechnologyTechnicalMathOnly = evaluateCourse(vutBiotechnology, vut, profile({
  'english-hl': 50, 'tech-maths': 60, 'physical-sciences': 50, 'life-sciences': 50,
  geography: 50, history: 50, accounting: 50,
}))
check(vutBiotechnologyTechnicalMathOnly.gaps.some((gap) => gap.startsWith('Mathematics (NSC route)')), 'VUT Biotechnology NSC check does not incorrectly substitute Technical Mathematics for the leaflet’s Mathematics route')
const vutPublicRelations = vutCourses.find((item) => item.id === 'vut-dip-public-relations-management')
const vutPrMathLit50 = evaluateCourse(vutPublicRelations, vut, profile({
  'english-hl': 60, 'maths-lit': 50, 'sepedi-hl': 50, geography: 50,
  accounting: 50, 'life-orientation': 50,
}))
check(!vutPrMathLit50.gaps.some((gap) => gap.includes('Mathematics, Technical Mathematics or Mathematical Literacy')), 'VUT Public Relations accepts Mathematical Literacy at level 4 (50%)')
const vutPrMathLit49 = evaluateCourse(vutPublicRelations, vut, profile({
  'english-hl': 60, 'maths-lit': 49, 'sepedi-hl': 50, geography: 50,
  accounting: 50, 'life-orientation': 50,
}))
check(vutPrMathLit49.gaps.some((gap) => gap.includes('Mathematics, Technical Mathematics or Mathematical Literacy')), 'VUT Public Relations rejects Mathematical Literacy below level 4')
const vutCostAccounting = vutCourses.find((item) => item.id === 'vut-dip-cost-management-accounting')
same(vutCostAccounting?.publishedApsMinimum, 20, 'VUT Accountancy faculty route records its Mathematics / Technical Mathematics APS minimum')
same(vutCostAccounting?.publishedApsAlternativeMinimum?.minimum, 22, 'VUT Accountancy route records the higher Mathematical Literacy APS minimum')
const vutInternalAudit = vutCourses.find((item) => item.id === 'vut-dip-internal-auditing')
same(vutInternalAudit?.publishedApsAlternativeMinimum?.minimum, 23, 'VUT Internal Auditing records its distinct Mathematical Literacy APS minimum')
same(vutEngineeringMatch.status, 'pending', 'VUT Engineering remains score-pending even when the listed subject conditions are met')
check(vutEngineeringMatch.gaps.some((gap) => gap.includes('publishes an APS minimum of 24')), 'VUT Engineering shows its published 24-point minimum without comparing a guessed score')
check(!vutEngineeringMatch.gaps.some((gap) => gap.includes('APS 0 vs 24')), 'VUT Engineering never compares a fabricated zero score with its published threshold')
const vutAnalytical = vutCourses.find((item) => item.id === 'vut-dip-analytical-chemistry')
const vutAnalyticalMatch = evaluateCourse(vutAnalytical, vut, profile({
  'english-hl': 55, maths: 50, 'physical-sciences': 50,
  geography: 40, history: 40, accounting: 40, 'life-orientation': 50,
}))
check(!vutAnalyticalMatch.gaps.some((gap) => gap.startsWith('Three additional NSC subjects')), 'VUT Analytical Chemistry checks three distinct other subjects at level 3')
check(!vutAnalyticalMatch.gaps.some((gap) => gap.startsWith('Three additional subjects must total')), 'VUT Analytical Chemistry checks the three-subject 9-point subtotal')
const vutAnalyticalMissing = evaluateCourse(vutAnalytical, vut, profile({
  'english-hl': 55, maths: 50, 'physical-sciences': 50,
  geography: 40, history: 40, 'life-orientation': 50,
}))
check(vutAnalyticalMissing.gaps.some((gap) => gap.startsWith('Three additional NSC subjects')), 'VUT Analytical Chemistry flags a missing third additional subject')
const vutFood = vutCourses.find((item) => item.id === 'vut-dip-food-service-management')
const vutFoodMathLit = evaluateCourse(vutFood, vut, profile({
  'english-hl': 55, 'maths-lit': 55, hospitality: 55, geography: 50,
  accounting: 50, 'life-orientation': 50,
}))
check(!vutFoodMathLit.gaps.some((gap) => gap.startsWith('One of these alternatives is required')), 'VUT Food Service accepts the published Mathematical Literacy level-4 route')
const vutFoodWrongMathLit = evaluateCourse(vutFood, vut, profile({
  'english-hl': 55, 'maths-lit': 45, hospitality: 55, geography: 50,
  accounting: 50, 'life-orientation': 50,
}))
check(vutFoodWrongMathLit.gaps.some((gap) => gap.startsWith('One of these alternatives is required')), 'VUT Food Service rejects Mathematical Literacy below its level-4 threshold')
same(allMatches(vutProfile, [vut]).length, 0, 'Unverified VUT routes are not presented as confirmed AI recommendations')
same(findAlternatives('engineer', vutProfile, [vut]).length, 0, 'Unverified VUT routes are excluded from automated alternatives')
const ufh = UNIVERSITIES.find((institution) => institution.id === 'ufh')
check(Boolean(ufh), 'UFH remains present in the 26-university directory')
same(ufh.method, 'ufh', 'UFH seven-subject score method is enabled from the published general rule')
same(ufh.max, 52, 'UFH maximum APS is 52 with six academic subjects and capped LO')
const ufhCourse = course(ufh, { id: 'ufh-general-entry-test', minAps: 26 })
const ufhMeetsGeneralGates = evaluateCourse(ufhCourse, ufh, profile({
  'english-hl': 55,
  maths: 52,
  'physical-sciences': 51,
  'life-sciences': 50,
  geography: 35,
  accounting: 50,
  'life-orientation': 55,
}))
check(!ufhMeetsGeneralGates.gaps.some((gap) => gap.startsWith('English (Home Language')), 'UFH English level-4 gate passes at 50%+')
check(!ufhMeetsGeneralGates.gaps.some((gap) => gap.startsWith('Life Orientation')), 'UFH Life Orientation level-4 gate passes at 50%+')
check(!ufhMeetsGeneralGates.gaps.some((gap) => gap.startsWith('Four academic subjects')), 'UFH four-subject level-4 gate passes with four non-English subjects')
check(!ufhMeetsGeneralGates.gaps.some((gap) => gap.startsWith('Five distinct academic subjects')), 'UFH fifth non-English subject meets the level-2 gate')

same(ufhMeetsGeneralGates.status, 'qualify', 'UFH learner with the 26-point general baseline and subject gates meets the test route')
const ufhEnglishCannotReplaceFourSubjects = evaluateCourse(ufhCourse, ufh, profile({
  'english-hl': 100,
  maths: 52,
  'physical-sciences': 51,
  'life-sciences': 50,
  geography: 25,
  accounting: 25,
  'life-orientation': 50,
}))
check(ufhEnglishCannotReplaceFourSubjects.gaps.some((gap) => gap.startsWith('Four academic subjects')), 'UFH does not allow a high English mark to replace one of the four additional level-4 subjects')
check(ufhEnglishCannotReplaceFourSubjects.gaps.some((gap) => gap.startsWith('Five distinct academic subjects')), 'UFH does not allow a high English mark to replace the additional level-2 subject')
const ufhMissesGeneralGates = evaluateCourse(ufhCourse, ufh, profile({
  'english-hl': 45,
  maths: 52,
  'physical-sciences': 51,
  'life-sciences': 50,
  geography: 25,
  'life-orientation': 45,
}))
check(ufhMissesGeneralGates.gaps.some((gap) => gap.startsWith('English (Home Language')), 'UFH flags English below level 4')
check(ufhMissesGeneralGates.gaps.some((gap) => gap.startsWith('Life Orientation')), 'UFH flags Life Orientation below level 4')
check(ufhMissesGeneralGates.gaps.some((gap) => gap.startsWith('Four academic subjects')), 'UFH does not count English as one of the four additional level-4 subjects')
check(ufhMissesGeneralGates.gaps.some((gap) => gap.startsWith('Five distinct academic subjects')), 'UFH flags a missing fifth non-English subject at level 2')
const ufhCourses = COURSES.filter((item) => item.uni === 'ufh')
same(ufhCourses.length, 64, 'Sixty-four selected 2027 UFH programme routes are present')
check(ufhCourses.every((item) => Boolean(item.requiredNscPassLevel) && item.sourceUrl?.includes('Study-Guide-2027.pdf')), 'Every selected UFH route checks its applicable NSC endorsement and links to the official 2027 guide')
same(ufhCourses.find((item) => item.id === 'ufh-diploma-fine-art')?.requiredNscPassLevel, 'diploma', 'UFH Diploma in Fine Art correctly checks Diploma rather than Bachelor endorsement')
const ufhSoil = ufhCourses.find((item) => item.id === 'ufh-bsc-agriculture-soil-science')
same(ufhSoil?.minAps, 28, 'UFH Soil Science keeps its published 28-point minimum')
const ufhScienceProfile = profile({
  'english-hl': 70, maths: 60, 'physical-sciences': 60, 'life-sciences': 60,
  accounting: 60, 'business-studies': 60, 'life-orientation': 60,
})
const ufhSoilMatch = evaluateCourse(ufhSoil, ufh, ufhScienceProfile)
same(ufhSoilMatch.status, 'qualify', 'UFH Soil Science subject screen accepts a profile meeting the named science and two additional-subject gates')
const ufhAgEconExtended = ufhCourses.find((item) => item.id === 'ufh-bsc-agriculture-agricultural-economics-extended')
check(ufhAgEconExtended?.pathway, 'UFH Agricultural Economics extended route is marked as a separate pathway')
check(ufhAgEconExtended?.requirements.some((item) => item.anyOf.includes('life-sciences') && item.min === 40), 'UFH Agricultural Economics extended route accepts Life Sciences at level 3')
const ufhAgriLit = ufhCourses.find((item) => item.id === 'ufh-bachelor-agriculture-maths-lit')
same(ufhAgriLit?.minAps, 29, 'UFH Bachelor of Agriculture uses the higher published APS for Mathematical Literacy')
check(ufhAgriLit?.requirements.some((item) => item.anyOf.includes('maths-lit') && item.min === 60), 'UFH Bachelor of Agriculture Mathematical Literacy route requires level 5')
const ufhBadminLit = ufhCourses.find((item) => item.id === 'ufh-badmin-public-administration-maths-lit')
same(ufhBadminLit?.minAps, 28, 'UFH BAdmin applies the published 28-point Mathematical Literacy threshold')
check(ufhBadminLit?.requirements.some((item) => item.anyOf.includes('maths-lit') && item.min === 30), 'UFH BAdmin Mathematical Literacy requirement is level 2')
const ufhLlb = ufhCourses.find((item) => item.id === 'ufh-llb')
check(ufhLlb?.requirements.some((item) => item.anyOf.includes('tech-maths')), 'UFH LLB accepts the published Technical Mathematics option')
same(ufhLlb?.minAps, 30, 'UFH LLB uses its 30-point published minimum')
const ufhNursingLit = ufhCourses.find((item) => item.id === 'ufh-bachelor-nursing-maths-lit')
same(ufhNursingLit?.minAps, 29, 'UFH Nursing applies the higher published Mathematical Literacy threshold')
check(ufhNursingLit?.requirements.some((item) => item.anyOf.includes('physical-sciences') && item.min === 60), 'UFH Nursing requires Physical Sciences at level 5')
const ufhNursingProfile = profile({
  'english-hl': 70, 'maths-lit': 50, 'physical-sciences': 60, 'life-sciences': 60,
  accounting: 60, 'business-studies': 60, 'life-orientation': 60,
})
const ufhNursingMatch = evaluateCourse(ufhNursingLit, ufh, ufhNursingProfile)
same(ufhNursingMatch.status, 'qualify', 'UFH Nursing Mathematical Literacy route passes the subject screen when every programme gate is met')
const ufhSocialCourses = ufhCourses.filter((item) => item.faculty === 'Social Sciences and Humanities')
same(ufhSocialCourses.length, 11, 'Eleven selected UFH Social Sciences and Humanities routes are present')
const ufhBa = ufhSocialCourses.find((item) => item.id === 'ufh-ba-general')
check(Boolean(ufhBa?.minimumSubjectGroups?.length), 'UFH BA models its separate subject-count tiers')
const ufhBaProfile = profile({
  'english-fal': 50, 'sepedi-hl': 50, geography: 40, history: 50,
  accounting: 50, 'business-studies': 50, 'life-orientation': 50,
})
const ufhBaMatch = evaluateCourse(ufhBa, ufh, ufhBaProfile)
same(ufhBaMatch.status, 'qualify', 'UFH BA passes with English, a separate language, one further subject at 40%, three at 50%, and the published APS threshold')
const ufhBaInsufficientLevel4 = evaluateCourse(ufhBa, ufh, profile({
  'english-fal': 50, 'sepedi-hl': 50, geography: 40, history: 40,
  accounting: 50, 'business-studies': 50, 'life-orientation': 50,
}))
check(ufhBaInsufficientLevel4.gaps.some((gap) => gap.includes('Three of the four further subjects')), 'UFH BA rejects a profile with only two of the four further subjects at 50%')
const ufhBaExtended = ufhSocialCourses.find((item) => item.id === 'ufh-ba-general-extended')
same(ufhBaExtended?.minAps, 26, 'UFH BA Extended route uses the published 26-point threshold')
const ufhDiplomaFineArt = ufhSocialCourses.find((item) => item.id === 'ufh-diploma-fine-art')
same(ufhDiplomaFineArt?.minAps, 22, 'UFH Diploma in Fine Art uses the published 22-point threshold')
check(ufhDiplomaFineArt?.minimumSubjectGroups?.some((rule) => rule.count === 5 && rule.min === 30), 'UFH Diploma Fine Art checks a fifth distinct subject at level 2 as well as four at level 3')
const ufhEducationCourses = ufhCourses.filter((item) => item.faculty === 'Education')
same(ufhEducationCourses.length, 10, 'Ten selected official UFH 2027 Education routes are included')
const ufhBedAgricultureLit = ufhEducationCourses.find((item) => item.id === 'ufh-bed-senior-fet-agriculture-maths-lit')
same(ufhBedAgricultureLit?.minAps, 29, 'UFH BEd Agriculture publishes a 29-point Mathematical Literacy route')
check(ufhBedAgricultureLit?.requirements.some((item) => item.anyOf.includes('maths-lit') && item.min === 60), 'UFH BEd Agriculture Mathematical Literacy route requires level 5')
const ufhBedCommerceMaths = ufhEducationCourses.find((item) => item.id === 'ufh-bed-senior-fet-commerce-maths')
same(ufhBedCommerceMaths?.minAps, 27, 'UFH BEd Commerce Mathematics route uses 27 APS')
check(ufhBedCommerceMaths?.minimumSubjectGroup?.count === 2, 'UFH BEd Commerce requires any two named commerce subjects')
check(ufhBedCommerceMaths?.minimumSubjectGroups?.some((item) => item.count === 2), 'UFH BEd Commerce separately checks its two other subjects')
const ufhBedSocialScience = ufhEducationCourses.find((item) => item.id === 'ufh-bed-senior-fet-social-science')
check(ufhBedSocialScience?.alternativeRequirementGroups?.length === 2, 'UFH BEd Social Science separately checks language and History/Geography alternatives')
const ufhBedScience = ufhEducationCourses.find((item) => item.id === 'ufh-bed-senior-fet-science')
check(ufhBedScience?.oneOfRequirements?.[0]?.anyOf.includes('it'), 'UFH BEd Science includes the published Computer Science / IT choice')
const ufhExtendedAgriculture = ufhCourses.filter((item) => [
  'ufh-bsc-agriculture-soil-science-extended',
  'ufh-bsc-agriculture-horticulture-extended',
  'ufh-bsc-agriculture-crops-extended',
  'ufh-bsc-agriculture-animal-production-extended',
  'ufh-bsc-agriculture-pasture-science-extended',
].includes(item.id))
same(ufhExtendedAgriculture.length, 5, 'Five discipline-specific UFH extended BSc Agriculture routes are included')
check(ufhExtendedAgriculture.every((item) => item.pathway && item.minAps === 27 && item.requiredNscPassLevel === 'bachelor'), 'UFH extended BSc Agriculture routes preserve the 27-point threshold and Bachelor endorsement')

const ufhBedCommerceProfile = profile({
  'english-hl': 50, maths: 40, accounting: 50, economics: 50,
  geography: 50, history: 50, 'life-orientation': 50,
})
const ufhBedCommerceMatch = evaluateCourse(ufhBedCommerceMaths, ufh, ufhBedCommerceProfile)
same(ufhBedCommerceMatch.status, 'qualify', 'UFH BEd Commerce Maths route passes its 27-point score and both distinct subject groups')
const ufhBedCommerceMathLit = ufhEducationCourses.find((item) => item.id === 'ufh-bed-senior-fet-commerce-maths-lit')
const ufhBedCommerceMathLitMatch = evaluateCourse(ufhBedCommerceMathLit, ufh, profile({
  'english-hl': 50, 'maths-lit': 50, accounting: 50, economics: 50,
  geography: 50, history: 50, 'life-orientation': 50,
}))
same(ufhBedCommerceMathLitMatch.status, 'qualify', 'UFH BEd Commerce MathLit route passes its 28-point score and separate subject tiers')
const ufhBedSocialMatch = evaluateCourse(ufhBedSocialScience, ufh, profile({
  'english-hl': 50, 'isixhosa-hl': 50, history: 50,
  accounting: 50, economics: 50, 'business-studies': 50, 'life-orientation': 50,
}))
same(ufhBedSocialMatch.status, 'qualify', 'UFH BEd Social Science passes both language and History/Geography alternatives plus three other subjects')
const ufhBedFoundationMathLit = ufhEducationCourses.find((item) => item.id === 'ufh-bed-foundation-phase-maths-lit')
const ufhBedFoundationMatch = evaluateCourse(ufhBedFoundationMathLit, ufh, profile({
  'english-hl': 50, 'maths-lit': 60, 'isixhosa-hl': 50,
  accounting: 50, 'business-studies': 50, tourism: 50, 'life-orientation': 50,
}))
same(ufhBedFoundationMatch.status, 'qualify', 'UFH Foundation Phase MathLit route passes the 29-point threshold and three additional subject gates')
const ufhExtendedSoil = ufhExtendedAgriculture.find((item) => item.id === 'ufh-bsc-agriculture-soil-science-extended')
const ufhExtendedSoilMatch = evaluateCourse(ufhExtendedSoil, ufh, profile({
  'english-hl': 50, maths: 40, 'physical-sciences': 50, 'life-sciences': 50,
  accounting: 50, 'business-studies': 50, 'life-orientation': 50,
}))
same(ufhExtendedSoilMatch.status, 'qualify', 'UFH extended Soil Science accepts one of Mathematics or Physical Sciences at level 3 and the other at level 4')
const ufhExtendedSoilBelowBoth = evaluateCourse(ufhExtendedSoil, ufh, profile({
  'english-hl': 50, maths: 40, 'physical-sciences': 40, 'life-sciences': 50,
  accounting: 50, 'business-studies': 50, 'life-orientation': 50,
}))
check(ufhExtendedSoilBelowBoth.gaps.some((gap) => gap.includes('At least one of Mathematics or Physical Sciences at level 4')), 'UFH extended Soil Science rejects a profile where both Mathematics and Physical Sciences are only level 3')
const ufhBaselineAps = computeAps(ufh, profile({
  'english-hl': 50, maths: 50, 'physical-sciences': 50, 'life-sciences': 50,
  geography: 50, history: 30, 'life-orientation': 70,
}))
same(ufhBaselineAps.total, 26, 'UFH official Bachelor baseline produces 26 APS points')
same(ufhBaselineAps.complete, true, 'UFH APS is complete with six academic NSC subjects plus Life Orientation')
same(ufhBaselineAps.counted.find((item) => item.subject === 'life-orientation')?.points, 4, 'UFH caps a 70% Life Orientation result at four APS points')
const ufhLowBand = computeAps(ufh, profile({
  'english-hl': 29, maths: 39, 'physical-sciences': 49, 'life-sciences': 59,
  geography: 69, history: 79, 'life-orientation': 90,
}))
same(ufhLowBand.counted.find((item) => item.subject === 'english-hl')?.points, 0, 'UFH awards zero points for a subject below 30%')
same(ufhLowBand.counted.find((item) => item.subject === 'maths')?.points, 2, 'UFH awards two points at 30–39%')
same(ufhLowBand.counted.find((item) => item.subject === 'physical-sciences')?.points, 3, 'UFH awards three points at 40–49%')
same(ufhLowBand.counted.find((item) => item.subject === 'life-orientation')?.points, 4, 'UFH Life Orientation remains capped at four even for a high percentage')
const ufhTooManySubjects = computeAps(ufh, profile({
  'english-hl': 50, maths: 50, 'physical-sciences': 50, 'life-sciences': 50,
  geography: 50, history: 50, accounting: 50, 'life-orientation': 50,
}))
same(ufhTooManySubjects.complete, false, 'UFH does not guess how to select the APS basket when more than seven NSC results are entered')
same(ufhTooManySubjects.total, 0, 'UFH hides an ambiguous over-seven-subject score instead of displaying an invented total')

const incompleteUfs = evaluateCourse(
  course(ufs, { id: 'ufs-incomplete-test', minAps: 1 }),
  ufs,
  profile({
    'english-hl': 90,
    maths: 80,
    'physical-sciences': 70,
    'life-sciences': 60,
    geography: 50,
    'life-orientation': 60,
  }),
)
same(incompleteUfs.status, 'miss', 'An incomplete institutional score cannot be labelled as meeting minimums')

const bachelorPass = matricPassType(profile({
  'sepedi-hl': 40,
  'english-fal': 30,
  maths: 50,
  accounting: 50,
  'physical-sciences': 50,
  geography: 50,
  'life-orientation': 20,
}))
same(bachelorPass.type, "Bachelor's Degree access", 'NSC Bachelor endorsement is checked against the published six-of-seven pattern')

const diplomaPass = matricPassType(profile({
  'sepedi-hl': 40,
  'english-fal': 30,
  maths: 40,
  accounting: 40,
  'physical-sciences': 40,
  geography: 30,
  'life-orientation': 20,
}))
same(diplomaPass.type, 'Diploma access', 'NSC Diploma endorsement recognises four academic subjects at 40% and the remaining academic subjects at 30%')

const diplomaMissingSecondOther30 = matricPassType(profile({
  'sepedi-hl': 40,
  maths: 50,
  'physical-sciences': 50,
  accounting: 40,
  geography: 20,
  'english-fal': 30,
  'life-orientation': 30,
}))
same(diplomaMissingSecondOther30.type, 'Higher Certificate access', 'A learner with only one further academic subject at 30% is not incorrectly labelled Diploma endorsed')

const bachelorWithHomeLanguageAt50 = matricPassType(profile({
  'sepedi-hl': 50,
  'english-fal': 30,
  maths: 50,
  accounting: 50,
  'physical-sciences': 50,
  geography: 20,
  'life-orientation': 30,
}))
same(bachelorWithHomeLanguageAt50.type, "Bachelor's Degree access", 'The four 50% academic subjects may include Home Language under the DBE 2025 table')


console.log(`Admissions logic checks passed: ${assertions} assertions, including subject-key validation and full-profile smoke tests across ${UNIVERSITIES.length} universities and ${COURSES.length} programmes.`)
