import { readFileSync } from 'node:fs'

const universitiesSource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
const tvetSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')
const coursesSource = readFileSync(new URL('../src/data/courses.ts', import.meta.url), 'utf8')

const errors = []
const provinces = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
]

// Parse each university object independently so fields cannot accidentally
// be matched across adjacent objects or comments.
const universities = [...universitiesSource.matchAll(/\{\s*id:\s*'([^']+)'([\s\S]*?)\n\s*\}/g)].map(([, id, body]) => {
  const name = body.match(/^\s*name:\s*'([^']+)'/m)?.[1] ?? ''
  const website = body.match(/^\s*website:\s*'([^']+)'/m)?.[1] ?? ''
  const method = body.match(/^\s*method:\s*'([^']+)'/m)?.[1] ?? ''
  const max = Number(body.match(/^\s*max:\s*(\d+)/m)?.[1] ?? 0)
  return { id, name, website, method, max }
})
const colleges = [...tvetSource.matchAll(/\{\s*name:\s*"([^"]+)",\s*province:\s*"([^"]+)"\s*\}/g)]
  .map(([, name, province]) => ({ name, province }))

function checkCount(label, rows, expected) {
  const actual = Array.isArray(rows) ? rows.length : rows
  if (actual !== expected) errors.push(`${label}: expected ${expected}, found ${actual}`)
}

function checkUnique(label, values) {
  const normalized = values.map(value => value.trim().toLocaleLowerCase())
  const duplicates = [...new Set(normalized.filter((value, index) => normalized.indexOf(value) !== index))]
  if (duplicates.length) errors.push(`${label}: duplicate values: ${duplicates.join(', ')}`)
}

checkCount('Public universities', universities, 26)
checkCount('Public TVET colleges', colleges, 50)
checkUnique('University IDs', universities.map(row => row.id))
checkUnique('University names', universities.map(row => row.name))
checkCount('Universities with an APS method configured or explicitly pending', universities.filter(row => row.method).length, 26)

const courseRecords = [...coursesSource.matchAll(/\{\s*id:\s*'([^']+)'[\s\S]*?\buni:\s*'([^']+)'/g)].map(([, id, universityId]) => ({ id, universityId }))
checkUnique('University programme IDs', courseRecords.map(row => row.id))
for (const course of courseRecords) {
  if (!universities.some(university => university.id === course.universityId)) errors.push('Programme "' + course.id + '" references unknown university "' + course.universityId + '"')
}
checkUnique('TVET college names', colleges.map(row => row.name))

for (const { id, name, website, method, max } of universities) {
  if (!id.trim()) errors.push('University with an empty ID found')
  if (!name.trim()) errors.push(`University "${id}" has an empty name`)
  if (!/^https?:\/\//.test(website)) errors.push(`University "${name || id}" has an invalid website`)
  if (!method.trim()) errors.push(`University "${name || id}" has no APS method or pending status`)
  if (!Number.isFinite(max) || max < 0 || (method !== 'pending' && max === 0)) errors.push(`University "${name || id}" has an invalid APS maximum`)
}

for (const { name, province } of colleges) {
  if (!name.trim()) errors.push('TVET college with an empty name found')
  if (!provinces.includes(province)) errors.push(`TVET college "${name}" has unknown province "${province}"`)
}

const representedProvinces = new Set(colleges.map(row => row.province))
for (const province of provinces) {
  if (!representedProvinces.has(province)) errors.push(`TVET directory has no college listed for ${province}`)
}

if (errors.length) {
  console.error('Institution data validation failed:')
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  const pendingAps = universities.filter(row => row.method === 'pending').length
  console.log(`Institution data validation passed: 26 universities, 50 TVET colleges, ${courseRecords.length} university programme records, valid programme references, ${pendingAps} explicitly pending APS method(s), and all 9 provinces represented.`)
}
