import { readFileSync } from 'node:fs'

const universitiesSource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
const tvetSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')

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
  return { id, name, website }
})
const colleges = [...tvetSource.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*"([^"]+)",\s*province:\s*"([^"]+)"/g)]
  .map(([, id, name, province]) => ({ id, name, province }))

function checkCount(label, rows, expected) {
  if (rows.length !== expected) errors.push(`${label}: expected ${expected}, found ${rows.length}`)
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
checkUnique('TVET college IDs', colleges.map(row => row.id))
checkUnique('TVET college names', colleges.map(row => row.name))

for (const { id, name, website } of universities) {
  if (!id.trim()) errors.push('University with an empty ID found')
  if (!name.trim()) errors.push(`University "${id}" has an empty name`)
  if (!/^https?:\/\//.test(website)) errors.push(`University "${name || id}" has an invalid website`)
}

for (const { id, name, province } of colleges) {
  if (!id.trim()) errors.push('TVET college with an empty ID found')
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
  console.log('Institution data validation passed: 26 unique universities, 50 uniquely identified TVET colleges, valid university websites, and all 9 provinces represented.')
}
