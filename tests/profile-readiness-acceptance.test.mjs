import test from 'node:test'
import assert from 'node:assert/strict'
import { getApsReadiness, validateProfile } from '../src/lib/profileValidation.ts'
import { computeAps } from '../src/lib/aps.ts'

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

test('empty, one-mark and two-mark profiles remain incomplete for a six-subject APS method', () => {
  for (const count of [0, 1, 2]) {
    const profile = {
      ...baseProfile,
      subjects: baseProfile.subjects.map((row, index) => ({
        ...row,
        mark: index < count ? row.mark : '',
      })),
    }
    assert.equal(getApsReadiness(uni, profile).status, 'incomplete', `${count} entered marks`)
  }
})

test('a complete valid six-subject profile is ready only for a verified intake-year method', () => {
  assert.equal(getApsReadiness(uni, baseProfile).status, 'ready')
  assert.equal(
    getApsReadiness(uni, { ...baseProfile, admissionYear: '2028' }).status,
    'review-required',
  )
})

test('zero and one hundred are valid inclusive mark boundaries', () => {
  for (const mark of [0, 100]) {
    const profile = {
      ...baseProfile,
      subjects: baseProfile.subjects.map((row, index) => index === 0 ? { ...row, mark } : row),
    }
    assert.equal(validateProfile(profile).valid, true)
    assert.equal(getApsReadiness(uni, profile).status, 'ready')
  }
})

test('negative, over-one-hundred and non-finite marks are invalid', () => {
  for (const mark of [-1, 101, Number.NaN, Number.POSITIVE_INFINITY]) {
    const profile = {
      ...baseProfile,
      subjects: baseProfile.subjects.map((row, index) => index === 0 ? { ...row, mark } : row),
    }
    assert.equal(validateProfile(profile).valid, false, String(mark))
    assert.equal(getApsReadiness(uni, profile).status, 'invalid', String(mark))
  }
})


test('unsupported institution APS methods fail closed without returning a score', () => {
  const unsupportedUni = { ...uni, method: 'unexpected-method' }
  assert.equal(getApsReadiness(unsupportedUni, baseProfile).status, 'unverified')
  const result = computeAps(unsupportedUni, baseProfile)
  assert.equal(result.readiness, 'unverified')
  assert.equal(result.total, 0)
  assert.deepEqual(result.counted, [])
})
