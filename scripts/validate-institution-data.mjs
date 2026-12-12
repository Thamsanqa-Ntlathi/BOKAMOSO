import { readFileSync } from 'node:fs'

const universitiesSource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
const tvetSource = readFileSync(new URL('../src/data/tvet.ts', import.meta.url), 'utf8')
const coursesSource = readFileSync(new URL('../src/data/courses.ts', import.meta.url), 'utf8')
const apsSource = readFileSync(new URL('../src/lib/aps.ts', import.meta.url), 'utf8')

const errors = []
const provinces = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
]

// Parse each university object independently so fields cannot accidentally
// be matched across adjacent objects or comments.
const universities = [...universitiesSource.matchAll(/\{\s*id:\s*'([^']+)'([\s\S]*?)\n\s*\}/g)].map(([, id, body]) => {
  const read = field => body.match(new RegExp("^\\s*" + field + ":\\s*'([^']+)'", "m"))?.[1] ?? ''
  const name = read('name')
  const website = read('website')
  const method = read('method')
  const methodNote = read('methodNote')
  const scaleLabel = read('scaleLabel')
  const max = Number(body.match(/^\s*max:\s*(\d+)/m)?.[1] ?? Number.NaN)
  return { id, name, website, method, methodNote, scaleLabel, max }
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

checkCount('Universities with an APS method configured or explicitly pending', universities.filter(row => row.method).length, 26)

const courseRecords = [...coursesSource.matchAll(/\{\s*id:\s*'([^']+)'[\s\S]*?\buni:\s*'([^']+)'/g)]
  .map(([, id, universityId]) => ({ id, universityId }))
checkUnique('University programme IDs', courseRecords.map(row => row.id))
for (const course of courseRecords) {
  if (!universities.some(university => university.id === course.universityId)) {
    errors.push(`Programme "${course.id}" references unknown university "${course.universityId}"`)
  }
}
checkUnique('TVET college IDs', colleges.map(row => row.id))
checkUnique('TVET college names', colleges.map(row => row.name))

for (const { id, name, website } of universities) {
  if (!id.trim()) errors.push('University with an empty ID found')
  if (!name.trim()) errors.push(`University "${id}" has an empty name`)
  if (!/^https?:\/\//.test(website)) errors.push(`University "${name || id}" has an invalid website`)
}

const allowedApsMethods = new Set([
  'standard7', 'standard8', 'wits', 'uwc', 'uct', 'maties', 'rhodes', 'ufs',
  'cput', 'cput2', 'cput3', 'cut', 'nmu', 'tut', 'vut', 'wsu', 'smu',
  'spu', 'univen', 'ufh', 'unizulu', 'mut', 'dut', 'pending',
])
const implementedApsCases = new Set([...apsSource.matchAll(/case\s+'([^']+)'/g)].map(([, method]) => method))
const intentionallyPendingAps = new Set(['mut', 'ump'])
for (const { id, method, methodNote, scaleLabel, max } of universities) {
  if (!allowedApsMethods.has(method)) errors.push(`University "${id}" has unknown APS method "${method}"`)
  if (!methodNote.trim()) errors.push(`University "${id}" has no APS method explanation`)
  if (!scaleLabel.trim()) errors.push(`University "${id}" has no APS scale label`)
  if (!Number.isFinite(max) || max < 0) errors.push(`University "${id}" has invalid APS maximum`)
  if (method === 'pending') {
    if (max !== 0) errors.push(`Pending APS method "${id}" must have max 0 so no score is displayed`)
    if (!/pending|not verified/i.test(scaleLabel) || !/pending|not verified|disabled|withheld/i.test(methodNote)) {
      errors.push(`Pending APS method "${id}" must visibly explain that its rule is not verified`)
    }
  } else {
    if (max <= 0) errors.push(`Configured APS method "${id}" must have a positive maximum`)
    if (/pending|not verified/i.test(scaleLabel)) errors.push(`Configured APS method "${id}" has a pending scale label`)
    if (!implementedApsCases.has(method)) errors.push(`Configured APS method "${id}" has no matching computeAps switch case: ${method}`)
  }
}
for (const id of intentionallyPendingAps) {
  const university = universities.find(row => row.id === id)
  if (!university) errors.push(`Expected unresolved APS institution "${id}" is missing from the directory`)
  else if (university.method !== 'pending') errors.push(`APS institution "${id}" must remain pending until its general formula is verified`)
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
