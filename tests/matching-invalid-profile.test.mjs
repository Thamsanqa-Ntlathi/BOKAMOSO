import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateCourse } from '../src/lib/matching.ts'

const uni = {
  id: 'up',
  name: 'University of Pretoria',
  short: 'UP',
  city: 'Pretoria',
  province: 'Gauteng',
  method: 'up',
  methodNote: 'Six best recognised subjects',
  scaleLabel: 'out of 42',
  max: 42,
  website: 'https://www.up.ac.za',
  vibe: 'academic',
  verificationStatus: 'verified',
  verificationYear: '2027',
  verificationSource: 'https://www.up.ac.za',
}

const course = {
  id: 'test-course',
  uni: 'up',
  name: 'Test programme',
  faculty: 'Test faculty',
  minAps: 1,
  requirements: [],
  careers: [],
  verificationStatus: 'verified',
  verificationYear: '2027',
  verificationSource: 'https://www.up.ac.za',
}

const forgedReadyAps = {
  uni,
  readiness: 'ready',
  total: 42,
  max: 42,
  counted: [],
  excluded: [],
  notes: [],
}

const baseProfile = {
  name: 'Learner',
  grade: '12',
  admissionYear: '2027',
  province: 'Gauteng',
  interests: [],
  subjects: [
    { subject: 'english-hl', mark: 80 },
    { subject: 'maths', mark: 80 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'life-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'accounting', mark: 80 },
  ],
}

test('course matching rejects duplicate subjects even when passed a cached ready APS result', () => {
  const profile = {
    ...baseProfile,
    subjects: [...baseProfile.subjects, { subject: 'maths', mark: 99 }],
  }
  const result = evaluateCourse(course, uni, profile, forgedReadyAps)
  assert.equal(result.status, 'invalid')
  assert.match(result.gaps.join(' '), /appears more than once/)
})

test('course matching rejects out-of-range marks even when passed a cached ready APS result', () => {
  const profile = {
    ...baseProfile,
    subjects: baseProfile.subjects.map((row) =>
      row.subject === 'maths' ? { ...row, mark: 101 } : row,
    ),
  }
  const result = evaluateCourse(course, uni, profile, forgedReadyAps)
  assert.equal(result.status, 'invalid')
  assert.match(result.gaps.join(' '), /number from 0 to 100/)
})

test('course matching rejects unknown subject keys even when passed a cached ready APS result', () => {
  const profile = {
    ...baseProfile,
    subjects: baseProfile.subjects.map((row) =>
      row.subject === 'maths' ? { ...row, subject: 'made-up-subject' } : row,
    ),
  }
  const result = evaluateCourse(course, uni, profile, forgedReadyAps)
  assert.equal(result.status, 'invalid')
  assert.match(result.gaps.join(' '), /not recognized/)
})

test('course matching recalculates APS when a cached result is stale for changed marks', () => {
  const changedProfile = {
    ...baseProfile,
    subjects: baseProfile.subjects.map((row) => ({ ...row, mark: 40 })),
  }
  const result = evaluateCourse({ ...course, minAps: 42 }, uni, changedProfile, forgedReadyAps)
  assert.notEqual(result.aps.total, forgedReadyAps.total)
  assert.equal(result.status, 'miss')
})

test('course matching does not reuse an APS result calculated for a different institution', () => {
  const otherUni = { ...uni, id: 'pending-institution', short: 'Other', method: 'pending' }
  const result = evaluateCourse(course, otherUni, baseProfile, forgedReadyAps)
  assert.equal(result.status, 'review-required')
  assert.match(result.gaps.join(' '), /not associated with the selected institution/)
})

test('course matching refuses a course record attached to a different university', () => {
  const otherUni = { ...uni, id: 'another-university', short: 'Other' }
  const result = evaluateCourse(course, otherUni, baseProfile, forgedReadyAps)
  assert.equal(result.status, 'review-required')
  assert.match(result.gaps.join(' '), /not associated with the selected institution/)
})


test('course matching never presents a qualifying or failing outcome for a two-mark profile', () => {
  const partialProfile = {
    ...baseProfile,
    subjects: baseProfile.subjects.slice(0, 2),
  }
  const result = evaluateCourse(course, uni, partialProfile, forgedReadyAps)
  assert.equal(result.status, 'incomplete')
  assert.equal(result.aps.total, 0)
  assert.match(result.gaps.join(' '), /Enter at least 6 marked subjects/)
})
