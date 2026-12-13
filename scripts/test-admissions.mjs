import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})

try {
  const [{ computeAps, band8 }, { UNIVERSITY_MAP }, { evaluateCourse }] = await Promise.all([
    server.ssrLoadModule('/src/lib/aps.ts'),
    server.ssrLoadModule('/src/data/universities.ts'),
    server.ssrLoadModule('/src/lib/matching.ts'),
  ])

  const profile = (subjects) => ({
    name: 'Admission rules test',
    grade: '12',
    province: 'Limpopo',
    interests: [],
    subjects: subjects.map(([subject, mark]) => ({ subject, mark })),
  })

  assert.equal(band8(100), 8, 'WSU/UKZN top band should award 8 points')
  assert.equal(band8(30), 2, '30% should enter the 30–39 band')
  assert.equal(band8(0), 1, '0% should enter the 0–29 band')

  const wsuProfile = profile([
    ['english-hl', 80],
    ['sepedi-fal', 70],
    ['maths', 95],
    ['physical-sciences', 45],
    ['life-sciences', 75],
    ['accounting', 65],
    ['geography', 60],
    ['life-orientation', 99],
  ])
  const wsuAps = computeAps(UNIVERSITY_MAP.wsu, wsuProfile, [['physical-sciences']])
  assert.equal(wsuAps.total, 35, 'WSU should count English, the opposite-level language and four other subjects')
  assert.equal(wsuAps.max, 48, 'WSU six-subject maximum should be 48')
  assert.ok(wsuAps.counted.some((item) => item.subject === 'physical-sciences'), 'A course-required subject must be forced into WSU Category 2')
  assert.ok(!wsuAps.counted.some((item) => item.subject === 'life-orientation'), 'WSU general APS must exclude Life Orientation')

  const wsuLanguageProfile = profile([
    ['english-fal', 80],
    ['sepedi-hl', 90],
    ['setswana-fal', 95],
    ['tshivenda-hl', 75],
    ['maths', 95],
    ['physical-sciences', 45],
    ['life-sciences', 75],
    ['accounting', 65],
    ['geography', 60],
    ['life-orientation', 99],
  ])
  const wsuLanguageAps = computeAps(UNIVERSITY_MAP.wsu, wsuLanguageProfile, [['physical-sciences']])
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'sepedi-hl')?.category, 'category1',
    'WSU Category 1 must select the strongest Home Language')
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'setswana-fal')?.category, 'category1',
    'WSU Category 1 must select the strongest First Additional Language, not automatically English')
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'english-fal')?.category, 'category2',
    'English can be counted in Category 2 when another First Additional Language has the stronger mark')

  const wsuIctCourse = {
    id: 'test-wsu-ict-route',
    uni: 'wsu',
    name: 'Test WSU ICT diploma',
    faculty: 'Test',
    minAps: 22,
    minApsBySubject: { maths: 22, 'maths-lit': 24 },
    requirements: [
      { anyOf: ['english-hl', 'english-fal'], min: 50, label: 'English' },
      {
        anyOf: ['maths', 'maths-lit'],
        min: 40,
        label: 'Mathematics 40% or Mathematical Literacy 60%',
        minimumBySubject: { maths: 40, 'maths-lit': 60 },
      },
    ],
    careers: [],
    nscEndorsement: 'diploma',
  }
  const wsuMathsRoute = profile([
    ['english-hl', 75], ['sepedi-fal', 70], ['maths', 40],
    ['physical-sciences', 65], ['life-sciences', 60], ['accounting', 55],
  ])
  const wsuMathsMatch = evaluateCourse(wsuIctCourse, UNIVERSITY_MAP.wsu, wsuMathsRoute)
  assert.equal(wsuMathsMatch.requiredAps, 22, 'WSU ICT APS should be 22 when the Mathematics route is used')

  const wsuMathLitRoute = profile([
    ['english-hl', 75], ['sepedi-fal', 70], ['maths-lit', 60],
    ['physical-sciences', 65], ['life-sciences', 60], ['accounting', 55],
  ])
  const wsuMathLitMatch = evaluateCourse(wsuIctCourse, UNIVERSITY_MAP.wsu, wsuMathLitRoute)
  assert.equal(wsuMathLitMatch.requiredAps, 24, 'WSU ICT APS should be 24 when the Mathematical Literacy route is used')

  const univenProfile = profile([
    ['english-hl', 100],
    ['sepedi-fal', 90],
    ['maths', 80],
    ['physical-sciences', 70],
    ['life-sciences', 60],
    ['accounting', 50],
    ['geography', 35],
    ['life-orientation', 99],
  ])
  const univenAps = computeAps(UNIVERSITY_MAP.univen, univenProfile)
  assert.equal(univenAps.total, 45, 'UNIVEN should divide each included mark by 10 and ignore a selected mark below 40%')
  assert.equal(univenAps.max, 70, 'UNIVEN seven-subject maximum should be 70')
  assert.ok(univenAps.excluded.some((item) => item.subject === 'geography' && item.mark === 35), 'UNIVEN must explain why a selected sub-40 mark is not scored')

  const passingWsuProfile = profile([
    ['english-hl', 60],
    ['sepedi-fal', 55],
    ['maths', 70],
    ['physical-sciences', 60],
    ['life-sciences', 55],
    ['accounting', 50],
  ])
  const wsuCourse = {
    id: 'test-wsu-degree',
    uni: 'wsu',
    name: 'Test WSU degree',
    faculty: 'Test',
    minAps: 0,
    requirements: [],
    careers: [],
    nscEndorsement: 'bachelor',
  }
  assert.equal(evaluateCourse(wsuCourse, UNIVERSITY_MAP.wsu, passingWsuProfile).status, 'qualify',
    'A complete WSU profile meeting the four-subject bachelor endorsement should pass this test case')

  const passingUnivenCourse = {
    id: 'test-univen-degree',
    uni: 'univen',
    name: 'Test UNIVEN degree',
    faculty: 'Test',
    minAps: 0,
    requirements: [],
    careers: [],
    nscEndorsement: 'bachelor',
  }
  assert.equal(evaluateCourse(passingUnivenCourse, UNIVERSITY_MAP.univen, univenProfile).status, 'qualify',
    'A full UNIVEN profile with four 50% subjects should not be marked incomplete just because a seventh mark is below 40%')

  const failingUnivenProfile = profile([
    ['english-hl', 60],
    ['sepedi-fal', 49],
    ['maths', 50],
    ['physical-sciences', 49],
    ['life-sciences', 45],
    ['accounting', 40],
    ['geography', 40],
  ])
  const failingUnivenMatch = evaluateCourse(passingUnivenCourse, UNIVERSITY_MAP.univen, failingUnivenProfile)
  assert.equal(failingUnivenMatch.status, 'miss', 'UNIVEN bachelor matching must enforce four subjects at 50% or higher')
  assert.ok(failingUnivenMatch.gaps.some((gap) => gap.includes('four recognised 20-credit NSC subjects')),
    'The UNIVEN bachelor endorsement gap should be displayed')

  const invalidMarkProfile = profile([
    ['english-hl', 80],
    ['sepedi-fal', 70],
    ['maths', 120],
    ['physical-sciences', 75],
    ['life-sciences', 70],
    ['accounting', 65],
    ['geography', 60],
    ['economics', 55],
    ['life-orientation', 99],
  ])
  const mathsRequiredCourse = {
    id: 'test-invalid-mark',
    uni: 'wsu',
    name: 'Mathematics-required test course',
    faculty: 'Test',
    minAps: 0,
    requirements: [{ anyOf: ['maths'], min: 50, label: 'Mathematics' }],
    careers: [],
    nscEndorsement: 'bachelor',
  }
  assert.equal(evaluateCourse(mathsRequiredCourse, UNIVERSITY_MAP.wsu, invalidMarkProfile).status, 'miss',
    'An out-of-range mark must not satisfy a course prerequisite')

  console.log('Admission calculation checks passed: WSU bands and required-subject inclusion, UNIVEN seven-subject scoring, NSC endorsements, and invalid-mark rejection.')
} finally {
  await server.close()
}
