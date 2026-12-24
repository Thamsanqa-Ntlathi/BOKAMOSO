import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const scratch = mkdtempSync(join(tmpdir(), 'bokamoso-aps-regression-'))

try {
  mkdirSync(join(scratch, 'lib'), { recursive: true })
  mkdirSync(join(scratch, 'data'), { recursive: true })

  const transpile = (source) => ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText

  const subjectsSource = readFileSync(new URL('../src/data/subjects.ts', import.meta.url), 'utf8')
  const universitiesSource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
  const apsSource = readFileSync(new URL('../src/lib/aps.ts', import.meta.url), 'utf8')
  writeFileSync(join(scratch, 'data/subjects.mjs'), transpile(subjectsSource))
  const universitiesModule = transpile(universitiesSource)
  if (universitiesModule.includes("@/")) {
    throw new Error('University directory test loader found an unresolved path alias.')
  }
  writeFileSync(join(scratch, 'data/universities.mjs'), universitiesModule)

  const apsModule = transpile(apsSource).replace(
    "from '@/data/subjects'",
    "from '../data/subjects.mjs'",
  )
  if (apsModule.includes("@/")) {
    throw new Error('APS test loader found an unresolved path alias.')
  }
  writeFileSync(join(scratch, 'lib/aps.mjs'), apsModule)

  // Compile the matching engine against small dependency stubs so its status
  // rules can be exercised without adding another runtime/test dependency.
  writeFileSync(join(scratch, 'data/courses.mjs'), 'export const coursesFor = () => []')
  writeFileSync(join(scratch, 'data/subject-labels.mjs'), 'export const subjectLabel = (key) => key')
  writeFileSync(join(scratch, 'lib/aps-stub.mjs'), 'export const computeAps = () => { throw new Error("Unexpected computeAps call in explicit-result test") }')
  const matchingSource = readFileSync(new URL('../src/lib/matching.ts', import.meta.url), 'utf8')
  const matchingModule = transpile(matchingSource)
    .replace("from '@/data/courses'", "from '../data/courses.mjs'")
    .replace("from '@/data/subjects'", "from '../data/subject-labels.mjs'")
    .replace("from './aps'", "from './aps-stub.mjs'")
  if (matchingModule.includes("@/")) {
    throw new Error('Matching test loader found an unresolved path alias.')
  }
  writeFileSync(join(scratch, 'lib/matching.mjs'), matchingModule)

  const { band7, band8, computeAps } = await import(
    pathToFileURL(join(scratch, 'lib/aps.mjs')).href
  )
  const { SUBJECTS } = await import(
    pathToFileURL(join(scratch, 'data/subjects.mjs')).href
  )
  const { UNIVERSITIES } = await import(
    pathToFileURL(join(scratch, 'data/universities.mjs')).href
  )
  const implementedMethods = new Set([
    'uct', 'wits', 'uwc', 'uj', 'nwu', 'ukzn', 'unisa',
    'dut', 'tut', 'wsu', 'univen', 'standard7', 'standard8', 'maties',
  ])
  const switchMethods = new Set([...apsSource.matchAll(/case '([^']+)'/g)].map((match) => match[1]))
  assert.equal(UNIVERSITIES.length, 26, 'The national university directory must contain 26 public universities')
  assert.equal(new Set(UNIVERSITIES.map((uni) => uni.id)).size, 26, 'University IDs must be unique')
  const enabledUniversities = UNIVERSITIES.filter((uni) => uni.method !== 'pending')
  assert.equal(enabledUniversities.length, 12, 'Exactly twelve university APS methods are enabled on this review branch')
  for (const uni of UNIVERSITIES) {
    if (uni.method === 'pending') {
      assert.equal(uni.max, 0, `${uni.short} must not publish a maximum while its method is pending`)
    } else {
      assert.ok(uni.max > 0, `${uni.short} must publish a positive APS maximum`)
      assert.ok(implementedMethods.has(uni.method), `${uni.short} uses an unregistered APS method: ${uni.method}`)
      assert.ok(switchMethods.has(uni.method), `${uni.short} selects a method with no computeAps case: ${uni.method}`)
    }
  }
  for (const key of ['ap-mathematics', 'ap-english', 'ap-physics']) {
    assert.ok(SUBJECTS.some((subject) => subject.key === key), `${key} must be selectable in the learner profile`)
  }
  for (const key of ['dance-studies', 'design', 'hospitality-studies', 'agricultural-management-practices', 'agricultural-technology']) {
    assert.ok(SUBJECTS.some((subject) => subject.key === key), `${key} must be selectable as a recognised NSC elective`)
  }
  const { evaluateCourse } = await import(
    pathToFileURL(join(scratch, 'lib/matching.mjs')).href
  )

  // UJ 2027: six highest eligible school subjects; exclude Life Orientation and AP.
  const uj = { id: 'uj', short: 'UJ', method: 'uj', max: 42 }
  const ujProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 85 },
      { subject: 'sepedi-hl', mark: 75 },
      { subject: 'maths', mark: 60 },
      { subject: 'physical-sciences', mark: 59 },
      { subject: 'geography', mark: 41 },
      { subject: 'accounting', mark: 30 },
      { subject: 'business-studies', mark: 90 },
      { subject: 'life-sciences', mark: 50 },
      { subject: 'life-orientation', mark: 100 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const ujResult = computeAps(uj, ujProfile)
  assert.equal(ujResult.complete, true, 'UJ should complete with six eligible school subjects')
  assert.equal(ujResult.counted.length, 6, 'UJ must count exactly six subjects')
  assert.equal(ujResult.total, 33, 'UJ should total the six highest 1–7 subject bands')
  assert.ok(!ujResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(!ujResult.counted.some((mark) => mark.subject.startsWith('ap-')))
  assert.ok(ujResult.excluded.some((mark) => mark.subject === 'ap-mathematics' && mark.reason.includes('Further Studies')), 'Non-Wits methods must explain why Further Studies is excluded')

  const ujIncomplete = computeAps(uj, {
    ...ujProfile,
    subjects: ujProfile.subjects.filter((mark) =>
      !['life-orientation', 'ap-mathematics'].includes(mark.subject),
    ).slice(0, 5),
  })
  assert.equal(ujIncomplete.complete, false, 'UJ must not report a complete APS with only five eligible subjects')

  // UCT: six subjects including English and course-required subjects; LO/AP excluded.
  const uct = { id: 'uct', short: 'UCT', method: 'uct', max: 600 }
  const uctProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 70 },
      { subject: 'maths', mark: 55 },
      { subject: 'physical-sciences', mark: 50 },
      { subject: 'life-sciences', mark: 90 },
      { subject: 'accounting', mark: 88 },
      { subject: 'business-studies', mark: 95 },
      { subject: 'geography', mark: 80 },
      { subject: 'life-orientation', mark: 100 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const uctResult = computeAps(uct, uctProfile, [['maths'], ['physical-sciences']])
  assert.equal(uctResult.complete, true, 'UCT should complete when English and all required subjects are entered')
  assert.equal(uctResult.counted.length, 6, 'UCT must count exactly six subjects')
  assert.equal(uctResult.total, 448, 'UCT should sum the six selected percentages')
  assert.ok(uctResult.counted.some((mark) => mark.subject === 'maths'))
  assert.ok(uctResult.counted.some((mark) => mark.subject === 'physical-sciences'))
  assert.ok(!uctResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(!uctResult.counted.some((mark) => mark.subject.startsWith('ap-')))

  // Wits: points-based best-seven selection, LO included, and Further Studies included.
  const wits = { id: 'wits', short: 'Wits', method: 'wits', max: 56 }
  const witsProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 85 },
      { subject: 'life-orientation', mark: 90 },
      { subject: 'maths', mark: 60 },
      { subject: 'maths-lit', mark: 90 },
      { subject: 'ap-mathematics', mark: 99 },
      { subject: 'physical-sciences', mark: 85 },
      { subject: 'accounting', mark: 80 },
      { subject: 'geography', mark: 75 },
      { subject: 'life-sciences', mark: 70 },
      { subject: 'business-studies', mark: 50 },
    ],
  }
  const witsResult = computeAps(wits, witsProfile)
  assert.equal(witsResult.complete, true, 'Wits must complete with seven subjects including English and LO')
  assert.equal(witsResult.counted.length, 7, 'Wits must count exactly seven subjects')
  assert.equal(witsResult.total, 50, 'Wits must select the best seven by Wits points, not raw percentages')
  assert.ok(witsResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(witsResult.counted.some((mark) => mark.subject === 'ap-mathematics'), 'Wits includes Further Studies subjects')
  assert.ok(witsResult.counted.some((mark) => mark.subject === 'maths'), 'A lower raw Mathematics mark can still contribute more weighted points')
  assert.ok(!witsResult.counted.some((mark) => mark.subject === 'business-studies'))

  // UWC: fixed slots and separate Mathematics / Mathematical Literacy point columns.
  const uwc = { id: 'uwc', short: 'UWC', method: 'uwc', max: 65 }
  const uwcProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 80 },
      { subject: 'afrikaans-hl', mark: 75 },
      { subject: 'maths', mark: 70 },
      { subject: 'maths-lit', mark: 40 },
      { subject: 'life-orientation', mark: 90 },
      { subject: 'accounting', mark: 90 },
      { subject: 'business-studies', mark: 80 },
      { subject: 'geography', mark: 70 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const uwcResult = computeAps(uwc, uwcProfile)
  assert.equal(uwcResult.complete, true, 'UWC must fill the fixed seven subject slots')
  assert.equal(uwcResult.counted.length, 7, 'UWC must count exactly seven fixed/other subjects')
  assert.equal(uwcResult.total, 54, 'UWC must use English/Maths, LO and Other Subjects point columns')
  assert.ok(uwcResult.counted.some((mark) => mark.subject === 'maths' && mark.points === 11))
  assert.ok(!uwcResult.counted.some((mark) => mark.subject === 'ap-mathematics'))
  assert.ok(!uwcResult.counted.some((mark) => mark.subject === 'maths-lit'), 'The lower-scoring Maths Literacy option should not displace the fixed Maths slot or best three other subjects')

  // UP and UNISA: six recognised 20-credit school subjects; exclude LO and AP.
  for (const uni of [
    { id: 'up', short: 'UP', method: 'standard7', max: 42 },
    { id: 'unisa', short: 'UNISA', method: 'unisa', max: 42 },
  ]) {
    const profile = {
      grade: '12',
      languageOfLearning: '',
      subjects: [
        { subject: 'english-hl', mark: 80 },
        { subject: 'maths', mark: 75 },
        { subject: 'physical-sciences', mark: 70 },
        { subject: 'life-sciences', mark: 65 },
        { subject: 'accounting', mark: 60 },
        { subject: 'geography', mark: 55 },
        { subject: 'business-studies', mark: 50 },
        { subject: 'life-orientation', mark: 100 },
        { subject: 'ap-mathematics', mark: 100 },
      ],
    }
    const result = computeAps(uni, profile)
    assert.equal(result.complete, true, `${uni.short} must complete with six eligible school subjects`)
    assert.equal(result.counted.length, 6, `${uni.short} must count exactly six subjects`)
    assert.equal(result.total, 33, `${uni.short} must use the NSC 1–7 bands on the six best subjects`)
    assert.ok(!result.counted.some((mark) => mark.subject === 'life-orientation'))
    assert.ok(!result.counted.some((mark) => mark.subject.startsWith('ap-')))
  }

  // NWU policy: school language of education + a different official language + Maths/Maths Lit + best three.
  const nwu = { id: 'nwu', short: 'NWU', method: 'nwu', max: 48 }
  const nwuProfile = {
    grade: '12',
    languageOfLearning: 'sepedi',
    subjects: [
      { subject: 'sepedi-fal', mark: 55 },
      { subject: 'sesotho-hl', mark: 99 },
      { subject: 'english-fal', mark: 68 },
      { subject: 'maths-lit', mark: 88 },
      { subject: 'physical-sciences', mark: 90 },
      { subject: 'business-studies', mark: 98 },
      { subject: 'life-sciences', mark: 80 },
      { subject: 'geography', mark: 60 },
      { subject: 'life-orientation', mark: 100 },
    ],
  }
  const nwuResult = computeAps(nwu, nwuProfile)
  assert.equal(nwuResult.complete, true, 'NWU should complete when LoLT, second language and Maths Lit are present')
  assert.equal(nwuResult.counted.length, 6, 'NWU must count exactly six compulsory/best subjects')
  assert.equal(nwuResult.total, 39, 'NWU should use the eight-level band and total 39 in this fixture')
  assert.ok(nwuResult.counted.some((mark) => mark.subject === 'sepedi-fal'))
  assert.ok(nwuResult.counted.some((mark) => mark.subject === 'english-fal'))
  assert.ok(nwuResult.counted.some((mark) => mark.subject === 'maths-lit'))
  assert.ok(!nwuResult.counted.some((mark) => mark.subject === 'sesotho-hl'), 'NWU must not count two languages from the Sepedi/Sesotho/Setswana group')
  assert.ok(!nwuResult.counted.some((mark) => mark.subject === 'life-orientation'))

  const nwuMissingLoLT = computeAps(nwu, { ...nwuProfile, languageOfLearning: '' })
  assert.equal(nwuMissingLoLT.complete, false, 'NWU must require a selected LoLT')
  assert.ok(nwuMissingLoLT.notes.some((note) => note.includes('language of learning and teaching')))

  const nwuLowLoLT = computeAps(nwu, {
    ...nwuProfile,
    subjects: nwuProfile.subjects.map((mark) =>
      mark.subject === 'sepedi-fal' ? { ...mark, mark: 49 } : mark,
    ),
  })
  assert.equal(nwuLowLoLT.complete, true, 'A low LoLT mark can still produce a calculable APS')
  assert.ok(
    nwuLowLoLT.eligibilityIssues.some((issue) => issue.includes('at least 50%')),
    'NWU must flag the Level 4 minimum in the language of education separately from APS completeness',
  )

  const nwuFewerThanFourLevelFour = computeAps(nwu, {
    ...nwuProfile,
    subjects: [
      { subject: 'sepedi-fal', mark: 55 },
      { subject: 'english-fal', mark: 40 },
      { subject: 'maths-lit', mark: 55 },
      { subject: 'physical-sciences', mark: 49 },
      { subject: 'business-studies', mark: 49 },
      { subject: 'life-sciences', mark: 49 },
      { subject: 'geography', mark: 48 },
    ],
  })
  assert.equal(nwuFewerThanFourLevelFour.complete, true, 'NWU can calculate a complete APS even when the separate NSC gate is missed')
  assert.ok(
    nwuFewerThanFourLevelFour.eligibilityIssues.some((issue) => issue.includes('four NSC 20-credit subjects')),
    'NWU must enforce the four-subject Level 4 general admission minimum',
  )

  const nwuGroupedLanguageDoesNotCountTwice = computeAps(nwu, {
    ...nwuProfile,
    subjects: [
      { subject: 'sepedi-fal', mark: 55 },
      { subject: 'english-fal', mark: 40 },
      { subject: 'maths-lit', mark: 55 },
      { subject: 'sesotho-hl', mark: 55 },
      { subject: 'physical-sciences', mark: 50 },
      { subject: 'business-studies', mark: 49 },
      { subject: 'life-sciences', mark: 49 },
      { subject: 'geography', mark: 49 },
    ],
  })
  assert.ok(
    nwuGroupedLanguageDoesNotCountTwice.eligibilityIssues.some((issue) => issue.includes('four NSC 20-credit subjects')),
    'NWU must not use a second language from the same restricted group to satisfy the four-subject minimum',
  )

  // UKZN code is present only as a held-pending estimate: the live calculator
  // is marked testing and the 2027 prospectus has a contradictory top band.
  const ukzn = { id: 'ukzn', short: 'UKZN', method: 'ukzn', max: 48 }
  const ukznProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 89 },
      { subject: 'sepedi-fal', mark: 65 },
      { subject: 'maths', mark: 90 },
      { subject: 'physical-sciences', mark: 88 },
      { subject: 'life-sciences', mark: 82 },
      { subject: 'geography', mark: 71 },
      { subject: 'accounting', mark: 99 },
      { subject: 'life-orientation', mark: 100 },
    ],
  }
  const ukznResult = computeAps(ukzn, ukznProfile)
  assert.equal(ukznResult.complete, true, 'UKZN provisional calculator structure should fill six core/best slots')
  assert.equal(ukznResult.counted.length, 6, 'UKZN provisional calculator should count six subjects')
  assert.equal(ukznResult.total, 42, 'UKZN estimate should use eight points for 90%+ and best three other subjects')
  assert.ok(!ukznResult.counted.some((mark) => mark.subject === 'life-orientation'))

  const ukznHeldPending = computeAps({ ...ukzn, method: 'pending', max: 0 }, ukznProfile)
  assert.equal(ukznHeldPending.complete, false, 'UKZN must stay incomplete while its live institution method is pending')
  assert.equal(ukznHeldPending.total, 0, 'BOKAMOSO must not publish the dormant UKZN estimate while its method is pending')
  assert.ok(ukznHeldPending.notes.some((note) => note.includes('will not guess an APS')))

  // UL 2027: six recognised 20-credit subjects, 1–7 NSC points, Life Orientation excluded.
  const ul = { id: 'ul', short: 'UL', method: 'standard7', max: 42 }
  const ulProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 80 },
      { subject: 'maths', mark: 70 },
      { subject: 'physical-sciences', mark: 60 },
      { subject: 'life-sciences', mark: 50 },
      { subject: 'accounting', mark: 40 },
      { subject: 'geography', mark: 30 },
      { subject: 'life-orientation', mark: 100 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const ulResult = computeAps(ul, ulProfile)
  assert.equal(ulResult.complete, true, 'UL must complete with six eligible 20-credit subjects')
  assert.equal(ulResult.counted.length, 6, 'UL must count six subjects')
  assert.equal(ulResult.total, 27, 'UL must use the six-subject NSC 1–7 scale')
  assert.ok(!ulResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(!ulResult.counted.some((mark) => mark.subject.startsWith('ap-')))
  const ulIncomplete = computeAps(ul, {
    ...ulProfile,
    subjects: ulProfile.subjects.filter((mark) => mark.subject !== 'accounting'),
  })
  assert.equal(ulIncomplete.complete, false, 'UL must not call a five-subject result complete')

  // UNIVEN 2027: mark/10 scoring, a maximum of seven counted subjects, LO excluded and sub-40 marks omitted.
  const univen = { id: 'univen', short: 'UNIVEN', method: 'univen', max: 70 }
  const univenProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 95 },
      { subject: 'maths', mark: 90 },
      { subject: 'physical-sciences', mark: 80 },
      { subject: 'life-sciences', mark: 70 },
      { subject: 'accounting', mark: 60 },
      { subject: 'geography', mark: 50 },
      { subject: 'history', mark: 39 },
      { subject: 'business-studies', mark: 100 },
      { subject: 'life-orientation', mark: 100 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const univenResult = computeAps(univen, univenProfile)
  assert.equal(univenResult.complete, true, 'UNIVEN must accept the usual six academic marks plus LO')
  assert.equal(univenResult.counted.length, 7, 'UNIVEN must use no more than seven eligible scoring subjects when available')
  assert.equal(univenResult.total, 54.5, 'UNIVEN must preserve one-decimal percentage/10 scores')
  assert.ok(!univenResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(!univenResult.counted.some((mark) => mark.subject.startsWith('ap-')))
  assert.ok(
    univenResult.excluded.some((mark) => mark.subject === 'history' && mark.reason.includes('below 40%')),
    'UNIVEN must explain why a sub-40% subject does not score',
  )
  const univenUsualPackage = computeAps(univen, {
    ...univenProfile,
    subjects: [
      { subject: 'english-hl', mark: 95 },
      { subject: 'maths', mark: 90 },
      { subject: 'physical-sciences', mark: 80 },
      { subject: 'life-sciences', mark: 70 },
      { subject: 'accounting', mark: 60 },
      { subject: 'geography', mark: 50 },
      { subject: 'life-orientation', mark: 100 },
    ],
  })
  assert.equal(univenUsualPackage.complete, true, 'A normal seven-subject NSC result includes six non-LO subjects')
  assert.equal(univenUsualPackage.counted.length, 6)
  assert.equal(univenUsualPackage.total, 44.5)
  const univenIncomplete = computeAps(univen, {
    ...univenProfile,
    subjects: univenProfile.subjects.filter((mark) => !['geography', 'history', 'business-studies'].includes(mark.subject)),
  })
  assert.equal(univenIncomplete.complete, false, 'UNIVEN must not report a complete result with fewer than six non-LO NSC subjects')

  const univenBoundary = computeAps(univen, {
    ...univenProfile,
    subjects: [
      { subject: 'english-hl', mark: 100 },
      { subject: 'maths', mark: 90 },
      { subject: 'physical-sciences', mark: 80 },
      { subject: 'life-sciences', mark: 70 },
      { subject: 'accounting', mark: 60 },
      { subject: 'geography', mark: 50 },
      { subject: 'history', mark: 40 },
      { subject: 'life-orientation', mark: 100 },
    ],
  })
  assert.equal(univenBoundary.total, 49, 'UNIVEN 40% should contribute exactly 4.0 points')
  assert.ok(univenBoundary.counted.some((mark) => mark.subject === 'history' && mark.points === 4))

  // DUT 2027: six highest NSC subjects; Life Orientation excluded.
  const dut = { id: 'dut', short: 'DUT', method: 'dut', max: 42 }
  const dutProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 80 },
      { subject: 'maths', mark: 70 },
      { subject: 'physical-sciences', mark: 60 },
      { subject: 'life-sciences', mark: 50 },
      { subject: 'accounting', mark: 40 },
      { subject: 'geography', mark: 30 },
      { subject: 'life-orientation', mark: 100 },
      { subject: 'ap-mathematics', mark: 100 },
    ],
  }
  const dutResult = computeAps(dut, dutProfile)
  assert.equal(dutResult.complete, true, 'DUT must complete with six eligible NSC subjects')
  assert.equal(dutResult.counted.length, 6)
  assert.equal(dutResult.total, 27, 'DUT must use the standard NSC 1–7 achievement bands')
  assert.ok(!dutResult.counted.some((mark) => mark.subject === 'life-orientation'))
  assert.ok(!dutResult.counted.some((mark) => mark.subject.startsWith('ap-')))

  // TUT 2027: Level 1 (0–29%) and Life Orientation do not score.
  const tut = { id: 'tut', short: 'TUT', method: 'tut', max: 42 }
  const tutProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 80 },
      { subject: 'maths', mark: 70 },
      { subject: 'physical-sciences', mark: 60 },
      { subject: 'accounting', mark: 50 },
      { subject: 'life-sciences', mark: 40 },
      { subject: 'geography', mark: 29 },
      { subject: 'business-studies', mark: 90 },
      { subject: 'life-orientation', mark: 100 },
    ],
  }
  const tutResult = computeAps(tut, tutProfile)
  assert.equal(tutResult.complete, true, 'TUT must ignore the Level 1 mark but still fill six eligible slots')
  assert.equal(tutResult.counted.length, 6)
  assert.equal(tutResult.total, 32, 'TUT must convert 0–29 to no points and use the six highest remaining scores')
  assert.ok(!tutResult.counted.some((mark) => mark.subject === 'geography'))
  assert.ok(tutResult.excluded.some((mark) => mark.subject === 'geography' && mark.reason.includes('Level 1')))
  const tutIncomplete = computeAps(tut, {
    ...tutProfile,
    subjects: tutProfile.subjects.filter((mark) => !['accounting', 'business-studies', 'life-orientation'].includes(mark.subject)),
  })
  assert.equal(tutIncomplete.complete, false, 'TUT must not publish a complete APS with fewer than six eligible subjects')
  const tutRequiredSubject = computeAps(tut, {
    ...tutProfile,
    subjects: [...tutProfile.subjects, { subject: 'history', mark: 95 }],
  }, [['life-sciences']])
  assert.ok(
    tutRequiredSubject.counted.some((mark) => mark.subject === 'life-sciences'),
    'TUT must place a programme-required subject in the APS six even if it is not one of the six highest marks',
  )

  // WSU 2027: English + one other language + best four other subjects; no LO in the standard method.
  const wsu = { id: 'wsu', short: 'WSU', method: 'wsu', max: 48 }
  const wsuProfile = {
    grade: '12',
    languageOfLearning: '',
    subjects: [
      { subject: 'english-hl', mark: 80 },
      { subject: 'afrikaans-fal', mark: 65 },
      { subject: 'sepedi-fal', mark: 60 },
      { subject: 'maths', mark: 75 },
      { subject: 'physical-sciences', mark: 70 },
      { subject: 'life-sciences', mark: 50 },
      { subject: 'geography', mark: 80 },
      { subject: 'accounting', mark: 90 },
      { subject: 'life-orientation', mark: 100 },
    ],
  }
  const wsuResult = computeAps(wsu, wsuProfile)
  assert.equal(wsuResult.complete, true, 'WSU must complete with English, another language and four non-language subjects')
  assert.equal(wsuResult.counted.length, 6)
  assert.equal(wsuResult.total, 39, 'WSU must select by two-language and best-four structure on the 1–8 scale')
  assert.ok(wsuResult.counted.some((mark) => mark.subject === 'afrikaans-fal'))
  assert.ok(!wsuResult.counted.some((mark) => mark.subject === 'sepedi-fal'), 'WSU may not count more than two language subjects in the standard six')
  assert.ok(!wsuResult.counted.some((mark) => mark.subject === 'life-orientation'))
  const wsuMissingLanguage = computeAps(wsu, {
    ...wsuProfile,
    subjects: wsuProfile.subjects.filter((mark) => !['afrikaans-fal', 'sepedi-fal'].includes(mark.subject)),
  })
  assert.equal(wsuMissingLanguage.complete, false, 'WSU must not report a complete APS without the second language')
  const wsuCourseResult = computeAps(wsu, wsuProfile, [['life-sciences']])
  assert.ok(
    wsuCourseResult.counted.some((mark) => mark.subject === 'life-sciences'),
    'WSU must include programme-required subjects among its four non-language APS slots',
  )
  assert.equal(wsuCourseResult.total, 37, 'WSU course-specific scoring must retain the fixed two-language structure and required subject')

  const wsuSpecificLanguage = computeAps(wsu, {
    ...wsuProfile,
    subjects: wsuProfile.subjects.map((mark) =>
      mark.subject === 'sepedi-fal' ? { ...mark, mark: 55 } : mark,
    ),
  }, [['sepedi-fal']])
  assert.equal(wsuSpecificLanguage.counted.length, 6, 'A required second language must replace the general second-language choice, not add a seventh slot')
  assert.ok(wsuSpecificLanguage.counted.some((mark) => mark.subject === 'sepedi-fal'))
  assert.ok(!wsuSpecificLanguage.counted.some((mark) => mark.subject === 'afrikaans-fal'))
  assert.equal(wsuSpecificLanguage.total, 38, 'The required second language must occupy one of exactly two language slots')

  // Matching must distinguish unknown/incomplete data from a definite miss.
  const sampleUni = { id: 'test', short: 'Test', method: 'standard7', max: 42 }
  const sampleProfile = { grade: '12', languageOfLearning: '', subjects: [] }
  const sampleCourse = { id: 'sample', uni: 'test', name: 'Sample', faculty: 'Test',
    minAps: 0, requirements: [], careers: [] }
  const makeResult = (patch = {}) => ({
    uni: sampleUni, complete: true, total: 0, max: 42,
    counted: [], excluded: [], notes: [], eligibilityIssues: [], ...patch,
  })
  assert.equal(
    evaluateCourse(sampleCourse, sampleUni, sampleProfile, makeResult({ complete: false })).status,
    'review',
    'Missing APS data must be reviewed, not labelled a definite course miss',
  )
  assert.equal(
    evaluateCourse(sampleCourse, sampleUni, sampleProfile, makeResult({
      eligibilityIssues: ['Mandatory language mark below the published minimum'],
    })).status,
    'miss',
    'A failed mandatory institutional gate must not be labelled qualifying',
  )
  assert.equal(
    evaluateCourse({ ...sampleCourse, additionalChecks: ['NBT required'] }, sampleUni, sampleProfile, makeResult()).status,
    'review',
    'A course needing external selection checks must remain under review',
  )
  assert.equal(
    evaluateCourse(sampleCourse, sampleUni, sampleProfile, makeResult()).status,
    'qualify',
    'Only a complete result with all entered minimums met can be labelled qualifying',
  )
  assert.equal(
    evaluateCourse({ ...sampleCourse, minAps: 5 }, sampleUni, sampleProfile, makeResult({ total: 4 })).status,
    'close',
    'A complete APS one point below the listed minimum should be labelled close',
  )

  const ujEngineeringCourse = {
    ...sampleCourse,
    minAps: 0,
    requirements: [
      { anyOf: ['maths', 'tech-maths'], min: 60, label: 'Mathematics or Technical Mathematics' },
      { anyOf: ['physical-sciences'], min: 60, label: 'Physical Sciences' },
    ],
  }
  const ujEngineeringProfile = {
    ...sampleProfile,
    subjects: [
      { subject: 'tech-maths', mark: 60 },
      { subject: 'physical-sciences', mark: 60 },
    ],
  }
  assert.equal(
    evaluateCourse(ujEngineeringCourse, sampleUni, ujEngineeringProfile, makeResult()).status,
    'qualify',
    'UJ BEng accepts Technical Mathematics at the stated threshold',
  )
  const technicalScienceOnlyProfile = {
    ...ujEngineeringProfile,
    subjects: [
      { subject: 'tech-maths', mark: 60 },
      { subject: 'tech-sciences', mark: 90 },
    ],
  }
  assert.equal(
    evaluateCourse(ujEngineeringCourse, sampleUni, technicalScienceOnlyProfile, makeResult()).status,
    'close',
    'UJ BEng must not treat Technical Sciences as a substitute for Physical Sciences',
  )

  // Boundary checks guard against regressions in the NSC scoring tables.
  assert.equal(band7(29), 1)
  assert.equal(band7(30), 2)
  assert.equal(band7(79), 6)
  assert.equal(band7(80), 7)
  assert.equal(band8(89), 7)
  assert.equal(band8(90), 8)

  console.log('APS regression checks passed: UJ 2027, NWU policy and language rules, Wits Further Studies, UWC fixed slots, UP/UNISA, UL 2027, UNIVEN 2027 decimal scoring, DUT six-subject method, TUT Level 1 exclusion, WSU two-language/best-four method, UKZN pending guard, matching statuses, incomplete input and scoring boundaries.')
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
