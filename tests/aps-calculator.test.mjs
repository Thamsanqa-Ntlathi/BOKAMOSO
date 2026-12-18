import assert from 'node:assert/strict'
import test from 'node:test'
import { UNIVERSITIES } from '../src/data/universities.ts'
import { computeAps, matricPassType } from '../src/lib/aps.ts'
import { evaluateCourse, matchesForUniversity } from '../src/lib/matching.ts'

const university = (id) => {
  const result = UNIVERSITIES.find((item) => item.id === id)
  assert.ok(result, `missing university fixture: ${id}`)
  return result
}

const learner = (entries) => ({
  subjects: entries.map(([subject, mark]) => ({ subject, mark })),
})

test('UNISA calculates exactly six recognised 20-credit subjects and excludes LO', () => {
  const result = computeAps(university('unisa'), learner([
    ['english-hl', 90],
    ['sepedi-hl', 80],
    ['maths', 70],
    ['physical-sciences', 60],
    ['life-sciences', 50],
    ['accounting', 40],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 32)
  assert.equal(result.counted.length, 6)
  assert.equal(result.excluded.some((item) => item.subject === 'life-orientation'), true)
})

test('UNISA withholds totals for fewer than six or more than six eligible results', () => {
  const five = learner([
    ['english-hl', 90], ['sepedi-hl', 80], ['maths', 70],
    ['physical-sciences', 60], ['life-sciences', 50],
  ])
  const seven = learner([
    ['english-hl', 90], ['sepedi-hl', 80], ['maths', 70],
    ['physical-sciences', 60], ['life-sciences', 50],
    ['accounting', 40], ['geography', 30],
  ])

  for (const profile of [five, seven]) {
    const result = computeAps(university('unisa'), profile)
    assert.equal(result.calculated, false)
    assert.equal(result.counted.length, 0)
    assert.equal(result.total, 0)
  }
})

test('UP general APS takes six recognised subjects without forcing English or Mathematics', () => {
  const result = computeAps(university('up'), learner([
    ['sepedi-hl', 90],
    ['geography', 85],
    ['history', 80],
    ['accounting', 70],
    ['life-sciences', 60],
    ['business-studies', 50],
    ['physical-sciences', 40],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 36)
  assert.equal(result.counted.length, 6)
  assert.equal(result.counted.some((item) => item.subject === 'physical-sciences'), false)
  assert.equal(result.excluded.some((item) => item.subject === 'life-orientation'), true)
})

test('UJ requires two distinct language families, Mathematics/Maths Literacy and three other subjects', () => {
  const result = computeAps(university('uj'), learner([
    ['english-hl', 90],
    ['afrikaans-fal', 70],
    ['maths', 75],
    ['physical-sciences', 80],
    ['life-sciences', 70],
    ['accounting', 50],
    ['geography', 10],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 6)
  assert.equal(result.total, 36)
  assert.equal(result.excluded.some((item) => item.subject === 'geography' && item.reason.includes('10% or lower')), true)
})

test('Wits includes LO and can force a course-required subject into its six other slots', () => {
  const profile = learner([
    ['life-orientation', 80],
    ['english-hl', 80],
    ['maths', 80],
    ['physical-sciences', 90],
    ['life-sciences', 85],
    ['accounting', 70],
    ['history', 60],
    ['geography', 30],
  ])
  const result = computeAps(university('wits'), profile, ['geography'])

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 7)
  assert.equal(result.counted.some((item) => item.subject === 'life-orientation'), true)
  assert.equal(result.counted.some((item) => item.subject === 'geography'), true)
  assert.equal(result.total, 42)
})

test('Wits withholds a score when Life Orientation or one of the other six subjects is missing', () => {
  const noLo = learner([
    ['english-hl', 80], ['maths', 80], ['physical-sciences', 90],
    ['life-sciences', 85], ['accounting', 70], ['history', 60],
  ])
  const fiveOther = learner([
    ['life-orientation', 80], ['english-hl', 80], ['maths', 80],
    ['physical-sciences', 90], ['life-sciences', 85], ['accounting', 70],
  ])

  assert.equal(computeAps(university('wits'), noLo).calculated, false)
  assert.equal(computeAps(university('wits'), fiveOther).calculated, false)
})

test('UWC calculates its seven fixed categories with the correct weighted columns', () => {
  const result = computeAps(university('uwc'), learner([
    ['english-hl', 80],
    ['afrikaans-fal', 70],
    ['maths', 60],
    ['life-orientation', 80],
    ['physical-sciences', 90],
    ['life-sciences', 80],
    ['accounting', 50],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 7)
  assert.equal(result.total, 50)
  assert.equal(result.counted.find((item) => item.subject === 'english-hl').points, 13)
  assert.equal(result.counted.find((item) => item.subject === 'maths').points, 9)
})

test('UCT requires English and six subjects, and turns a counted mark below 40% into zero', () => {
  const result = computeAps(university('uct'), learner([
    ['english-fal', 70],
    ['maths', 70],
    ['physical-sciences', 50],
    ['geography', 45],
    ['life-sciences', 40],
    ['accounting', 30],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 275)
  assert.equal(result.counted.find((item) => item.subject === 'accounting').points, 0)
  assert.equal(result.excluded.some((item) => item.subject === 'life-orientation'), true)
})

test('Stellenbosch NSC average uses six best subjects without forcing a language mark', () => {
  const result = computeAps(university('maties'), learner([
    ['maths', 90],
    ['physical-sciences', 80],
    ['life-sciences', 70],
    ['accounting', 60],
    ['geography', 50],
    ['history', 40],
    ['sepedi-hl', 30],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 65)
  assert.equal(result.counted.length, 6)
  assert.equal(result.counted.some((item) => item.subject === 'sepedi-hl'), false)
  assert.match(result.notes.join(' '), /not a universal selection score/)
})

test('UCT forces a programme-required subject into the counted six before filling remaining slots', () => {
  const result = computeAps(university('uct'), learner([
    ['english-hl', 80],
    ['maths', 90],
    ['physical-sciences', 35],
    ['life-sciences', 85],
    ['accounting', 80],
    ['geography', 75],
    ['history', 70],
    ['life-orientation', 100],
  ]), ['physical-sciences'])

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 6)
  assert.equal(result.counted.some((item) => item.subject === 'physical-sciences'), true)
  assert.equal(result.counted.find((item) => item.subject === 'physical-sciences').points, 0)
  assert.equal(result.counted.some((item) => item.subject === 'history'), false)
  assert.equal(result.total, 410)
})


test('NWU and UKZN remain uncalculated while their current official conversion rules are unresolved', () => {
  const completeMarks = learner([
    ['english-hl', 90], ['sepedi-hl', 80], ['maths', 70],
    ['physical-sciences', 60], ['life-sciences', 50], ['accounting', 40],
  ])
  for (const id of ['nwu', 'ukzn', 'cput', 'cut', 'spu', 'ump', 'smu', 'ru']) {
    const result = computeAps(university(id), completeMarks)
    assert.equal(result.calculated, false)
    assert.equal(result.total, 0)
    assert.match(result.notes[0], /not yet been verified/)
  }
})

test('generic eight-point template uses the best six recognised subjects and excludes LO', () => {
  const genericEightPoint = { ...university('up'), method: 'standard8', max: 48 }
  const result = computeAps(genericEightPoint, learner([
    ['english-hl', 90],
    ['sepedi-hl', 80],
    ['maths', 70],
    ['physical-sciences', 60],
    ['life-sciences', 50],
    ['accounting', 40],
    ['geography', 30],
    ['life-orientation', 100],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 33)
  assert.equal(result.counted.length, 6)
  assert.equal(result.excluded.some((item) => item.subject === 'life-orientation'), true)
})


test('UCT course matcher passes compulsory subjects into its APS basket', () => {
  const profile = learner([
    ['english-hl', 80],
    ['maths', 90],
    ['physical-sciences', 45],
    ['life-sciences', 85],
    ['accounting', 80],
    ['geography', 75],
    ['history', 70],
    ['life-orientation', 100],
  ])
  const match = matchesForUniversity(university('uct'), profile)
    .find((item) => item.course.id === 'uct-bsceng')

  assert.ok(match)
  assert.equal(match.aps.calculated, true)
  assert.equal(match.aps.counted.some((item) => item.subject === 'physical-sciences'), true)
  assert.equal(match.status, 'miss')
  assert.match(match.gaps.join(' '), /Physical Sciences: 45% vs 50% needed/)
})


test('a subject short by one 10-point band is close, not a larger or missing requirement', () => {
  const profileFor = (mathsMark) => learner([
    ['english-hl', 80],
    ['maths', mathsMark],
    ['physical-sciences', 80],
    ['life-sciences', 70],
    ['accounting', 60],
    ['geography', 50],
  ])
  const course = {
    id: 'test-subject-gap',
    uni: 'up',
    name: 'Test programme',
    faculty: 'Test faculty',
    minAps: 30,
    requirements: [{ anyOf: ['maths'], min: 60, label: 'Mathematics' }],
    careers: [],
  }
  const oneBand = evaluateCourse(course, university('up'), profileFor(50))
  const moreThanOneBand = evaluateCourse(course, university('up'), profileFor(45))
  const missing = evaluateCourse(course, university('up'), learner([
    ['english-hl', 80],
    ['physical-sciences', 80],
    ['life-sciences', 70],
    ['accounting', 60],
    ['geography', 50],
    ['history', 40],
  ]))

  assert.equal(oneBand.status, 'close')
  assert.equal(moreThanOneBand.status, 'miss')
  assert.equal(missing.status, 'miss')
})


test('UFS calculates six best academic subjects and a separate LO bonus point', () => {
  const result = computeAps(university('ufs'), learner([
    ['english-hl', 95],
    ['sepedi-hl', 80],
    ['maths', 70],
    ['physical-sciences', 60],
    ['life-sciences', 50],
    ['accounting', 40],
    ['geography', 30],
    ['life-orientation', 60],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 7)
  assert.equal(result.counted.find((item) => item.subject === 'english-hl').points, 8)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation').points, 1)
  assert.equal(result.excluded.some((item) => item.subject === 'geography'), true)
  assert.equal(result.total, 34)
})

test('UFS Life Orientation bonus is zero below 60%, but the AP score can still be calculated', () => {
  const result = computeAps(university('ufs'), learner([
    ['english-hl', 80],
    ['sepedi-hl', 70],
    ['maths', 60],
    ['physical-sciences', 50],
    ['life-sciences', 40],
    ['accounting', 30],
    ['life-orientation', 59],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation').points, 0)
  assert.equal(result.total, 27)
})

test('UFS withholds the score when fewer than six academic subjects or no LO mark is present', () => {
  const fiveSubjects = learner([
    ['english-hl', 80], ['sepedi-hl', 70], ['maths', 60],
    ['physical-sciences', 50], ['life-sciences', 40],
    ['life-orientation', 80],
  ])
  const noLifeOrientation = learner([
    ['english-hl', 80], ['sepedi-hl', 70], ['maths', 60],
    ['physical-sciences', 50], ['life-sciences', 40], ['accounting', 30],
  ])

  assert.equal(computeAps(university('ufs'), fiveSubjects).calculated, false)
  assert.equal(computeAps(university('ufs'), noLifeOrientation).calculated, false)
})

test('UFS maximum AP score is 49 when all six academic subjects earn 8 and LO earns its bonus', () => {
  const result = computeAps(university('ufs'), learner([
    ['english-hl', 90],
    ['sepedi-hl', 90],
    ['maths', 90],
    ['physical-sciences', 90],
    ['life-sciences', 90],
    ['accounting', 90],
    ['life-orientation', 60],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.total, 49)
})

test('duplicate and non-finite subject entries cannot inflate the UCT APS basket', () => {
  const result = computeAps(university('uct'), learner([
    ['english-hl', 70],
    ['maths', 60],
    ['physical-sciences', 50],
    ['geography', 40],
    ['life-sciences', 30],
    ['accounting', 20],
    ['english-hl', 100],
    ['sepedi-hl', Number.NaN],
  ]))

  assert.equal(result.calculated, true)
  assert.equal(result.counted.length, 6)
  assert.equal(new Set(result.counted.map((item) => item.subject)).size, 6)
  assert.equal(result.counted.find((item) => item.subject === 'english-hl').mark, 100)
  assert.equal(result.total, 250)
})


test('NSC access estimate uses the selected Home Language and LOLT instead of assuming English', () => {
  const profile = learner([
    ['sepedi-hl', 60],
    ['afrikaans-fal', 80],
    ['maths', 70],
    ['physical-sciences', 70],
    ['life-sciences', 60],
    ['geography', 50],
    ['life-orientation', 60],
  ])
  profile.homeLanguageSubject = 'sepedi-hl'
  profile.languageOfLearning = 'sepedi-hl'

  const result = matricPassType(profile)
  assert.equal(result.type, "Bachelor's Degree access")
  assert.equal(result.qualifies, true)
  assert.match(result.detail, /selected language of learning and teaching/)
})

test('NSC access estimate does not silently use English when the institution LOLT is unknown', () => {
  const profile = learner([
    ['sepedi-hl', 60],
    ['afrikaans-fal', 80],
    ['maths', 70],
    ['physical-sciences', 70],
    ['life-sciences', 60],
    ['geography', 50],
    ['life-orientation', 60],
  ])
  profile.homeLanguageSubject = 'sepedi-hl'

  const result = matricPassType(profile)
  assert.equal(result.type, 'National Senior Certificate')
  assert.equal(result.qualifies, true)
  assert.match(result.detail, /select the intended institution's language of learning/)
})
