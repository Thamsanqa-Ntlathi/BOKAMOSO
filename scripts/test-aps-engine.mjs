import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

// Load the real APS module after transpiling TypeScript. Its only runtime
// dependency is the subject-label/constants module, which is safely stubbed
// here so these regression tests run in Node without a browser or test package.
const source = readFileSync(new URL('../src/lib/aps.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

const cjsModule = { exports: {} }
const load = (id) => {
  if (id === '@/data/subjects') {
    return {
      ENGLISH: ['english-hl', 'english-fal'],
      MATHS_ANY: ['maths', 'maths-lit', 'tech-maths'],
      subjectLabel: (key) => key,
    }
  }
  throw new Error(`Unexpected APS test dependency: ${id}`)
}
new Function('require', 'module', 'exports', compiled)(load, cjsModule, cjsModule.exports)
const { computeAps, bestIn, matricPassType } = cjsModule.exports

const university = (method = 'standard7', max = 42) => ({
  id: 'test-university',
  name: 'Test University',
  short: 'Test U',
  city: 'Test City',
  province: 'Test Province',
  method,
  methodNote: 'Test method',
  scaleLabel: `out of ${max}`,
  max,
  website: 'https://example.org',
  vibe: 'Test fixture',
})

const profile = (subjects) => ({
  name: '',
  grade: '12',
  province: '',
  interests: [],
  subjects,
})

test('a valid zero-percent mark is retained as a real result', () => {
  const learner = profile([
    { subject: 'english-hl', mark: 0 },
    { subject: 'maths', mark: 50 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 70 },
    { subject: 'sepedi-hl', mark: 80 },
  ])
  const result = computeAps(university(), learner)
  assert.equal(result.complete, true)
  assert.equal(result.counted.length, 6)
  assert.equal(result.counted.find((row) => row.subject === 'english-hl')?.points, 1)
})

test('duplicate entered subjects withhold the APS instead of double-counting', () => {
  const learner = profile([
    { subject: 'english-hl', mark: 90 },
    { subject: 'english-hl', mark: 80 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
  ])
  const result = computeAps(university(), learner)
  assert.equal(result.complete, false)
  assert.equal(result.total, 0)
  assert.equal(result.counted.length, 0)
  assert.match(result.notes.join(' '), /one result per subject/)
  assert.equal(bestIn(learner, ['english-hl']), undefined)
  assert.deepEqual(matricPassType(learner), { type: 'Check subject marks', aps: 0, qualifies: false })
})

test('out-of-range entered marks are not silently ignored', () => {
  const learner = profile([
    { subject: 'english-hl', mark: 120 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
    { subject: 'sepedi-hl', mark: 50 },
  ])
  const result = computeAps(university(), learner)
  assert.equal(result.complete, false)
  assert.equal(result.total, 0)
  assert.match(result.notes.join(' '), /0 to 100/)
})

test('an institution with an unverified method never emits a numeric score', () => {
  const learner = profile([
    { subject: 'english-hl', mark: 90 },
    { subject: 'maths', mark: 90 },
    { subject: 'physical-sciences', mark: 90 },
    { subject: 'life-sciences', mark: 90 },
    { subject: 'geography', mark: 90 },
    { subject: 'sepedi-hl', mark: 90 },
  ])
  const result = computeAps(university('pending', 0), learner)
  assert.equal(result.complete, false)
  assert.equal(result.total, 0)
  assert.equal(result.max, 0)
  assert.match(result.notes.join(' '), /not yet been verified/)
})

test('WSU does not count English twice to satisfy its two-language requirement', () => {
  const learner = profile([
    { subject: 'english-fal', mark: 85 },
    { subject: 'maths', mark: 80 },
    { subject: 'physical-sciences', mark: 75 },
    { subject: 'life-sciences', mark: 70 },
    { subject: 'geography', mark: 65 },
    { subject: 'history', mark: 60 },
  ])
  const result = computeAps(university('wsu', 48), learner)
  assert.equal(result.complete, false)
  assert.match(result.notes.join(' '), /another language subject/)
})

test('WSU completes its six-subject score with English and the complementary language category', () => {
  const learner = profile([
    { subject: 'english-fal', mark: 85 },
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'maths', mark: 75 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 65 },
    { subject: 'geography', mark: 60 },
    { subject: 'life-orientation', mark: 90 },
  ])
  const result = computeAps(university('wsu', 48), learner)
  assert.equal(result.complete, true)
  assert.equal(result.counted.length, 6)
  assert.ok(result.counted.some((row) => row.subject === 'english-fal'))
  assert.ok(result.counted.some((row) => row.subject === 'sepedi-hl'))
  assert.ok(!result.counted.some((row) => row.subject === 'life-orientation'))
})

test('WSU does not treat two First Additional Language subjects as a Home Language plus First Additional Language pair', () => {
  const learner = profile([
    { subject: 'english-fal', mark: 85 },
    { subject: 'sepedi-fal', mark: 80 },
    { subject: 'maths', mark: 75 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 65 },
    { subject: 'geography', mark: 60 },
  ])
  const result = computeAps(university('wsu', 48), learner)
  assert.equal(result.complete, false)
  assert.match(result.notes.join(' '), /another language subject/)
})

