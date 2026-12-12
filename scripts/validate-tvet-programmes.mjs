import { readFileSync } from 'node:fs'

const programmeSource = readFileSync(new URL('../src/data/tvet-programmes.ts', import.meta.url), 'utf8')
const collegeSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')
const errors = []
const institutionIds = new Set([...collegeSource.matchAll(/id: '([^']+)'/g)].map(([, id]) => id))

const collegeCampusMap = new Map()
for (const match of collegeSource.matchAll(/\{\n    id: '([^']+)',([\s\S]*?)\n  \},/g)) {
  const [, institutionId, collegeBlock] = match
  // Campus names may legitimately contain square brackets (for example,
  // "Ezakheni [A] Campus"). Keep quoted strings intact while finding the
  // closing array bracket, otherwise the parser truncates the campus list.
  const campusBlock = collegeBlock.match(/campuses:\s*\[((?:'[^']*'|"[^"]*"|[^\]])*)\]/)?.[1]
  if (campusBlock) {
    collegeCampusMap.set(institutionId, new Set([...campusBlock.matchAll(/id: '([^']+)'/g)].map(([, id]) => id)))
  }
}

// The catalogue contains TypeScript objects, compact JSON objects and pretty-printed
// multiline JSON. Parse all formats so institution batches cannot bypass validation.
const multilineRows = [...programmeSource.matchAll(/^[ \t]*\{\r?\n[ \t]*id: "([^"]+)",([\s\S]*?)^[ \t]*\},?[ \t]*$/gm)]
  .map(([, id, body]) => {
    const read = (field, singleQuoted = false) => {
      const quotePattern = singleQuoted ? `['"]` : '"'
      return body.match(new RegExp(`(?:\\b${field}\\b|"${field}")\\s*:\\s*${quotePattern}([^${singleQuoted ? "'\"" : '"'}]*)${quotePattern}`))?.[1] ?? ''
    }
    return {
      id,
      institutionId: read('institutionId'),
      campusId: read('campusId'),
      officialTitle: read('officialTitle'),
      qualificationType: read('qualificationType'),
      level: read('level'),
      sourceUrl: read('sourceUrl'),
      sourceTitle: read('sourceTitle'),
      lastCheckedAt: read('lastCheckedAt'),
      listingStatus: read('listingStatus', true),
      intakeStatus: read('intakeStatus', true),
      availabilityNote: body.includes('availabilityNote') ? read('availabilityNote') : undefined,
    }
  })

const compactRows = []
for (const match of programmeSource.matchAll(/^[ \t]*(\{"id":.*\})[,]?[ \t]*$/gm)) {
  try {
    compactRows.push(JSON.parse(match[1]))
  } catch (error) {
    errors.push('Unable to parse compact programme row: ' + String(error))
  }
}

const multilineJsonRows = []
for (const match of programmeSource.matchAll(/^[ \t]*\{\r?\n(?=[ \t]*"id"\s*:)[\s\S]*?^[ \t]*\},?[ \t]*$/gm)) {
  try {
    multilineJsonRows.push(JSON.parse(match[0].trim().replace(/,$/, '')))
  } catch (error) {
    errors.push('Unable to parse multiline JSON programme row: ' + String(error))
  }
}

const rows = [...multilineRows, ...compactRows, ...multilineJsonRows]
const declaredRowCount = [...programmeSource.matchAll(/\bid:\s*["'][^"']+["']|"id"\s*:\s*"[^"]+"/g)].length

// Keep public coverage claims in sync with the catalogue that this validator parses.
const readmeSource = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
const inventorySource = readFileSync(new URL('../docs/TVET_PROGRAMME_INVENTORY.md', import.meta.url), 'utf8')
const catalogueCollegeIds = new Set(rows.map(row => row.institutionId))
const catalogueCollegeCount = catalogueCollegeIds.size

// Keep the human-readable "colleges still awaiting programme rows" section
// synchronized with the actual 50-college directory and parsed catalogue.
const directoryEntries = []
const directoryLines = collegeSource.split(/\r?\n/)
for (let index = 0; index < directoryLines.length; index += 1) {
  const line = directoryLines[index]
  if (!/^  \{$/.test(line) && !/^  \{ id:/.test(line)) continue
  const block = directoryLines.slice(index, index + 8).join('\n')
  const idMatch = block.match(/^  \{\s*id: '([^']+)'|^  \{ id: '([^']+)'/m)
  const nameMatch = block.match(/^\s{4}name: "([^"]+)"|^  \{ id: '[^']+', name: "([^"]+)"/m)
  const id = idMatch?.[1] ?? idMatch?.[2]
  const name = nameMatch?.[1] ?? nameMatch?.[2]
  if (id && name) directoryEntries.push({ id, name })
}
const missingDirectoryEntries = directoryEntries.filter(entry => !catalogueCollegeIds.has(entry.id))
const gapSection = inventorySource.match(
  /### Colleges still awaiting programme-level records \((\d+)\)\s+([\s\S]*?)\n\nThese are programme-catalogue gaps/,
)
if (!gapSection) {
  errors.push('TVET inventory is missing the machine-checkable list of colleges without programme rows')
} else {
  const declaredGapCount = Number(gapSection[1])
  const listedGapNames = [...gapSection[2].matchAll(/^\*\*[^*]+:\*\*\s*(.+)$/gm)]
    .flatMap(([, names]) => names.split(';').map(name => name.trim().replace(/\.$/, '')).filter(Boolean))
  const expectedGapNames = missingDirectoryEntries.map(entry => entry.name).sort()
  const actualGapNames = listedGapNames.slice().sort()
  if (declaredGapCount !== missingDirectoryEntries.length || listedGapNames.length !== declaredGapCount) {
    errors.push(`TVET inventory gap count is stale: expected ${missingDirectoryEntries.length} named colleges, heading declares ${declaredGapCount} and list contains ${listedGapNames.length}`)
  }
  if (JSON.stringify(actualGapNames) !== JSON.stringify(expectedGapNames)) {
    const missingNames = expectedGapNames.filter(name => !actualGapNames.includes(name))
    const extraNames = actualGapNames.filter(name => !expectedGapNames.includes(name))
    errors.push(`TVET inventory gap list does not match the directory/catalogue; missing: ${missingNames.join(', ') || 'none'}; stale/extra: ${extraNames.join(', ') || 'none'}`)
  }
}
const readmeCoverage = readmeSource.match(/\|\s*TVET programme catalogue\s*\|\s*([\d,]+) source-linked listings across (\d+) colleges\s*\|/)
const inventoryCoverage = inventorySource.match(/contains ([\d,]+) source-linked listings across (\d+) institutions/)
const numeric = value => Number(value.replace(/,/g, ''))
if (!readmeCoverage) errors.push('README is missing the machine-checkable TVET catalogue coverage row')
else if (numeric(readmeCoverage[1]) !== rows.length || Number(readmeCoverage[2]) !== catalogueCollegeCount) {
  errors.push(`README TVET coverage is stale: expected ${rows.length} listings across ${catalogueCollegeCount} colleges`)
}
if (!inventoryCoverage) errors.push('TVET inventory is missing the machine-checkable coverage summary')
else if (numeric(inventoryCoverage[1]) !== rows.length || Number(inventoryCoverage[2]) !== catalogueCollegeCount) {
  errors.push(`TVET inventory coverage is stale: expected ${rows.length} listings across ${catalogueCollegeCount} colleges`)
}

const typeCounts = {
  NCV: rows.filter(row => row.qualificationType === 'NCV').length,
  NATED: rows.filter(row => row.qualificationType === 'NATED').length,
  OCCUPATIONAL: rows.filter(row => row.qualificationType === 'OCCUPATIONAL').length,
}
const readmeTypeCoverage = readmeSource.match(/\|\s*TVET listing types\s*\|\s*([\d,]+) NC\(V\),\s*([\d,]+) NATED and\s*([\d,]+) occupational listings\s*\|/)
const inventoryTypeCoverage = inventorySource.match(/contains [\d,]+ source-linked listings across \d+ institutions:\s*([\d,]+) NC\(V\),\s*([\d,]+) NATED and\s*([\d,]+) occupational records/)
const documentedTypeCounts = match => match
  ? match.slice(1).map(numeric)
  : undefined
const sameTypeCounts = actual =>
  actual && actual[0] === typeCounts.NCV &&
  actual[1] === typeCounts.NATED &&
  actual[2] === typeCounts.OCCUPATIONAL
if (!readmeTypeCoverage) errors.push('README is missing the machine-checkable TVET qualification-type totals')
else if (!sameTypeCounts(documentedTypeCounts(readmeTypeCoverage))) {
  errors.push(`README TVET type totals are stale: expected ${typeCounts.NCV} NC(V), ${typeCounts.NATED} NATED and ${typeCounts.OCCUPATIONAL} occupational listings`)
}
if (!inventoryTypeCoverage) errors.push('TVET inventory is missing the machine-checkable qualification-type totals')
else if (!sameTypeCounts(documentedTypeCounts(inventoryTypeCoverage))) {
  errors.push(`TVET inventory type totals are stale: expected ${typeCounts.NCV} NC(V), ${typeCounts.NATED} NATED and ${typeCounts.OCCUPATIONAL} occupational listings`)
}
if (typeCounts.NCV + typeCounts.NATED + typeCounts.OCCUPATIONAL !== rows.length) {
  errors.push('TVET qualification-type totals do not reconcile to the programme row count')
}

const unique = values => new Set(values).size === values.length
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
const validLevel = row => row.qualificationType === 'NCV'
  ? ['L2', 'L3', 'L4'].includes(row.level)
  : row.qualificationType === 'NATED'
    ? /^N[1-6]$/.test(row.level)
      || row.level === 'Level not specified by source'
      || /^Intro N[1-6]–N[1-6] \(\d+ months\)$/.test(row.level)
    : row.qualificationType === 'OCCUPATIONAL'
      ? /^NQF[2-8]$/.test(row.level)
      : false
const normalHost = url => new URL(url).hostname.replace(/^www\./, '')
const sameCollegeHost = (programmeHost, campusHost) =>
  programmeHost === campusHost || programmeHost.endsWith(`.${campusHost}`)

if (!rows.length) errors.push('No TVET programme listings found')
if (rows.length !== declaredRowCount) {
  errors.push(`Catalogue parser found ${rows.length} rows but source contains ${declaredRowCount} row declarations`)
}
if (!unique(rows.map(row => row.id))) errors.push('Duplicate TVET programme IDs found')
if (!unique(rows.map(row => [row.institutionId, row.campusId, row.qualificationType, row.officialTitle, row.level].join('|')))) {
  errors.push('Duplicate institution/campus/qualification/title/level combinations found')
}
for (const row of rows) {
  if (!row.id) errors.push('Programme row has no ID')
  if (!institutionIds.has(row.institutionId)) errors.push(`Unknown institution on ${row.id}: ${row.institutionId}`)
  const campuses = collegeCampusMap.get(row.institutionId)
  if (!campuses || !campuses.has(row.campusId)) errors.push(`Campus is not listed under ${row.institutionId}: ${row.campusId}`)
  if (!row.officialTitle) errors.push(`Missing official programme title on ${row.id}`)
  if (!row.sourceUrl.startsWith('https://')) errors.push(`Source must use HTTPS on ${row.id}`)
  else if (campuses?.has(row.campusId)) {
    const campusBlock = [...collegeSource.matchAll(/\{\s*id: '([^']+)',[\s\S]*?campuses:\s*\[([\s\S]*?)\][\s\S]*?\n  \},/g)]
      .find(match => match[1] === row.institutionId)?.[2] ?? ''
    const campusSource = [...campusBlock.matchAll(/\{[^}]*id: '([^']+)'[^}]*officialSourceUrl: '([^']+)'[^}]*\}/g)]
      .find(match => match[1] === row.campusId)?.[2]
    if (campusSource && !sameCollegeHost(normalHost(row.sourceUrl), normalHost(campusSource))) {
      errors.push(`Programme source domain does not match campus source on ${row.id}`)
    }
  }
  if (!row.sourceTitle) errors.push(`Missing source title on ${row.id}`)
  if (!validDate(row.lastCheckedAt)) errors.push(`Invalid last-checked date on ${row.id}`)
  if (!validLevel(row)) errors.push(`Invalid qualification level on ${row.id}: ${row.level}`)
  if (row.listingStatus !== 'officially_listed') errors.push(`Unexpected listing status on ${row.id}`)
  if (row.intakeStatus !== 'not_confirmed') errors.push(`Intake must remain unconfirmed until separately verified on ${row.id}`)
  if (row.availabilityNote !== undefined && (typeof row.availabilityNote !== 'string' || !row.availabilityNote.trim())) errors.push(`Invalid availability note on ${row.id}`)
}

// Campus verification and programme-catalogue verification are separate.
// Do not require every verified campus to have a programme record, but every
// programme row must resolve to a campus in the college directory.

if (errors.length) {
  console.error('TVET programme validation failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  const colleges = new Set(rows.map(row => row.institutionId))
  console.log(`TVET programme validation passed: ${rows.length} source-linked listings across ${colleges.size} colleges; all listing rows parsed; intakes remain unconfirmed.`)
}
