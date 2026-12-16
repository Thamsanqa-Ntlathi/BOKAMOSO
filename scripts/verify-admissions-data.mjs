import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')
const [types, universities, courses, subjects, tvet, aps, matching, results, readme, verification] = await Promise.all([
  read('../src/types/index.ts'),
  read('../src/data/universities.ts'),
  read('../src/data/courses.ts'),
  read('../src/data/subjects.ts'),
  read('../src/data/tvet.ts'),
  read('../src/lib/aps.ts'),
  read('../src/lib/matching.ts'),
  read('../src/components/Results.tsx'),
  read('../README.md'),
  read('../docs/UNIVERSITY_ADMISSIONS_VERIFICATION.md'),
])

function unique(values, label) {
  assert.equal(new Set(values).size, values.length, `Duplicate ${label}: ${values.join(', ')}`)
}

const universityEntries = [...universities.matchAll(/id: '([^']+)'[\s\S]*?method: '([^']+)'/g)]
const universityIds = universityEntries.map((match) => match[1])
const methodsByUniversity = new Map(universityEntries.map((match) => [match[1], match[2]]))
unique(universityIds, 'university IDs')
assert.equal(universityIds.length, 26, 'The public university directory should contain 26 institutions')

const apsMethodLine = types.match(/export type ApsMethod = ([^\n]+)/)?.[1] ?? ''
const declaredApsMethods = [...apsMethodLine.matchAll(/'([^']+)'/g)].map((match) => match[1])
const implementedApsMethods = new Set([...aps.matchAll(/case '([^']+)'/g)].map((match) => match[1]))
for (const method of declaredApsMethods) {
  assert(implementedApsMethods.has(method), `APS method type has no computeAps case: ${method}`)
}

const statusLine = types.match(/export type MatchStatus = ([^\n]+)/)?.[1] ?? ''
const statuses = [...statusLine.matchAll(/'([^']+)'/g)].map((match) => match[1])
const statusStyles = results.slice(results.indexOf('const STATUS_STYLE'), results.indexOf('function MatchCard'))
for (const status of statuses) {
  assert(new RegExp(`^\\s*${status}:`, 'm').test(statusStyles), `Missing result style for match status: ${status}`)
}
assert(matching.includes("status = 'review'"), 'Manual-review match state must be produced')
assert(results.includes('Meets recorded marks — check extra admission conditions'), 'Manual-review matches need their own result section')

const courseEntries = [...courses.matchAll(/id: '([^']+)',\s*\n\s*uni: '([^']+)',([\s\S]*?)(?=\n  \},)/g)]
const courseIds = courseEntries.map((match) => match[1])
unique(courseIds, 'course IDs')
const courseUniversities = new Set(courseEntries.map((match) => match[2]))
assert.equal(courseUniversities.size, 20, 'The current programme catalogue should cover 20 universities')
assert.equal(courseEntries.length, 286, 'The current programme catalogue should contain 286 explicit course records')
for (const match of courseEntries) {
  assert(methodsByUniversity.has(match[2]), `Course ${match[1]} references an unknown university: ${match[2]}`)
}

const newlyVerifiedUniversities = ['cut', 'cput', 'tut', 'ul', 'unisa', 'ufs', 'univen', 'ru', 'ump', 'ufh', 'nmu', 'vut', 'wsu']
for (const id of newlyVerifiedUniversities) {
  const start = universities.indexOf(`id: '${id}'`)
  assert(start >= 0, `Missing university record: ${id}`)
  const end = universities.indexOf('\n  },', start)
  const block = universities.slice(start, end < 0 ? universities.length : end)
  assert(block.includes('apsSourceUrl:'), `Missing official APS source link for ${id}`)
  assert(block.includes('apsVerifiedOn:'), `Missing APS verification date for ${id}`)
}
for (const entry of courseEntries.filter((match) => ['cput', 'tut', 'ul', 'unisa', 'ufs', 'univen', 'ru', 'ump', 'vut', 'wsu'].includes(match[2]))) {
  assert(entry[3].includes('sourceUrl:'), `Missing official programme source for ${entry[1]}`)
}

const tvetCount = [...tvet.matchAll(/name:/g)].length
assert.equal(tvetCount, 50, 'TVET directory should contain 50 public colleges')

const languageKeys = [...subjects.matchAll(/key: '([^']+)-(hl|fal)'/g)].map((match) => match[1])
const languages = new Set(languageKeys)
assert.equal(languages.size, 11, 'Subject list should include all 11 official languages')
for (const language of languages) {
  assert(languageKeys.filter((key) => key === language).length === 2, `Missing HL/FAL pair for ${language}`)
  assert(subjects.includes(`key: '${language}-hl'`) && subjects.includes(`key: '${language}-fal'`), `Incomplete language pair: ${language}`)
}

assert(aps.includes("otherAt50 >= 4 && otherAt30 >= 5"), 'Bachelor pass estimate must check four 50% subjects and the additional 30% subject')
assert(results.includes('Department of Basic Education · NSC pass requirements'), 'NSC pass banner should link to the official DBE source')
assert(readme.includes('APS calculators with current-source records are active for 21 universities') && readme.includes('286 indicative programme records across 20 universities'), 'README coverage totals are stale')
assert(verification.includes('| APS methods active | 21 |') && verification.includes('| Programme records in the catalogue | 286 |') && verification.includes('| Universities with programme records | 20 |'), 'Verification register coverage totals are stale')

console.log([
  'Admissions data checks passed.',
  `Universities: ${universityIds.length} (active APS methods: ${universityEntries.filter((entry) => entry[2] !== 'pending').length})`,
  `Programmes: ${courseEntries.length}`,
  `TVET colleges: ${tvetCount}`,
  `Official languages with HL/FAL: ${languages.size}`,
].join('\n'))
