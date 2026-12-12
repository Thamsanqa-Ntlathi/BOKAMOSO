import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

const apsSource = readFileSync(new URL('../src/lib/aps.ts', import.meta.url), 'utf8')
const apsCompiled = ts.transpileModule(apsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

const apsModule = { exports: {} }
const loadAps = (id) => {
  if (id === '@/data/subjects') {
    return {
      ENGLISH: ['english-hl', 'english-fal'],
      MATHS_ANY: ['maths', 'maths-lit', 'tech-maths'],
      subjectLabel: (key) => key,
    }
  }
  throw new Error(`Unexpected APS test dependency: ${id}`)
}
new Function('require', 'module', 'exports', apsCompiled)(loadAps, apsModule, apsModule.exports)

const matchingSource = readFileSync(new URL('../src/lib/matching.ts', import.meta.url), 'utf8')
const matchingCompiled = ts.transpileModule(matchingSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

const matchingModule = { exports: {} }
const loadMatching = (id) => {
  if (id === './aps') return apsModule.exports
  if (id === '@/data/courses') return { coursesFor: () => [] }
  if (id === '@/data/subjects') return { subjectLabel: (key) => key }
  throw new Error(`Unexpected matching test dependency: ${id}`)
}
new Function('require', 'module', 'exports', matchingCompiled)(loadMatching, matchingModule, matchingModule.exports)
const { evaluateCourse } = matchingModule.exports

const uni = {
  id: 'test-university',
  name: 'Test University',
  short: 'Test U',
  city: 'Test City',
  province: 'Test Province',
  method: 'standard7',
  methodNote: 'Six-subject test fixture',
  scaleLabel: 'out of 42',
  max: 42,
  website: 'https://example.org',
  vibe: 'Test fixture',
}

const course = {
  id: 'test-course',
  uni: uni.id,
  name: 'Test Programme',
  faculty: 'Test faculty',
  minAps: 30,
  requirements: [],
  careers: [],
}

const profile = (subjects) => ({
  name: '',
  grade: '12',
  province: '',
  interests: [],
  subjects,
})

const validSubjects = [
  { subject: 'english-hl', mark: 85 },
  { subject: 'maths', mark: 80 },
  { subject: 'physical-sciences', mark: 75 },
  { subject: 'life-sciences', mark: 70 },
  { subject: 'geography', mark: 65 },
  { subject: 'sepedi-hl', mark: 60 },
]

test('course matching remains incomplete when the profile duplicates a subject', () => {
  const learner = profile([
    ...validSubjects,
    { subject: 'english-hl', mark: 90 },
  ])
  const match = evaluateCourse(course, uni, learner)
  assert.equal(match.status, 'incomplete')
  assert.equal(match.aps.complete, false)
  assert.match(match.gaps.join(' '), /APS calculation incomplete/)
})

test('course matching remains incomplete when a mark is outside 0–100', () => {
  const learner = profile([
    { ...validSubjects[0], mark: 120 },
    ...validSubjects.slice(1),
  ])
  const match = evaluateCourse(course, uni, learner)
  assert.equal(match.status, 'incomplete')
  assert.equal(match.aps.complete, false)
})

test('a valid complete learner profile can still reach the normal matching path', () => {
  const learner = profile(validSubjects)
  const match = evaluateCourse(course, uni, learner)
  assert.equal(match.aps.complete, true)
  assert.equal(match.status, 'qualify')
})
