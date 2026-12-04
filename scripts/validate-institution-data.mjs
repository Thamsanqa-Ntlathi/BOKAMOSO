import { readFileSync } from 'node:fs'

const universitiesSource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
const tvetSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')

const errors = []
const provinces = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
]

const universities = [...universitiesSource.matchAll(/\{\s*id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?website:\s*'([^']+)'/g)]
const colleges = [...tvetSource.matchAll(/\{\s*name:\s*"([^"]+)",\s*province:\s*"([^"]+)"\s*\}/g)]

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
checkUnique('University IDs', universities.map(row => row[1]))
checkUnique('University names', universities.map(row => row[2]))
checkUnique('TVET college names', colleges.map(row => row[1]))

for (const [, name, website] of universities) {
  if (!name.trim()) errors.push('University with an empty name found')
  if (!(website.startsWith('https://') || website.startsWith('http://'))) errors.push(`University "${name}" has an invalid website`)
}

for (const [, name, province] of colleges) {
  if (!name.trim()) errors.push('TVET college with an empty name found')
  if (!provinces.includes(province)) errors.push(`TVET college "${name}" has unknown province "${province}"`)
}

const representedProvinces = new Set(colleges.map(row => row[2]))
for (const province of provinces) {
  if (!representedProvinces.has(province)) errors.push(`TVET directory has no college listed for ${province}`)
}

if (errors.length) {
  console.error('Institution data validation failed:')
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log('Institution data validation passed: 26 unique universities, 50 unique TVET colleges, valid university websites, and all 9 provinces represented.')
}
