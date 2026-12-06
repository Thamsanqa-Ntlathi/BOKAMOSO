import { readFileSync } from 'node:fs'

const programmeSource = readFileSync(new URL('../src/data/tvet-programmes.ts', import.meta.url), 'utf8')
const collegeSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')
const errors = []

const collegeCampusMap = new Map()
for (const match of collegeSource.matchAll(/\{\n    id: '([^']+)',([\s\S]*?)\n  \},/g)) {
  const [, institutionId, collegeBlock] = match
  const campusBlock = collegeBlock.match(/campuses:\s*\[([\s\S]*?)\]/)?.[1]
  if (campusBlock) {
    collegeCampusMap.set(institutionId, new Set([...campusBlock.matchAll(/id: '([^']+)'/g)].map(([, id]) => id)))
  }
}
const institutionIds = new Set([...collegeSource.matchAll(/id: '([^']+)'/g)].map(([, id]) => id))
const rows = [...programmeSource.matchAll(/\{\s*id: "([^"]+)",([\s\S]*?)\n  \}/g)].map(([, id, body]) => ({
  id,
  institutionId: body.match(/institutionId: "([^"]+)"/)?.[1] ?? '',
  campusId: body.match(/campusId: "([^"]+)"/)?.[1] ?? '',
  officialTitle: body.match(/officialTitle: "([^"]+)"/)?.[1] ?? '',
  qualificationType: body.match(/qualificationType: "(NCV|NATED|OCCUPATIONAL)"/)?.[1] ?? '',
  level: body.match(/level: "([^"]+)"/)?.[1] ?? '',
  sourceUrl: body.match(/sourceUrl: "([^"]+)"/)?.[1] ?? '',
  sourceTitle: body.match(/sourceTitle: "([^"]+)"/)?.[1] ?? '',
  lastCheckedAt: body.match(/lastCheckedAt: "([^"]+)"/)?.[1] ?? '',
  listingStatus: body.match(/listingStatus: '([^']+)'/)?.[1] ?? '',
  intakeStatus: body.match(/intakeStatus: '([^']+)'/)?.[1] ?? '',
}))

const unique = values => new Set(values).size === values.length
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
const validLevel = row => row.qualificationType === 'NCV'
  ? ['L2', 'L3', 'L4'].includes(row.level)
  : row.qualificationType === 'NATED'
    ? /^N[1-6]$/.test(row.level)
    : row.qualificationType === 'OCCUPATIONAL'
      ? /^NQF[2-8]$/.test(row.level)
      : false
const normalHost = url => new URL(url).hostname.replace(/^www\./, '')

if (!rows.length) errors.push('No TVET programme listings found')
if (!unique(rows.map(row => row.id))) errors.push('Duplicate TVET programme IDs found')
if (!unique(rows.map(row => [row.institutionId, row.campusId, row.qualificationType, row.officialTitle, row.level].join('|')))) {
  errors.push('Duplicate institution/campus/qualification/title/level combinations found')
}
for (const row of rows) {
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
    if (campusSource && normalHost(campusSource) !== normalHost(row.sourceUrl)) {
      errors.push(`Programme source domain does not match campus source on ${row.id}`)
    }
  }
  if (!row.sourceTitle) errors.push(`Missing source title on ${row.id}`)
  if (!validDate(row.lastCheckedAt)) errors.push(`Invalid last-checked date on ${row.id}`)
  if (!validLevel(row)) errors.push(`Invalid qualification level on ${row.id}`)
  if (row.listingStatus !== 'officially_listed') errors.push(`Unexpected listing status on ${row.id}`)
  if (row.intakeStatus !== 'not_confirmed') errors.push(`Intake must remain unconfirmed until separately verified on ${row.id}`)
}
// Campus verification and programme-catalogue verification are separate.
// A college may have verified campus locations before it has reliable,
// campus-specific programme evidence. Do not require every verified campus
// to have a programme record; each existing programme must still map to a
// verified campus above.

if (errors.length) {
  console.error('TVET programme validation failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  const colleges = new Set(rows.map(row => row.institutionId))
  console.log(`TVET programme validation passed: ${rows.length} source-linked listings across ${colleges.size} colleges; intakes remain unconfirmed.`)
}
