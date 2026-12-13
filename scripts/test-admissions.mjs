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
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'english-fal')?.category, 'category1',
    'WSU Category 1 must include English when it is First Additional Language')
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'sepedi-hl')?.category, 'category1',
    'WSU Category 1 must pair English FAL with another Home Language')
  assert.equal(wsuLanguageAps.counted.find((item) => item.subject === 'setswana-fal')?.category, 'category2',
    'A second First Additional Language belongs in Category 2, not in place of English')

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

  const wsuFoundationCourse = {
    id: 'test-wsu-foundation-phase',
    uni: 'wsu',
    name: 'Test WSU Foundation Phase BEd',
    faculty: 'Education',
    minAps: 24,
    nscEndorsement: 'bachelor',
    apsBonusSubjects: ['life-orientation'],
    requirements: [
      { anyOf: ['english-fal'], min: 50, label: 'English First Additional Language' },
      { anyOf: ['isixhosa-hl'], min: 50, label: 'isiXhosa Home Language' },
      {
        anyOf: ['maths', 'maths-lit'],
        min: 30,
        label: 'Mathematics 30% or Mathematical Literacy 50%',
        minimumBySubject: { maths: 30, 'maths-lit': 50 },
      },
      {
        anyOf: ['accounting', 'geography', 'life-sciences', 'business-studies', 'physical-sciences'],
        min: 0,
        minSubjects: 2,
        minTotalPoints: 8,
        label: 'Other two subjects totalling at least 8 WSU APS points',
      },
      { anyOf: ['life-orientation'], min: 60, label: 'Life Orientation Category 3' },
    ],
    careers: [],
  }
  const foundationProfile = profile([
    ['english-fal', 65],
    ['isixhosa-hl', 62],
    ['maths', 35],
    ['accounting', 60],
    ['geography', 60],
    ['life-sciences', 55],
    ['physical-sciences', 55],
    ['life-orientation', 70],
  ])
  const foundationMatch = evaluateCourse(wsuFoundationCourse, UNIVERSITY_MAP.wsu, foundationProfile)
  assert.equal(foundationMatch.status, 'qualify', 'WSU Foundation Phase should qualify when its subject, APS and Category 3 rules are met')
  assert.equal(foundationMatch.aps.max, 56, 'WSU Category 3 should extend the course-specific maximum by 8 points')
  assert.equal(foundationMatch.aps.counted.find((item) => item.subject === 'life-orientation')?.category, 'category3',
    'Life Orientation must be counted separately as WSU Category 3 for this programme')
  assert.equal(foundationMatch.aps.counted.find((item) => item.subject === 'life-orientation')?.points, 6,
    'Life Orientation at 70% should contribute 6 APS points under the WSU conversion table')
  const foundationCategoryTwo = foundationMatch.aps.counted.filter((item) => item.category === 'category2').map((item) => item.subject)
  assert.equal(foundationCategoryTwo.length, 4, 'WSU Foundation Phase must still fill all four Category 2 slots')
  assert.ok(foundationCategoryTwo.includes('maths'), 'The programme-required Mathematics subject must be included in Category 2')
  assert.ok(foundationCategoryTwo.includes('accounting') && foundationCategoryTwo.includes('geography'),
    'The two additional subjects used for the combined APS minimum must be separate Category 2 subjects')
  assert.ok(!foundationCategoryTwo.includes('english-fal') && !foundationCategoryTwo.includes('isixhosa-hl'),
    'Category 1 language subjects must not be double-counted as the two additional subjects')


  const lowAdditionalSubjects = profile([
    ['english-fal', 65],
    ['isixhosa-hl', 62],
    ['maths', 35],
    ['accounting', 40],
    ['geography', 40],
    ['physical-sciences', 40],
    ['life-orientation', 70],
  ])
  const foundationGroupFailure = evaluateCourse(
    { ...wsuFoundationCourse, nscEndorsement: undefined },
    UNIVERSITY_MAP.wsu,
    lowAdditionalSubjects,
  )
  assert.equal(foundationGroupFailure.status, 'miss', 'Two additional subjects with only 6 combined WSU points must not qualify')
  assert.ok(foundationGroupFailure.gaps.some((gap) => gap.includes('6 WSU APS points') && gap.includes('8 are required')),
    'Bokamoso should explain when the WSU two-subject combined APS points requirement is missed')

  const englishOnlyLanguageCategories = profile([
    ['english-hl', 70],
    ['english-fal', 65],
    ['maths', 60],
    ['physical-sciences', 60],
    ['life-sciences', 60],
    ['accounting', 60],
    ['geography', 60],
    ['life-orientation', 70],
  ])
  const missingWsuSecondLanguage = evaluateCourse(wsuCourse, UNIVERSITY_MAP.wsu, englishOnlyLanguageCategories)
  assert.equal(missingWsuSecondLanguage.status, 'miss', 'Two English levels must not substitute for English plus a different language')
  assert.ok(missingWsuSecondLanguage.gaps.some((gap) => gap.includes('one other language subject')),
    'WSU should explain that a second, different language is required')

  const duplicateSubjectProfile = profile([
    ['english-hl', 70],
    ['sepedi-fal', 65],
    ['maths', 70],
    ['business-studies', 60],
    ['life-sciences', 60],
    ['geography', 60],
  ])
  const noDoubleCountCourse = {
    id: 'test-no-double-count',
    uni: 'wsu',
    name: 'Subject distinctness test',
    faculty: 'Test',
    minAps: 0,
    requirements: [
      { anyOf: ['maths'], min: 50, label: 'First Mathematics requirement' },
      { anyOf: ['maths', 'physical-sciences'], min: 50, distinctFromPrevious: true, label: 'A separate Mathematics or Physical Sciences subject' },
    ],
    careers: [],
  }
  const noDoubleCountMatch = evaluateCourse(noDoubleCountCourse, UNIVERSITY_MAP.wsu, duplicateSubjectProfile)
  assert.equal(noDoubleCountMatch.status, 'miss', 'A single Mathematics mark must not satisfy two separate subject requirements')
  assert.ok(noDoubleCountMatch.gaps.some((gap) => gap.includes('A separate Mathematics or Physical Sciences subject: subject not entered')),
    'The second requirement should ask for a different subject instead of reusing Mathematics')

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
