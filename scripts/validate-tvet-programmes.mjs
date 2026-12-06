import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../src/data/tvet-programmes.ts', import.meta.url), 'utf8')
const colleges = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')
const errors = []
const rows = [...source.matchAll(/\{\s*id:\s*'([^']+)',([\s\S]*?)\n  \}/g)].map(([, id, body]) => ({
  id,
  institutionId: body.match(/institutionId:\s*'([^']+)'/)?.[1] ?? '',
  campusId: body.match(/campusId:\s*'([^']+)'/)?.[1] ?? '',
  sourceUrl: body.match(/sourceUrl:\s*'([^']+)'/)?.[1] ?? '',
  qualificationType: body.match(/qualificationType:\s*'(NCV|NATED)'/)?.[1] ?? '',
  level: body.match(/level:\s*'([^']+)'/)?.[1] ?? '',
  intakeStatus: body.match(/intakeStatus:\s*'([^']+)'/)?.[1] ?? '',
}))
const unique = values => new Set(values).size === values.length
if (!rows.length) errors.push('No TVET programme listings found')
if (!unique(rows.map(row => row.id))) errors.push('Duplicate TVET programme IDs found')
for (const row of rows) {
  if (row.institutionId !== 'waterberg-tvet-college') errors.push(`Unexpected institution on ${row.id}`)
  if (!/^waterberg-(business-studies-centre|it-computer-science-centre|engineering-skills-centre|thabazimbi-campus)$/.test(row.campusId)) errors.push(`Unknown campus on ${row.id}`)
  if (!/^https:\/\//.test(row.sourceUrl)) errors.push(`Invalid source URL on ${row.id}`)
  if (!row.qualificationType || !row.level) errors.push(`Missing qualification type or level on ${row.id}`)
  if (row.intakeStatus !== 'not_confirmed') errors.push(`Unverified intake status must remain not_confirmed on ${row.id}`)
}
for (const campusId of ['waterberg-business-studies-centre','waterberg-it-computer-science-centre','waterberg-engineering-skills-centre','waterberg-thabazimbi-campus']) {
  if (!rows.some(row => row.campusId === campusId)) errors.push(`No programme records for ${campusId}`)
}
if (!colleges.includes("id: 'waterberg-tvet-college'")) errors.push('Waterberg TVET College not found in institution directory')
if (errors.length) {
  console.error('TVET programme validation failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  console.log(`TVET programme validation passed: ${rows.length} source-linked Waterberg listings across four verified college centres; intakes remain unconfirmed.`)
}
