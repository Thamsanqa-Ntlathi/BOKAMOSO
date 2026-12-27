import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  // The admission suite imports modules directly through ssrLoadModule; it
  // does not serve browser pages, so dependency discovery only starts a scan
  // that races with server.close() during teardown.
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})

try {
  const [{ computeAps, getApsScaleDisplayLabel, getProfileInputIssue, band7, band8, bandTut, bandUl, bandCut, bandUfs }, { UNIVERSITY_MAP }, { evaluateCourse, matchesForUniversity, getApsCompletionWarning, hasPublishedApsFloor }, { COURSES }, { getReply }, { getApplicationDeadlineStatus, getCalendarEventStatus }, { SUBJECTS }, { parseStoredProfile }] = await Promise.all([
    server.ssrLoadModule('/src/lib/aps.ts'),
    server.ssrLoadModule('/src/data/universities.ts'),
    server.ssrLoadModule('/src/lib/matching.ts'),
    server.ssrLoadModule('/src/data/courses.ts'),
    server.ssrLoadModule('/src/lib/chat.ts'),
    server.ssrLoadModule('/src/lib/deadlines.ts'),
    server.ssrLoadModule('/src/data/subjects.ts'),
    server.ssrLoadModule('/src/hooks/useProfile.ts'),
  ])

  const profile = (subjects) => ({
    name: 'Admission rules test',
    grade: '12',
    province: 'Limpopo',
    interests: [],
    subjects: subjects.map(([subject, mark]) => ({ subject, mark })),
  })

  const pendingMethodIds = ['mut', 'smu', 'spu', 'ufh', 'ump', 'uzulu', 'vut']
  const allUniversities = Object.values(UNIVERSITY_MAP)
  const actualPendingUniversityIds = allUniversities
    .filter((university) => university.method === 'pending')
    .map((university) => university.id)
    .sort()
  assert.equal(allUniversities.length, 26,
    'The APS directory must contain all 26 South African public universities')
  assert.deepEqual(actualPendingUniversityIds, [...pendingMethodIds].sort(),
    'The seven and only seven unverified university methods must stay disabled and match the published pending-method board')
  assert.equal(allUniversities.filter((university) => university.method !== 'pending').length, 19,
    'The national APS register currently has 19 configured methods and seven pending methods')

  // An empty, one-mark or two-mark profile must never look like a confirmed
  // failure or successful match. This includes special cases where WSU needs
  // a second language or CPUT needs additional formula components.
  const configuredUniversities = allUniversities.filter((university) => university.method !== 'pending')
  const incompleteMarkProfiles = [
    { label: 'empty profile', marks: [] },
    { label: 'one mark', marks: [['english-fal', 72]] },
    { label: 'two marks', marks: [['english-fal', 72], ['maths', 68]] },
  ]
  for (const candidate of incompleteMarkProfiles) {
    for (const university of configuredUniversities) {
      const matches = matchesForUniversity(university, profile(candidate.marks))
      assert.ok(matches.length > 0, `${university.short} should have programme results for an ${candidate.label}`)
      assert.ok(matches.every((match) => match.status === 'review'),
        `${university.short} must not report qualify, close or miss for an ${candidate.label}`)
    }
  }
  for (const id of pendingMethodIds) {
    assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP[id], 0, null), 'method pending',
      `${id} must be labelled as pending even with a complete learner profile`)
    assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP[id], 0, 'Correct your marks'), 'method pending',
      `Invalid marks must not make ${id}'s unverified method appear temporarily unlockable`)
  }
  assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP.uwc, 65, 'Correct your marks'), 'score paused',
    'Configured institutions must still explain when an invalid profile pauses score display')
  assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP.uwc, 65, null), 'out of 65',
    'Configured UWC scoring must retain its profile-specific maximum label')

  const unsupportedMethodResult = computeAps({
    ...UNIVERSITY_MAP.uct,
    id: 'test-unsupported-method',
    name: 'Unsupported method test',
    method: 'future-method',
  }, profile([['english-hl', 95], ['maths', 95], ['physical-sciences', 95]]))
  assert.equal(unsupportedMethodResult.total, 0,
    'An unimplemented future APS method must not produce a score')
  assert.equal(unsupportedMethodResult.max, 0,
    'An unimplemented future APS method must fail closed rather than display the university maximum')
  assert.equal(unsupportedMethodResult.counted.length, 0,
    'An unimplemented future APS method must not claim any subjects were counted')
  assert.ok(unsupportedMethodResult.notes.some((note) => note.includes('not implemented')),
    'An unimplemented future APS method must explain why no score is displayed')

  const restoredProfile = parseStoredProfile(JSON.stringify({
    name: 'Learner profile',
    grade: '12',
    province: 'Limpopo',
    interests: ['Engineering & Technology', 'untrusted value'],
    schoolQuintile: 'q1-q3',
    subjects: [
      { subject: 'english-fal', mark: 0 },
      { subject: 'maths', mark: 100 },
      { subject: 'unknown-subject', mark: 90 },
      { subject: 'physical-sciences', mark: 101 },
      { subject: 'maths', mark: 85 },
      null,
    ],
  }))
  assert.equal(restoredProfile.name, 'Learner profile')
  assert.equal(restoredProfile.grade, '12')
  assert.equal(restoredProfile.province, 'Limpopo')
  assert.deepEqual(restoredProfile.interests, ['Engineering & Technology'])
  assert.equal(restoredProfile.schoolQuintile, 'q1-q3')
  assert.deepEqual(restoredProfile.subjects, [
    { subject: 'english-fal', mark: 0 },
    { subject: 'maths', mark: 100 },
  ], 'Stored profiles must retain valid 0–100 marks while discarding invalid subjects, marks and duplicate subject rows')
  const invalidStoredProfile = parseStoredProfile(JSON.stringify({
    name: 'x'.repeat(100),
    grade: 'not-a-grade',
    province: 'Unknown province',
    interests: ['not-a-real-interest'],
    schoolQuintile: 'invalid',
    subjects: [{ subject: 'english-hl', mark: -1 }],
  }))
  assert.equal(invalidStoredProfile.name.length, 80, 'Stored names must be length-limited')
  assert.equal(invalidStoredProfile.grade, '12', 'Invalid stored grades must fall back to Grade 12')
  assert.equal(invalidStoredProfile.province, '', 'Invalid stored provinces must be discarded')
  assert.deepEqual(invalidStoredProfile.interests, [], 'Unknown stored interests must be discarded')
  assert.equal(invalidStoredProfile.schoolQuintile, 'unknown', 'Invalid stored quintiles must not be trusted')
  assert.deepEqual(invalidStoredProfile.subjects, [
    { subject: 'english-hl', mark: '' },
    { subject: 'maths', mark: '' },
    { subject: 'life-orientation', mark: '' },
  ], 'If every stored subject row is invalid, restore the safe empty defaults')
  const emptyStoredProfile = {
    name: '',
    grade: '12',
    province: '',
    interests: [],
    schoolQuintile: 'unknown',
    subjects: [
      { subject: 'english-hl', mark: '' },
      { subject: 'maths', mark: '' },
      { subject: 'life-orientation', mark: '' },
    ],
  }
  assert.deepEqual(parseStoredProfile('{broken-json'), emptyStoredProfile,
    'Malformed stored JSON must safely restore the empty profile')
  assert.equal(parseStoredProfile('[]').subjects.length, 3, 'A non-object stored value must not be treated as a learner profile')

  // Application dates are calendar days, not timestamps, and must never imply
  // that a programme is accepting applications merely because its stored date
  // is in the future.
  const deadlineTestToday = new Date(2026, 11, 17, 12)
  assert.equal(getApplicationDeadlineStatus('2026-09-30', deadlineTestToday), 'passed',
    'A published September deadline must be marked passed on 17 December 2026')
  assert.equal(getApplicationDeadlineStatus('2026-10-31', deadlineTestToday), 'passed',
    'The expired Applied Sciences extension must be marked passed')
  assert.equal(getApplicationDeadlineStatus('2026-11-30', deadlineTestToday), 'passed',
    'The later CAO extension for Food Science, Sport Science and Textile Science must be marked passed by 17 December 2026')
  assert.equal(getApplicationDeadlineStatus('2026-12-31', deadlineTestToday), 'upcoming',
    'The later Engineering/Built Environment ECP extension must remain upcoming on 17 December 2026')
  assert.equal(getApplicationDeadlineStatus('2026-12-17', deadlineTestToday), 'today',
    'A deadline matching the local calendar day must be marked today')
  assert.equal(getApplicationDeadlineStatus('2026-02-30', deadlineTestToday), 'invalid',
    'An impossible calendar date must not be treated as an application deadline')
  assert.equal(getApplicationDeadlineStatus('not-a-date', deadlineTestToday), 'invalid',
    'A non-ISO date must not be treated as an application deadline')

  // Institutional calendar entries support both one-day milestones and date
  // ranges. Their status is local-calendar based and never an application status.
  assert.equal(getCalendarEventStatus('2027-01-11', undefined, new Date(2027, 0, 10, 12)), 'upcoming',
    'A one-day institutional milestone must be scheduled before its published date')
  assert.equal(getCalendarEventStatus('2027-01-11', undefined, new Date(2027, 0, 11, 12)), 'today',
    'A one-day institutional milestone must be marked today on its local calendar date')
  assert.equal(getCalendarEventStatus('2027-01-18', '2027-01-22', new Date(2027, 0, 17, 12)), 'upcoming',
    'A multi-day calendar period must be upcoming before its first day')
  assert.equal(getCalendarEventStatus('2027-01-18', '2027-01-22', new Date(2027, 0, 20, 12)), 'ongoing',
    'A multi-day calendar period must include every day from its start through its end')
  assert.equal(getCalendarEventStatus('2027-01-18', '2027-01-22', new Date(2027, 0, 22, 12)), 'ongoing',
    'A multi-day calendar period must include its final day')
  assert.equal(getCalendarEventStatus('2027-01-18', '2027-01-22', new Date(2027, 0, 23, 12)), 'passed',
    'A multi-day calendar period must be past only after its final day')
  assert.equal(getCalendarEventStatus('2027-02-30', undefined, deadlineTestToday), 'invalid',
    'An impossible event date must be rejected')
  assert.equal(getCalendarEventStatus('2027-02-12', '2027-02-01', deadlineTestToday), 'invalid',
    'A calendar range ending before it starts must be rejected')
  assert.equal(getCalendarEventStatus('2027-01-11T12:00:00Z', undefined, deadlineTestToday), 'invalid',
    'Calendar dates must use strict ISO calendar-day values, not timestamps')


  // Wits' public 2027 pages use materially different admission models:
  // conventional faculties use the Wits seven-subject APS, while Health Sciences
  // uses a five-subject Composite Index (75% matric + 25% NBT), not an APS.
  const wits = UNIVERSITY_MAP.wits
  const witsCourses = COURSES.filter((course) => course.uni === 'wits')
  assert.equal(witsCourses.length, 17, 'Wits should contain distinct 2027 course references, not broad unverified faculty placeholders')
  assert.ok(!witsCourses.some((course) => course.id === 'wits-eng'),
    'The single umbrella engineering course must be replaced by programme-specific routes')
  assert.equal(witsCourses.find((course) => course.id === 'wits-bcom')?.minAps, 38,
    'Wits BCom General should use the published 38-point minimum')
  assert.equal(witsCourses.find((course) => course.id === 'wits-ba')?.minAps, 36,
    'Wits BA should use the published 36-point minimum')
  assert.equal(witsCourses.find((course) => course.id === 'wits-llb')?.minAps, 46,
    'Wits four-year undergraduate LLB should use its 46-point minimum')
  assert.equal(witsCourses.find((course) => course.id === 'wits-llb')?.requirements.find((req) => req.anyOf.includes('maths-lit'))?.minimumBySubject?.['maths-lit'], 70,
    'Wits LLB must preserve the higher Mathematical Literacy threshold')
  assert.equal(witsCourses.find((course) => course.id === 'wits-computer-science')?.minAps, 44,
    'Wits Computer Science should use APS 44+')
  assert.equal(witsCourses.find((course) => course.id === 'wits-actuarial-science')?.requirements.find((req) => req.anyOf.includes('maths'))?.min, 80,
    'Wits Actuarial Science requires Mathematics Level 7 (80%)')
  assert.equal(witsCourses.find((course) => course.id === 'wits-baccsc')?.minAps, 44,
    'Wits BAccSc should use its published APS 44+ minimum')
  assert.equal(witsCourses.find((course) => course.id === 'wits-baccsc')?.requirements.find((req) => req.anyOf.includes('maths'))?.min, 70,
    'Wits BAccSc requires Mathematics Level 6 (70%)')
  assert.equal(witsCourses.find((course) => course.id === 'wits-beconsc')?.requirements.find((req) => req.anyOf.includes('maths'))?.min, 80,
    'Wits BEconSc requires Mathematics Level 7 (80%)')
  assert.equal(witsCourses.find((course) => course.id === 'wits-bcom-law')?.minAps, 43,
    'Wits BCom Law should use its published APS 43+ minimum')
  for (const id of ['wits-civil-engineering','wits-electrical-engineering','wits-mechanical-engineering','wits-industrial-engineering']) {
    const engineering = witsCourses.find((course) => course.id === id)
    assert.equal(engineering?.minAps, 42, `${id} should preserve the published APS 42+ minimum`)
    assert.equal(engineering?.requirements.find((req) => req.anyOf.includes('physical-sciences'))?.min, 60,
      `${id} should preserve Physical Sciences Level 5 (60%)`)
    assert.equal(engineering?.sourceYear, 2027, `${id} should carry the 2027 source year`)
  }
  const witsHealth = witsCourses.filter((course) => course.scoreType === 'not-calculated')
  assert.equal(witsHealth.length, 4, 'Wits Health Sciences references must not be modelled as ordinary APS courses')
  assert.ok(witsHealth.every((course) =>
    course.minAps === 0 &&
    course.programmeSourceUrl?.startsWith('https://www.wits.ac.za/') &&
    course.sourceYear === 2027 &&
    course.admissionReview &&
    course.thresholdDescription?.includes('Composite Index'),
  ), 'Wits Health Sciences records must state the non-APS Composite Index and keep official sources')
  const perfectWitsProfile = profile([
    ['english-hl', 95], ['maths', 95], ['physical-sciences', 95],
    ['life-sciences', 95], ['geography', 90], ['sepedi-hl', 90],
    ['life-orientation', 95],
  ])
  const incompleteWitsProfile = profile([
    ['english-hl', 65], ['maths', 65], ['physical-sciences', 65],
  ])
  const incompleteWitsMatches = matchesForUniversity(wits, incompleteWitsProfile)
  const completionWarning = getApsCompletionWarning(incompleteWitsMatches)
  assert.match(completionWarning ?? '', /3 of 7 required academic subjects are entered/,
    'The university summary must expose a partial Wits score instead of presenting it like a completed seven-subject APS')
  assert.ok(incompleteWitsMatches
    .filter((match) => match.course.scoreType !== 'not-calculated')
    .every((match) => match.status === 'review'),
  'A partial Wits APS must remain review-only rather than being shown as a confirmed miss or qualification')

  const witsBcomMatch = evaluateCourse(witsCourses.find((course) => course.id === 'wits-bcom'), wits, perfectWitsProfile)
  assert.equal(witsBcomMatch.aps.total, 56, 'Wits BCom should calculate the seven-subject score with English and Mathematics bonuses')
  assert.equal(witsBcomMatch.aps.max, 56, 'Wits seven-subject APS maximum should be 56')
  assert.equal(witsBcomMatch.status, 'qualify', 'A profile meeting the Wits BCom APS and subject minima should meet the listed minimums')

  for (const course of witsHealth) {
    const match = evaluateCourse(course, wits, perfectWitsProfile)
    assert.equal(match.status, 'review', `${course.id} must remain review-only because CI/NBT are not modelled`)
    assert.equal(match.aps.total, 0, `${course.id} must not expose a misleading university APS as a course score`)
    assert.equal(match.aps.max, 0, `${course.id} must not show an APS scale`)
    assert.equal(match.aps.counted.length, 0, `${course.id} must not show APS-counted subjects`)
    assert.equal(match.requiredAps, 0, `${course.id} must not imply an APS minimum`)
    assert.ok(match.gaps[0].includes('Composite Index'), `${course.id} must explain the actual faculty selection model`)
  }

  // UWC's live calculator and 2027 admission criteria use seven fixed components.
  // Pure Mathematics receives its dedicated column; Mathematical Literacy is
  // scored as an ordinary subject and therefore has a lower theoretical cap.
  const uwc = UNIVERSITY_MAP.uwc
  const uwcPureMath = computeAps(uwc, profile([
    ['english-hl', 100], ['sepedi-hl', 90], ['maths', 100], ['life-orientation', 100],
    ['life-sciences', 80], ['geography', 60], ['accounting', 40], ['history', 99],
  ]))
  assert.equal(uwcPureMath.counted.length, 7, 'UWC must count exactly its seven specified components')
  assert.deepEqual(uwcPureMath.counted.map((item) => item.points), [15, 8, 15, 3, 8, 7, 5],
    'UWC must apply the dedicated columns and select the three highest remaining other subjects')
  assert.equal(uwcPureMath.total, 61, 'UWC pure Mathematics example must total 61 weighted points')
  assert.ok(uwcPureMath.excluded.some((item) => item.subject === 'accounting'),
    'UWC must leave a lower-ranked fourth other subject outside the three counted slots')
  assert.equal(uwcPureMath.max, 65, 'UWC pure Mathematics route has a theoretical maximum of 65')

  const uwcMathLit = computeAps(uwc, profile([
    ['english-hl', 100], ['sepedi-hl', 90], ['maths-lit', 100], ['life-orientation', 100],
    ['life-sciences', 80], ['geography', 70], ['accounting', 60], ['history', 99],
  ]))
  assert.equal(uwcMathLit.counted.find((item) => item.subject === 'maths-lit')?.points, 8,
    'UWC Mathematical Literacy must use the All Other Subjects column, not the Mathematics column')
  assert.equal(uwcMathLit.total, 55, 'UWC Mathematical Literacy example must total 55 weighted points')
  assert.ok(uwcMathLit.excluded.some((item) => item.subject === 'accounting'),
    'UWC Mathematical Literacy route must still select only the three best remaining other subjects')
  assert.equal(uwcMathLit.max, 58, 'UWC Mathematical Literacy route maximum must reflect the 8-point other-subject column')
  assert.ok(uwcMathLit.notes.some((note) => note.includes('theoretical maximum for this route is 58')),
    'UWC must explain why the Mathematical Literacy route has a lower theoretical ceiling')

  const uwcBoundaries = [
    [19, 0, 0, 0], [20, 1, 1, 1], [29, 1, 1, 1], [30, 3, 2, 1],
    [39, 3, 2, 1], [40, 5, 3, 1], [49, 5, 3, 1], [50, 7, 4, 2],
    [59, 7, 4, 2], [60, 9, 5, 2], [69, 9, 5, 2], [70, 11, 6, 2],
    [79, 11, 6, 2], [80, 13, 7, 3], [89, 13, 7, 3], [90, 15, 8, 3],
    [100, 15, 8, 3],
  ]
  for (const boundary of uwcBoundaries) {
    const [mark, core, other, lo] = boundary
    const result = computeAps(uwc, profile([
      ['english-hl', mark], ['sepedi-hl', mark], ['maths', mark], ['life-orientation', mark],
      ['life-sciences', mark], ['geography', mark], ['accounting', mark],
    ]))
    const points = Object.fromEntries(result.counted.map((item) => [item.subject, item.points]))
    assert.equal(points['english-hl'], core, 'UWC English band boundary ' + mark + '%')
    assert.equal(points['maths'], core, 'UWC Mathematics band boundary ' + mark + '%')
    assert.equal(points['sepedi-hl'], other, 'UWC additional-language band boundary ' + mark + '%')
    assert.equal(points['life-sciences'], other, 'UWC other-subject band boundary ' + mark + '%')
    assert.equal(points['life-orientation'], lo, 'UWC LO band boundary ' + mark + '%')
  }

  // UCT's 2027 catalogue is split by official faculty/programme thresholds.
  // The school-subject score is calculable, but NBT/WPS or portfolio decisions
  // are not; therefore all new UCT routes must remain review-only.
  const uct = UNIVERSITY_MAP.uct
  const uctCourses = COURSES.filter((course) => course.uni === 'uct')
  assert.equal(uctCourses.length, 28, 'UCT should have 28 distinct programme references after the 2027 faculty expansion')
  assert.ok(!uctCourses.some((course) => course.id === 'uct-bsceng'),
    'The inaccurate one-size-fits-all BSc Engineering umbrella must be removed')
  assert.ok(uctCourses.every((course) =>
    course.sourceYear === 2027 &&
    Boolean(course.programmeSourceUrl?.startsWith('https://')) &&
    Boolean(course.admissionReview),
  ), 'Every 2027 UCT course reference must carry official source metadata and a review-only selection caveat')

  const uctCommerce = uctCourses.find((course) => course.id === 'uct-bcom')
  const uctCommerceCS = uctCourses.find((course) => course.id === 'uct-commerce-computer-science-statistics-data-science')
  const uctActuarial = uctCourses.find((course) => course.id === 'uct-commerce-actuarial-quantitative-finance')
  const uctCivil = uctCourses.find((course) => course.id === 'uct-civil-engineering')
  const uctChemical = uctCourses.find((course) => course.id === 'uct-chemical-engineering')
  const uctGeomatics = uctCourses.find((course) => course.id === 'uct-geomatics')
  const uctArchitecture = uctCourses.find((course) => course.id === 'uct-bas')
  const uctMBChB = uctCourses.find((course) => course.id === 'uct-mbchb')
  const uctPhysio = uctCourses.find((course) => course.id === 'uct-physio')
  const uctOT = uctCourses.find((course) => course.id === 'uct-ot')
  const uctAudiology = uctCourses.find((course) => course.id === 'uct-audiology')
  const uctSLP = uctCourses.find((course) => course.id === 'uct-slp')
  const uctFineArt = uctCourses.find((course) => course.id === 'uct-bachelor-of-arts-fine-art')
  const uctTheatre = uctCourses.find((course) => course.id === 'uct-bachelor-of-arts-theatre-performance')
  const uctBMus = uctCourses.find((course) => course.id === 'uct-bachelor-of-music')
  const uctLaw = uctCourses.find((course) => course.id === 'uct-undergraduate-llb')
  assert.equal(uctCommerce?.minAps, 430,
    'UCT Commerce should preserve the 2027 minimum FPS for possible consideration; 435 is its Band A guaranteed-offer threshold')
  assert.equal(uctCommerceCS?.minAps, 430,
    'UCT Commerce Computer Science/Statistics route should preserve the 430 possible-consideration floor and separate 435 Band A threshold')
  assert.equal(uctCommerceCS?.requirements.find((requirement) => requirement.anyOf.includes('maths'))?.min, 70,
    'UCT Commerce CS/Statistics specialisation requires Mathematics 70%')
  assert.equal(uctActuarial?.minAps, 500,
    'UCT Actuarial Science/Quantitative Finance Band A requires FPS 500')
  assert.equal(uctCivil?.minAps, 500, 'UCT Civil Engineering Band A FPS should be 500')
  assert.equal(uctCivil?.requirements.find((requirement) => requirement.anyOf.includes('physical-sciences'))?.min, 70,
    'UCT Civil Engineering requires Physical Sciences 70%, not the Chemical/Mechanical 75% threshold')
  assert.equal(uctChemical?.requirements.find((requirement) => requirement.anyOf.includes('physical-sciences'))?.min, 75,
    'UCT Chemical Engineering requires Physical Sciences 75%')
  assert.equal(uctGeomatics?.minAps, 450, 'UCT Geomatics Band A FPS should be 450')
  assert.equal(uctArchitecture?.minAps, 450, 'UCT Architecture Band A FPS should be 450')
  assert.equal(uctArchitecture?.note?.includes('Portfolio Score of 75%') || uctArchitecture?.note?.includes('portfolio'), true,
    'UCT Architecture must preserve its additional portfolio selection requirement')

  assert.equal(uctMBChB?.minAps, 450, 'UCT MBChB subject APS subminimum should be 450/600')
  assert.equal(uctPhysio?.minAps, 360, 'UCT Physiotherapy subject APS subminimum should be 360/600')
  assert.equal(uctOT?.minAps, 340, 'UCT Occupational Therapy subject APS subminimum should be 340/600')
  assert.equal(uctAudiology?.minAps, 340, 'UCT Audiology subject APS subminimum should be 340/600')
  assert.equal(uctSLP?.minAps, 340, 'UCT Speech-Language Pathology subject APS subminimum should be 340/600')
  assert.equal(uctFineArt?.minAps, 380, 'UCT Fine Art possible-admission FPS minimum should be 380')
  assert.equal(uctTheatre?.minAps, 380, 'UCT Theatre & Performance possible-admission FPS minimum should be 380')
  assert.equal(uctFineArt?.admissionReview?.includes('portfolio'), true,
    'UCT Fine Art must remain portfolio-led review, not an APS-only decision')
  assert.equal(uctTheatre?.admissionReview?.includes('National Benchmark Test'), true,
    'UCT Theatre & Performance must retain its National Benchmark Test selection caveat')
  assert.equal(uctTheatre?.note?.includes('audition'), true,
    'UCT Theatre & Performance must retain the satisfactory-audition and audition-led selection rule')
  assert.equal(uctBMus?.minAps, 380, 'UCT Bachelor of Music possible-admission FPS minimum should be 380')
  assert.equal(uctBMus?.requirements.find((requirement) => requirement.anyOf.includes('music'))?.min, 60,
    'UCT BMus must preserve the NSC Music 60% condition')
  assert.equal(uctBMus?.admissionReview?.includes('Theory Grade V'), true,
    'UCT BMus must retain its additional music theory/practical/audition conditions')
  assert.equal(uctLaw?.minAps, 500, 'UCT undergraduate LLB Band A school-subject FPS threshold should be 500')
  assert.equal(uctLaw?.admissionReview?.includes('does not collect NBT'), true,
    'UCT LLB must remain review-only because NBT and WPS inputs are not collected')
  assert.equal(uctLaw?.note?.includes('FPS 470'), true,
    'UCT LLB must document the distinct restricted Band C threshold without applying it to every learner')
  assert.equal(uctOT?.requirements.find((requirement) => requirement.anyOf.includes('maths-lit'))?.minimumBySubject?.['maths-lit'], 70,
    'UCT Occupational Therapy must preserve its 70% Mathematical Literacy route')
  assert.equal(uctMBChB?.requirements.find((requirement) => requirement.minSubjects === 3)?.min, 70,
    'UCT MBChB requires each of the next three best eligible subjects at 70%')
  assert.ok(uct.methodNote.includes('Health Sciences adds NBT scores'),
    'UCT directory explanation must distinguish the Health Sciences full FPS from the six-subject school APS')

  const uctHighMarks = profile([
    ['english-hl', 80], ['sepedi-hl', 80], ['maths', 80],
    ['physical-sciences', 75], ['life-sciences', 90],
    ['accounting', 85], ['geography', 80], ['history', 70],
    ['life-orientation', 100],
  ])
  const uctCivilMatch = evaluateCourse(uctCivil, uct, uctHighMarks)
  assert.equal(uctCivilMatch.status, 'review',
    'A UCT Engineering subject/FPS pass must remain a review, not an admission decision')
  assert.equal(uctCivilMatch.aps.total, 490,
    'UCT EBE FPS should count English, Mathematics, Physical Sciences and the three next-best eligible subjects')
  assert.equal(uctCivilMatch.aps.max, 600, 'UCT EBE APS/FPS school-subject component is out of 600')
  assert.equal(uctCivilMatch.aps.counted.length, 6, 'UCT EBE FPS should count exactly six subjects')
  assert.ok(!uctCivilMatch.aps.counted.some((item) => item.subject === 'life-orientation'),
    'UCT APS excludes Life Orientation even when its mark is the learner profile maximum')

  const uctWithoutEnglish = profile([
    ['sepedi-hl', 90], ['maths', 90], ['physical-sciences', 85],
    ['life-sciences', 80], ['accounting', 75], ['geography', 70],
    ['life-orientation', 100],
  ])
  const uctMissingEnglishMatch = evaluateCourse(uctCivil, uct, uctWithoutEnglish)
  assert.ok(uctMissingEnglishMatch.gaps.some((gap) => gap.includes('UCT requires English in the six-subject calculation')),
    'A complete-looking six-subject total without English must still be marked incomplete at UCT')

  const uctHealthMatch = evaluateCourse(uctMBChB, uct, uctHighMarks)
  assert.equal(uctHealthMatch.status, 'review',
    'UCT Health Sciences cannot be reported as a full FPS/eligibility decision without the NBT components')
  assert.equal(uctHealthMatch.aps.total, 490,
    'UCT MBChB subject APS should include English, Mathematics, Physical Sciences and the next three best subjects')
  assert.equal(uctHealthMatch.aps.counted.length, 6,
    'UCT MBChB subject APS must use exactly six school subjects; NBT scores are separate')
  assert.ok(uctHealthMatch.course.admissionReview?.includes('three NBT scores'),
    'UCT MBChB result must explain why the full Health Sciences FPS is not calculated')

  const uctAllRouteMatches = uctCourses.map((course) => evaluateCourse(course, uct, uctHighMarks))
  assert.equal(uctAllRouteMatches.length, 28, 'All 28 UCT routes must be evaluated')
  assert.ok(uctAllRouteMatches.every((match) => match.status === 'review'),
    'No UCT course may be reported as confirmed qualify/close/miss without the non-APS faculty selection inputs')
  const uctBMusMatch = uctAllRouteMatches.find((match) => match.course.id === 'uct-bachelor-of-music')
  assert.ok(uctBMusMatch?.gaps.some((gap) => gap.includes('NSC Music') && gap.includes('60%')),
    'BMus must flag a missing NSC Music mark rather than implying the subject requirement is met')
  assert.ok(uctBMusMatch?.course.note?.includes('Practical Grade VII'),
    'BMus must preserve the separately published external music practical-grade requirement')
  const uctLawMatch = uctAllRouteMatches.find((match) => match.course.id === 'uct-undergraduate-llb')
  assert.equal(uctLawMatch?.requiredAps, 500, 'LLB review should display the Band A FPS 500 threshold')
  assert.ok(uctLawMatch?.course.note?.includes('NBT Academic Literacy Proficient'),
    'LLB selection warning must retain its NBT Academic Literacy requirement')


  // Safety invariant: institutions with unresolved official APS methods must never
  // turn high learner marks into a provisional score or eligibility outcome.
  const expectedPendingUniversityIds = ['mut', 'smu', 'spu', 'ufh', 'ump', 'uzulu', 'vut']
  const pendingUniversities = Object.values(UNIVERSITY_MAP).filter((university) => university.method === 'pending')
  assert.deepEqual(
    pendingUniversities.map((university) => university.id).sort(),
    expectedPendingUniversityIds,
    'All seven institutions with unresolved official methods must remain explicitly pending',
  )
  const mutUniversityForSourceGuard = UNIVERSITY_MAP.mut
  assert.equal(mutUniversityForSourceGuard.method, 'pending', 'MUT must stay unscored until its full 2027 method is verified')
  assert.equal(mutUniversityForSourceGuard.max, 0, 'MUT must not expose a provisional APS maximum')
  assert.match(mutUniversityForSourceGuard.methodNote, /five NSC subjects at Level 4 for diploma study or Level 3 for access courses/,
    'MUT learner guidance must distinguish its published subject entry minimums from the APS formula')
  assert.match(mutUniversityForSourceGuard.methodNote, /English HL\/FAL Level 4/,
    'MUT learner guidance must retain the published general English minimum')
  assert.match(mutUniversityForSourceGuard.methodNote, /does not say whether Life Orientation may satisfy that five-subject minimum/,
    'MUT learner guidance must not imply that Life Orientation counts toward the five-subject entrance minimum')
  const highMarksPendingProfile = profile([
    ['english-fal', 96], ['sepedi-hl', 96], ['maths', 96], ['maths-lit', 96],
    ['tech-maths', 96], ['physical-sciences', 96], ['life-sciences', 96],
    ['agricultural-sciences', 96], ['accounting', 96], ['geography', 96],
    ['business-studies', 96], ['economics', 96], ['it', 96], ['life-orientation', 96],
  ])
  const lowMarksPendingProfile = profile([
    ['english-fal', 0], ['sepedi-hl', 12], ['maths', 29], ['physical-sciences', 39],
    ['life-sciences', 18], ['geography', 5], ['life-orientation', 100],
  ])
  const mixedMarksPendingProfile = profile([
    ['english-fal', 82], ['sepedi-hl', 76], ['maths', 91], ['maths-lit', 64],
    ['tech-maths', 38], ['physical-sciences', 72], ['life-sciences', 45],
    ['agricultural-sciences', 33], ['accounting', 67], ['geography', 81],
    ['business-studies', 59], ['economics', 28], ['it', 74], ['life-orientation', 100],
  ])
  const partialMarksPendingProfile = profile([
    ['english-fal', 75], ['maths', 68],
  ])
  // Unverified institutions must remain unscored even when saved/imported data
  // contains duplicate, unknown or out-of-range entries. The pending-method
  // guard is intentionally independent of learner-input validation.
  const duplicateSubjectPendingProfile = profile([
    ['english-fal', 75], ['english-fal', 88], ['maths', 68],
  ])
  const invalidMarkPendingProfile = profile([
    ['english-fal', 101], ['maths', -1],
  ])
  const unknownSubjectPendingProfile = profile([
    ['not-a-real-subject', 99],
  ])
  const pendingProfileScenarios = [
    ['high', highMarksPendingProfile],
    ['low', lowMarksPendingProfile],
    ['mixed', mixedMarksPendingProfile],
    ['partial', partialMarksPendingProfile],
    ['empty', profile([])],
    ['duplicate-subject', duplicateSubjectPendingProfile],
    ['invalid-mark', invalidMarkPendingProfile],
    ['unknown-subject', unknownSubjectPendingProfile],
  ]
  // Guard against a stale APS result being accidentally shared with another
  // university. The matching layer must recompute (and suppress) it for pending
  // institutions instead of trusting the optional precomputed-score argument.
  const reusableVerifiedScore = computeAps(UNIVERSITY_MAP.uct, highMarksPendingProfile)
  assert.ok(reusableVerifiedScore.total > 0 && reusableVerifiedScore.max > 0,
    'The contamination fixture must be a real non-zero verified-institution score')
  const witsCourseForIsolation = COURSES.find((course) => course.uni === 'wits')
  assert.ok(witsCourseForIsolation, 'The Wits registry must contain a course for APS-isolation testing')
  const crossUniversityScoreMatch = evaluateCourse(
    witsCourseForIsolation, UNIVERSITY_MAP.wits, highMarksPendingProfile, reusableVerifiedScore,
  )
  assert.equal(crossUniversityScoreMatch.aps.uni.id, 'wits',
    'A Wits course must not reuse a precomputed UCT score')
  assert.equal(crossUniversityScoreMatch.aps.max, UNIVERSITY_MAP.wits.max,
    'A Wits course must use Wits scoring metadata when a UCT score is supplied accidentally')

  // Same-university scores are unsafe too: they can belong to a different
  // learner profile, and a general score may omit course-required subjects.
  const uctBcom = COURSES.find((course) => course.id === 'uct-bcom')
  assert.ok(uctBcom, 'UCT BCom must exist for course-basket isolation testing')
  const courseSpecificProfile = profile([
    ['english-fal', 41], ['sepedi-hl', 99], ['maths', 39],
    ['physical-sciences', 99], ['life-sciences', 98], ['geography', 97],
    ['business-studies', 96], ['accounting', 95], ['life-orientation', 100],
  ])
  const staleSameUniversityScore = computeAps(UNIVERSITY_MAP.uct, highMarksPendingProfile)
  const freshCourseMatch = evaluateCourse(uctBcom, UNIVERSITY_MAP.uct, courseSpecificProfile)
  const staleSameUniversityMatch = evaluateCourse(
    uctBcom, UNIVERSITY_MAP.uct, courseSpecificProfile, staleSameUniversityScore,
  )
  assert.notEqual(staleSameUniversityScore.total, freshCourseMatch.aps.total,
    'The stale-score fixture must differ from the fresh course-specific calculation')
  assert.equal(staleSameUniversityMatch.aps.total, freshCourseMatch.aps.total,
    'A same-university score from another learner must not replace the current course-specific APS')
  assert.deepEqual(staleSameUniversityMatch.aps.counted, freshCourseMatch.aps.counted,
    'A reused same-university score must not omit compulsory subject slots from the course calculation')
  assert.ok(staleSameUniversityMatch.aps.counted.some((item) => item.subject === 'english-fal') &&
    staleSameUniversityMatch.aps.counted.some((item) => item.subject === 'maths'),
    'UCT BCom must include English and Mathematics in its six-subject FPS basket even when marks are low')

  for (const university of pendingUniversities) {
    for (const [scenario, learnerProfile] of pendingProfileScenarios) {
      const pendingScore = computeAps(university, learnerProfile)
      assert.equal(pendingScore.total, 0,
        `${university.short} must not calculate a score for the ${scenario}-marks profile while its method is pending`)
      assert.equal(pendingScore.max, 0,
        `${university.short} must not advertise a provisional maximum for the ${scenario}-marks profile`)
      assert.equal(pendingScore.counted.length, 0,
        `${university.short} must not count subjects for the ${scenario}-marks profile`)
      assert.equal(pendingScore.excluded.length, 0,
        `${university.short} must not imply an excluded-subject calculation for the ${scenario}-marks profile`)
      assert.ok(pendingScore.notes.some((note) => note.includes('has not yet been verified')),
        `${university.short} must explain why the score is unavailable for the ${scenario}-marks profile`)
      assert.ok(!pendingScore.notes.some((note) => note.includes('Add your subject marks to see a score')),
        `${university.short} must not imply that more marks can unlock its pending method`)
    }

    const pendingCourses = COURSES.filter((course) => course.uni === university.id)
    assert.ok(pendingCourses.length > 0,
      `${university.short} must have programme leads to exercise the pending-method safety state`)
    const contaminatedMatch = evaluateCourse(
      pendingCourses[0], university, highMarksPendingProfile, reusableVerifiedScore,
    )
    assert.equal(contaminatedMatch.status, 'review',
      `${university.short} must remain review-only when a verified university score is supplied accidentally`)
    assert.equal(contaminatedMatch.aps.uni.id, university.id,
      `${university.short} must return its own pending APS result, not another institution's result`)
    assert.equal(contaminatedMatch.aps.total, 0,
      `${university.short} must discard a non-zero precomputed score from another institution`)
    assert.equal(contaminatedMatch.aps.max, 0,
      `${university.short} must not expose a precomputed score maximum from another institution`)
    assert.equal(contaminatedMatch.aps.counted.length, 0,
      `${university.short} must not expose counted subjects from another institution's APS calculation`)
    for (const [scenario, learnerProfile] of pendingProfileScenarios) {
      assert.ok(pendingCourses.every((course) => {
        const match = evaluateCourse(course, university, learnerProfile)
        return match.status === 'review' &&
          match.aps.total === 0 &&
          match.aps.max === 0 &&
          match.apsShort === 0 &&
          match.requiredAps === course.minAps &&
          match.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated'))
      }), `${university.short} programme leads must remain review-only for the ${scenario}-marks profile`)
    }
  }


  // SPU's ten historical 2026 entries stay separate from three undated current-page leads.
  // The institution-wide score remains disabled until SPU publishes a complete
  // current formula, and the pending-method guard must keep every route unscored.
  const spu = UNIVERSITY_MAP.spu
  const spuCourses = COURSES.filter((course) => course.uni === 'spu')
  const spuHistoricalCourses = spuCourses.filter((course) => course.sourceYear === 2026)
  const spuCurrentPageLeads = spuCourses.filter((course) => course.sourceYear === undefined)
  assert.equal(spu.method, 'pending', 'SPU must remain pending until its full scoring method is verified')
  assert.equal(spu.max, 0, 'SPU must not advertise a provisional APS maximum')
  assert.ok(spu.methodNote.includes('third-party host') && spu.methodNote.includes('2026') &&
    spu.methodNote.includes('Prospectus 2026') &&
    spu.methodNote.includes('2027 Prospectus') &&
    spu.methodNote.includes('version-label conflict') &&
    spu.methodNote.includes('one combined') &&
    spu.methodNote.includes('counted-subject set') &&
    spu.methodNote.includes('31 October 2026 has passed'),
    'SPU note must distinguish the unverified third-party 2027 prospectus, ambiguous combined bonus column, missing subject-selection rule and passed application date')
  assert.deepEqual(
    spuCourses.map((course) => course.id).sort(),
    [
      'spu-bachelor-of-arts-2026',
      'spu-bcom-accounting-2026',
      'spu-bcom-economics-2026',
      'spu-bed-foundation-phase-2026',
      'spu-bed-intermediate-edu723-2026',
      'spu-bed-intermediate-edu724-2026',
      'spu-diploma-agriculture-2026',
      'spu-diploma-ict-applications-development-2026',
      'spu-bachelor-of-science-data-science-2026',
      'spu-bachelor-of-environmental-science-2026',
      'spu-bcom-tourism-management-current-page',
      'spu-bachelor-of-public-administration-current-page',
      'spu-diploma-retail-business-management-current-page',
    ].sort(),
    'SPU catalogue should contain ten historical routes and three separate undated current-page leads',
  )
  assert.ok(spuHistoricalCourses.length === 10 && spuHistoricalCourses.every((course) =>
    course.sourceYear === 2026 &&
    course.minAps > 0 &&
    course.programmeSourceUrl?.startsWith('https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf#page=') &&
    course.admissionReview?.includes('Historical 2026 prospectus evidence only') &&
    course.admissionReview?.includes('no learner APS'),
  ), 'Every SPU row must preserve the 2026 source, direct official PDF page, published threshold and historical-only warning')
  const spuCurrentPageSources = {
    'spu-bcom-accounting-2026': 'https://www.spu.ac.za/index.php/spu-economic-and-management-sciences/',
    'spu-bcom-economics-2026': 'https://www.spu.ac.za/index.php/spu-economic-and-management-sciences/',
    'spu-bed-foundation-phase-2026': 'https://www.spu.ac.za/index.php/faculty-of-edu-programmes/',
    'spu-bed-intermediate-edu723-2026': 'https://www.spu.ac.za/index.php/faculty-of-edu-programmes/',
    'spu-bed-intermediate-edu724-2026': 'https://www.spu.ac.za/index.php/faculty-of-edu-programmes/',
    'spu-diploma-ict-applications-development-2026': 'https://www.spu.ac.za/index.php/spu-nas-programmes/',
    'spu-diploma-agriculture-2026': 'https://www.spu.ac.za/index.php/spu-nas-programmes/',
    'spu-bachelor-of-science-data-science-2026': 'https://www.spu.ac.za/index.php/spu-nas-programmes/',
    'spu-bachelor-of-environmental-science-2026': 'https://www.spu.ac.za/index.php/spu-nas-programmes/',
  }
  for (const [id, url] of Object.entries(spuCurrentPageSources)) {
    const course = spuCourses.find((item) => item.id === id)
    assert.ok(course?.supportingSources?.some((source) =>
      source.url === url && source.label.includes('intake year not stated'),
    ), `SPU historical route ${id} must retain the current faculty page as a clearly undated cross-check`)
  }
  assert.ok(spuHistoricalCourses.every((course) => course.sourceYear === 2026) &&
    spuCurrentPageLeads.length === 3 &&
    spuCurrentPageLeads.every((course) => course.sourceYear === undefined),
    'Historical SPU records must retain sourceYear 2026 while undated current leads must remain yearless')

  assert.equal(spuCurrentPageLeads.length, 3,
    'SPU must keep exactly three undated official faculty-page programme leads separate from historical 2026 records')
  const spuTourism = spuCurrentPageLeads.find((course) => course.id === 'spu-bcom-tourism-management-current-page')
  assert.ok(spuTourism?.minAps === 30 && spuTourism.nscEndorsement === 'bachelor' &&
    spuTourism.programmeSourceLabel?.includes('intake year not stated') &&
    spuTourism.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.minimumBySubject?.maths === 40) &&
    spuTourism.requirements.some((requirement) => requirement.anyOf.includes('maths-lit') && requirement.minimumBySubject?.['maths-lit'] === 60) &&
    spuTourism.requirements.some((requirement) => requirement.anyOf.includes('english-hl') && requirement.min === 50) &&
    spuTourism.note.includes('English HL/FAL Level 4'),
    'SPU Tourism must retain the current-page English Level 4 and Maths 3 / Maths Literacy 5 conditions without claiming a 2027 intake')
  const spuPublicAdmin = spuCurrentPageLeads.find((course) => course.id === 'spu-bachelor-of-public-administration-current-page')
  assert.ok(spuPublicAdmin?.minAps === 30 && spuPublicAdmin.nscEndorsement === 'bachelor' &&
    spuPublicAdmin.programmeSourceLabel?.includes('intake year not stated') &&
    spuPublicAdmin.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.minimumBySubject?.maths === 40) &&
    spuPublicAdmin.requirements.some((requirement) => requirement.anyOf.includes('maths-lit') && requirement.minimumBySubject?.['maths-lit'] === 50),
    'SPU Public Administration must retain the current-page Maths 3 / Maths Literacy 4 requirements as an undated lead')
  assert.ok(spuCurrentPageLeads.every((course) =>
    course.admissionReview?.includes('does not identify an intake year') &&
    course.admissionReview?.includes('no learner APS') &&
    [
      'https://www.spu.ac.za/index.php/spu-economic-and-management-sciences/',
      'https://www.spu.ac.za/index.php/all-faculty-programmes/',
    ].includes(course.programmeSourceUrl ?? ''),
  ), 'Undated SPU faculty-page leads must visibly disclose year uncertainty and remain unscored')

  const spuRetail = spuCurrentPageLeads.find((course) => course.id === 'spu-diploma-retail-business-management-current-page')
  assert.ok(spuRetail?.minAps === 25 && spuRetail.nscEndorsement === 'diploma' &&
    spuRetail.sourceYear === undefined &&
    spuRetail.programmeSourceLabel?.includes('intake year not stated') &&
    spuRetail.programmeSourceUrl === 'https://www.spu.ac.za/index.php/all-faculty-programmes/' &&
    spuRetail.requirements.some((requirement) => requirement.anyOf.includes('english-hl') && requirement.minimumBySubject?.['english-hl'] === 50) &&
    spuRetail.requirements.some((requirement) => requirement.anyOf.includes('english-fal') && requirement.minimumBySubject?.['english-fal'] === 60) &&
    spuRetail.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.minimumBySubject?.maths === 40) &&
    spuRetail.requirements.some((requirement) => requirement.anyOf.includes('maths-lit') && requirement.minimumBySubject?.['maths-lit'] === 60) &&
    spuRetail.note.includes('three-year diploma') && spuRetail.note.includes('not a confirmed 2027 requirement'),
    'SPU Retail Business Management must retain its undated diploma route, 25-point threshold and official English/Maths alternatives')

  assert.deepEqual(
    Object.fromEntries(spuCourses.map((course) => [course.id, course.minAps])),
    {
      'spu-bachelor-of-arts-2026': 30,
      'spu-bcom-accounting-2026': 30,
      'spu-bcom-economics-2026': 30,
      'spu-bed-foundation-phase-2026': 30,
      'spu-bed-intermediate-edu723-2026': 30,
      'spu-bed-intermediate-edu724-2026': 30,
      'spu-diploma-ict-applications-development-2026': 25,
      'spu-diploma-agriculture-2026': 25,
      'spu-bachelor-of-science-data-science-2026': 30,
      'spu-bachelor-of-environmental-science-2026': 30,
      'spu-bcom-tourism-management-current-page': 30,
      'spu-bachelor-of-public-administration-current-page': 30,
      'spu-diploma-retail-business-management-current-page': 25,
    },
    'SPU historic minimums must match the 2026 prospectus routes',
  )
  const spuBaMathsRoute = spuCourses.find((course) => course.id === 'spu-bachelor-of-arts-2026')
    ?.requirements.find((requirement) => requirement.anyOf.includes('maths-lit'))
  assert.deepEqual(spuBaMathsRoute?.minimumBySubject, { maths: 30, 'maths-lit': 40 },
    'SPU BA must preserve the distinct Mathematics Level 2 and Mathematical Literacy Level 3 thresholds')
  const spuDataScience = spuCourses.find((course) => course.id === 'spu-bachelor-of-science-data-science-2026')
  assert.equal(spuDataScience?.saqaId, '96105',
    'SPU Data Science must use the SAQA-verified Data Science identifier rather than the conflicting 97908 printed on the detailed prospectus page')
  assert.ok(spuDataScience?.note.includes('The detailed programme page instead prints 97908'),
    'SPU Data Science note must disclose the conflicting SAQA ID printed on the detailed programme page')
  assert.ok(spuDataScience?.note.includes('SAQA register identifies as the general Bachelor of Science'),
    'SPU Data Science note must explain that 97908 is the general Bachelor of Science qualification')
  assert.ok(spuDataScience?.requirements.some((requirement) =>
    requirement.anyOf.includes('maths') && requirement.min === 60),
    'SPU Data Science must require Mathematics at 60% (Level 5)')
  assert.ok(!spuDataScience?.requirements.some((requirement) => requirement.anyOf.includes('maths-lit')),
    'SPU Data Science must not accept Mathematical Literacy')
  const spuEnvironmental = spuCourses.find((course) => course.id === 'spu-bachelor-of-environmental-science-2026')
  assert.ok(spuEnvironmental?.minAps === 30 &&
    spuEnvironmental.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.min === 50) &&
    spuEnvironmental.requirements.some((requirement) => requirement.anyOf.includes('physical-sciences') && requirement.min === 50) &&
    spuEnvironmental.requirements.some((requirement) => requirement.anyOf.includes('life-sciences') && requirement.min === 50) &&
    !spuEnvironmental.requirements.some((requirement) => requirement.anyOf.includes('maths-lit')),
    'SPU Environmental Science must preserve its Level 4 Mathematics, Physical Sciences and Life Sciences conditions, with no Mathematical Literacy route')
  const spuIctMathsRoute = spuCourses.find((course) => course.id === 'spu-diploma-ict-applications-development-2026')
    ?.requirements.find((requirement) => requirement.anyOf.includes('maths-lit'))
  assert.deepEqual(spuIctMathsRoute?.minimumBySubject, { maths: 40, 'maths-lit': 60 },
    'SPU ICT diploma must preserve Mathematics Level 3 vs Mathematical Literacy Level 5')
  const spuMatches = matchesForUniversity(spu, highMarksPendingProfile)
  assert.equal(spuMatches.length, 13, 'All ten historical and three undated SPU programme references must appear in learner results')
  assert.ok(spuMatches.every((match) =>
    match.status === 'review' &&
    match.aps.total === 0 &&
    match.aps.max === 0 &&
    match.aps.counted.length === 0 &&
    match.apsShort === 0 &&
    match.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated')),
  ), 'Even uniformly high marks must not create an SPU score, points deficit or eligibility outcome')

  assert.equal(band8(100), 8, 'WSU/UKZN top band should award 8 points')
  assert.deepEqual([89, 90].map((mark) => band8(mark)), [7, 8],
    'The UKZN 8-point band begins at 90%, as stated in the prospectus prose')

  const ukznTopBandCourse = {
    id: 'test-ukzn-top-band-review',
    uni: 'ukzn',
    name: 'UKZN top-band source discrepancy test',
    faculty: 'Test',
    minAps: 51,
    requirements: [],
    careers: [],
  }
  const ukznTopBandMatch = evaluateCourse(ukznTopBandCourse, UNIVERSITY_MAP.ukzn, profile([
    ['english-fal', 90], ['sepedi-hl', 90], ['maths', 90],
    ['physical-sciences', 90], ['life-sciences', 90], ['geography', 90],
  ]))
  assert.equal(ukznTopBandMatch.aps.total, 48,
    'The estimate should follow the prospectus prose and award eight points per selected 90%+ subject')
  assert.ok(ukznTopBandMatch.aps.reviewNotes?.some((note) => note.includes('printed conversion table still places 80–100% in the 7-point row')),
    'A UKZN result using a 90%+ mark must explain the 2027 prospectus top-band discrepancy')
  assert.equal(ukznTopBandMatch.status, 'review',
    'A UKZN result affected by the conflicting top-band table must not be called a confirmed miss or qualification')
  const ukznMoreThanSeven = computeAps(UNIVERSITY_MAP.ukzn, profile([
    ['english-fal', 40], ['maths', 40], ['sepedi-hl', 50], ['physical-sciences', 100],
    ['life-sciences', 90], ['geography', 80], ['accounting', 70], ['business-studies', 60],
    ['life-orientation', 100],
  ]))
  assert.equal(ukznMoreThanSeven.counted.length, 6,
    'UKZN must count six subjects when more than seven NSC subjects have been entered')
  assert.ok(ukznMoreThanSeven.counted.some((item) => item.subject === 'english-fal') &&
    ukznMoreThanSeven.counted.some((item) => item.subject === 'maths'),
    'UKZN must reserve English and Mathematics/Maths Literacy in the six when more than seven subjects were taken')
  assert.ok(!ukznMoreThanSeven.counted.some((item) => item.subject === 'life-orientation'),
    'UKZN must exclude Life Orientation from the six-subject APS')
  assert.ok(!ukznMoreThanSeven.counted.some((item) => item.subject === 'sepedi-hl'),
    'UKZN must select the four best remaining subjects after reserving English and Mathematics in the more-than-seven case')
  assert.equal(ukznMoreThanSeven.total, 35,
    'UKZN more-than-seven selection must count English (3), Maths (3) and the four strongest other subjects (8+8+7+6), without extra-subject bonuses')
  assert.deepEqual([0,29,30,39,40,49,50,59,60,69,70,79,80,100].map((mark) => band7(mark)),
    [1,1,2,2,3,3,4,4,5,5,6,6,7,7],
    'UMP uses the standard seven-point achievement scale')
  assert.equal(band8(30), 2, '30% should enter the 30–39 band')
  assert.equal(band8(0), 1, '0% should enter the 0–29 band')
  assert.deepEqual([0,29,30,39,40,49,50,59,60,69,70,79,80,89,90,100].map(bandCut),
    [0,0,2,2,3,3,4,4,5,5,6,6,7,7,8,8],
    'CUT maps the published 30–100% bands correctly and provisionally assigns zero below the lowest published band')
  assert.deepEqual([0,29,30,39,40,49,50,59,60,69,70,79,80,89,90,100].map(bandUfs),
    [0,0,2,2,3,3,4,4,5,5,6,6,7,7,8,8],
    'UFS 2027 AP conversion must follow its official six-subject NSC table, including no points below 30% and 8 points from 90%')
  const ufsProfile = profile([
    ['english-fal',80], ['sepedi-hl',70], ['maths',90],
    ['physical-sciences',60], ['life-sciences',50], ['geography',30],
    ['accounting',90], ['life-orientation',59],
  ])
  const ufsAps = computeAps(UNIVERSITY_MAP.ufs, ufsProfile)
  assert.equal(ufsAps.total, 38,
    'UFS must count the six best academic subjects and award no LO point below 60%')
  assert.equal(ufsAps.max, 49, 'UFS maximum is six 8-point academic subjects plus one LO point')
  assert.equal(ufsAps.counted.length, 7,
    'UFS score must display six academic subjects plus the separate LO component')
  assert.ok(!ufsAps.counted.some((item) => item.subject === 'geography'),
    'UFS must select the six best academic subjects and exclude LO from the six')
  const ufsLoBoundary = computeAps(UNIVERSITY_MAP.ufs, profile([
    ['english-fal',80], ['sepedi-hl',70], ['maths',90],
    ['physical-sciences',60], ['life-sciences',50], ['geography',30],
    ['accounting',90], ['life-orientation',60],
  ]))
  assert.equal(ufsLoBoundary.total, 39,
    'UFS awards exactly one additional AP point at the 60% Life Orientation boundary')
  assert.deepEqual([0,29,30,39,40,49,50,59,60,69,70,79,80,99,100].map(bandUl),
    [1,1,2,2,3,3,4,4,5,5,6,6,7,7,7],
    'UL uses the published 2027 NSC achievement-level bands; 100 is provisionally held at the top score pending clarification')

  assert.deepEqual([0, 1, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 89, 90, 100].map(bandTut),
    [0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7, 7],
    'TUT must assign zero to 0–29%, then follow its published 30–39%=2 through 80–100%=7 bands')

  const tutBoundary = computeAps(UNIVERSITY_MAP.tut, profile([
    ['english-fal', 29], ['sepedi-hl', 30], ['maths', 40],
    ['physical-sciences', 50], ['life-sciences', 60], ['geography', 70],
    ['accounting', 80], ['life-orientation', 100],
  ]))
  assert.equal(tutBoundary.counted.length, 6,
    'TUT must leave a below-30% subject outside the six scored subjects')
  assert.ok(!tutBoundary.counted.some((item) => item.subject === 'english-fal'),
    'TUT must exclude an NSC Level 1 subject from the APS basket')
  assert.ok(tutBoundary.excluded.some((item) => item.subject === 'english-fal' && item.reason.includes('Level 1')),
    'TUT must explain that an excluded 0–29% mark is NSC Level 1')
  assert.ok(!tutBoundary.counted.some((item) => item.subject === 'life-orientation'),
    'TUT must exclude Life Orientation even when it is the learner profile maximum')
  assert.equal(tutBoundary.total, 27,
    'TUT 30%, 40%, 50%, 60%, 70% and 80% subject marks must total 27 points')
  assert.deepEqual([0,29,30,39,40,49,50,59,60,69,70,79,80,89,90,100].map(band8),
    [1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8],
    'WSU assigns 30% to Level 2 (2 points) despite the printed overlap between 00–30 and 30–39; confirm the edge with WSU')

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

  // The three worked examples printed in WSU's official 2027 Undergraduate
  // Information Brochure (APS Conversion Table and Example of APS Computation)
  // are used as golden regression fixtures for Category 1, Category 2 and the
  // Education-only Category 3 Life Orientation contribution.
  const wsuOfficialExampleOne = computeAps(UNIVERSITY_MAP.wsu, profile([
    ['english-fal', 55], ['isixhosa-hl', 60], ['maths-lit', 80],
    ['history', 62], ['geography', 55], ['economics', 91],
    ['life-orientation', 90],
  ]))
  assert.equal(wsuOfficialExampleOne.counted.filter((item) => item.category === 'category1')
    .reduce((sum, item) => sum + item.points, 0), 9,
    'WSU 2027 worked example 1 Category 1 must total 9 points')
  assert.equal(wsuOfficialExampleOne.counted.filter((item) => item.category === 'category2')
    .reduce((sum, item) => sum + item.points, 0), 24,
    'WSU 2027 worked example 1 Category 2 must total 24 points')
  assert.equal(wsuOfficialExampleOne.total, 33,
    'WSU 2027 official worked example 1 must reproduce the published total of 33')
  assert.equal(wsuOfficialExampleOne.counted.length, 6,
    'WSU 2027 worked example 1 must count exactly two language and four other subjects')
  assert.ok(!wsuOfficialExampleOne.counted.some((item) => item.subject === 'life-orientation'),
    'WSU 2027 worked example 1 must exclude Life Orientation from a non-Education APS')

  const wsuOfficialExampleTwo = computeAps(UNIVERSITY_MAP.wsu, profile([
    ['english-fal', 65], ['isixhosa-hl', 52], ['maths', 55],
    ['life-sciences', 50], ['geography', 70], ['accounting', 49],
    ['physical-sciences', 65], ['life-orientation', 85],
  ]), [], ['life-orientation'])
  assert.equal(wsuOfficialExampleTwo.counted.filter((item) => item.category === 'category1')
    .reduce((sum, item) => sum + item.points, 0), 9,
    'WSU 2027 worked example 2 Category 1 must total 9 points')
  assert.equal(wsuOfficialExampleTwo.counted.filter((item) => item.category === 'category2')
    .reduce((sum, item) => sum + item.points, 0), 19,
    'WSU 2027 worked example 2 Category 2 must total 19 points')
  assert.equal(wsuOfficialExampleTwo.counted.find((item) => item.category === 'category3')?.points, 7,
    'WSU 2027 worked example 2 must add 7 points for 85% Life Orientation as Category 3')
  assert.equal(wsuOfficialExampleTwo.total, 35,
    'WSU 2027 official worked example 2 must reproduce the published Education total of 35')
  assert.equal(wsuOfficialExampleTwo.max, 56,
    'WSU 2027 Education example must display the seven-subject 56-point maximum')
  assert.equal(wsuOfficialExampleTwo.counted.filter((item) => item.subject === 'life-orientation').length, 1,
    'WSU 2027 worked example 2 must count Life Orientation exactly once in Category 3')

  const wsuOfficialExampleThree = computeAps(UNIVERSITY_MAP.wsu, profile([
    ['english-fal', 40], ['isixhosa-hl', 62], ['maths', 59],
    ['life-sciences', 67], ['accounting', 80], ['physical-sciences', 55],
    ['life-orientation', 80],
  ]))
  assert.equal(wsuOfficialExampleThree.counted.filter((item) => item.category === 'category1')
    .reduce((sum, item) => sum + item.points, 0), 8,
    'WSU 2027 worked example 3 Category 1 must total 8 points')
  assert.equal(wsuOfficialExampleThree.counted.filter((item) => item.category === 'category2')
    .reduce((sum, item) => sum + item.points, 0), 20,
    'WSU 2027 worked example 3 Category 2 must total 20 points')
  assert.equal(wsuOfficialExampleThree.total, 28,
    'WSU 2027 official worked example 3 must reproduce the published total of 28')
  assert.equal(wsuOfficialExampleThree.counted.length, 6,
    'WSU 2027 worked example 3 must count six subjects and exclude Life Orientation')

  const wsuBoundaryAps = computeAps(UNIVERSITY_MAP.wsu, profile([
    ['english-hl', 30], ['sepedi-fal', 60], ['maths', 70],
    ['physical-sciences', 65], ['life-sciences', 55], ['geography', 50],
  ]))
  assert.ok(wsuBoundaryAps.counted.some((item) => item.subject === 'english-hl' && item.points === 2),
    'WSU currently interprets a 30% counted mark using the Level 2 row')
  assert.ok(wsuBoundaryAps.reviewNotes?.some((note) => note.includes('overlaps the Level 1 and Level 2 bands at exactly 30%')),
    'A WSU APS containing an exactly 30% counted mark must be flagged for confirmation')

  const wsuBoundaryCourse = {
    id: 'test-wsu-unresolved-30-boundary',
    uni: 'wsu',
    name: 'WSU unresolved 30 percent boundary test',
    faculty: 'Test',
    minAps: 26,
    requirements: [],
    careers: [],
  }
  const wsuBoundaryMatch = evaluateCourse(wsuBoundaryCourse, UNIVERSITY_MAP.wsu, profile([
    ['english-hl',30], ['sepedi-fal',60], ['maths',70],
    ['physical-sciences',65], ['life-sciences',55], ['geography',50],
  ]))
  assert.equal(wsuBoundaryMatch.aps.total, 26,
    'WSU test profile should provisionally score 26 using the Level 2 interpretation at exactly 30%')
  assert.equal(wsuBoundaryMatch.status, 'review',
    'WSU must not present a firm qualification where the overlapping 30% boundary may change the total')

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

  assert.ok(COURSES.filter((course) => course.uni === 'wsu' || course.uni === 'univen').every((course) => course.sourceYear === 2027),
    'Every WSU and UNIVEN programme record must carry the 2027 prospectus year')
  const wsuWithoutEnglish = computeAps(UNIVERSITY_MAP.wsu, profile([
    ['sepedi-hl',90],['setswana-fal',80],['maths',70],['physical-sciences',60],
    ['life-sciences',50],['accounting',40],['geography',30],['life-orientation',99],
  ]))
  assert.equal(wsuWithoutEnglish.counted.filter((item) => item.category === 'category1').length, 0,
    'WSU must not allocate Category 1 to non-English languages when English is missing')
  assert.equal(wsuWithoutEnglish.counted.filter((item) => item.category === 'category2').length, 4,
    'Without English, WSU must leave Category 1 incomplete and count only four Category 2 subjects')
  assert.ok(wsuWithoutEnglish.notes.some((note) => note.includes('English as one of the two counted language subjects')),
    'WSU should explain the missing English Category 1 subject')

  const wsuCivil = COURSES.find((course) => course.id === 'wsu-diploma-civil-engineering')
  const wsuMechanical = COURSES.find((course) => course.id === 'wsu-diploma-mechanical-engineering')
  const univenBsc = COURSES.find((course) => course.id === 'univen-bsc-computer-science')
  const univenNutrition = COURSES.find((course) => course.id === 'univen-bsc-nutrition')
  assert.ok(wsuCivil && wsuMechanical && univenBsc && univenNutrition, 'Audited WSU and UNIVEN programmes must exist')
  const techOnly = profile([
    ['english-hl',70],['sepedi-fal',60],['maths',70],['tech-sciences',70],
    ['life-sciences',60],['accounting',60],['geography',60],['economics',60],
  ])
  assert.equal(evaluateCourse(wsuCivil,UNIVERSITY_MAP.wsu,techOnly).status,'miss',
    'WSU Civil Engineering requires Physical Sciences, not Technical Sciences')
  assert.equal(evaluateCourse(wsuMechanical,UNIVERSITY_MAP.wsu,techOnly).status,'qualify',
    'WSU Mechanical Engineering retains its published Technical Sciences alternative')
  const univenTechnicalMatch = evaluateCourse(univenBsc,UNIVERSITY_MAP.univen,techOnly)
  assert.equal(univenTechnicalMatch.status,'review',
    'UNIVEN BSc Computer Science must be shown for institutional review because the official page lists a faculty-approved alternative')
  assert.ok(univenTechnicalMatch.gaps.some((gap) => gap.includes('Physical Sciences:')),
    'Technical Sciences must not silently satisfy the published Physical Sciences baseline')
  const agriculturalScienceSubstitution = profile([
    ['english-hl',70],['sepedi-fal',60],['maths',70],['physical-sciences',70],
    ['agricultural-sciences',60],['accounting',60],['geography',60],['economics',60],
  ])
  const univenAgriculturalMatch = evaluateCourse(univenBsc,UNIVERSITY_MAP.univen,agriculturalScienceSubstitution)
  assert.equal(univenAgriculturalMatch.status,'review',
    'UNIVEN BSc Science routes with a faculty-approved subject exception must remain under institutional review')
  assert.ok(univenAgriculturalMatch.gaps.some((gap) => gap.includes('Life Sciences:')),
    'Agricultural Sciences must not silently replace the published Life Sciences baseline')
  const agriAlt=profile([
    ['english-hl',70],['sepedi-fal',60],['maths',70],['agricultural-sciences',60],
    ['life-sciences',60],['accounting',60],['geography',60],['economics',60],
  ])
  assert.equal(evaluateCourse(univenNutrition,UNIVERSITY_MAP.univen,agriAlt).status,'qualify',
    'UNIVEN Nutrition retains Agricultural Sciences as the published alternative to Physical Sciences')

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
  const univenBoundaries = computeAps(UNIVERSITY_MAP.univen, profile([
    ['english-hl',100],['sepedi-fal',89],['maths',79],['physical-sciences',69],
    ['life-sciences',59],['accounting',49],['geography',39],['life-orientation',99],
  ]))
  assert.deepEqual(univenBoundaries.counted.map((item) => item.points),[10,8.9,7.9,6.9,5.9,4.9],
    'UNIVEN 2027 must score each included percentage continuously as percentage divided by ten')
  assert.ok(univenBoundaries.excluded.some((item) => item.subject === 'geography' && item.mark === 39),
    'UNIVEN must exclude selected marks below 40% from APS points')

  const univenFortyPercentBoundary = computeAps(UNIVERSITY_MAP.univen, profile([
    ['maths', 60], ['physical-sciences', 55], ['life-sciences', 50],
    ['accounting', 49], ['geography', 48], ['english-hl', 40],
    ['sepedi-fal', 39], ['life-orientation', 100],
  ]))
  assert.equal(univenFortyPercentBoundary.counted.find((item) => item.subject === 'english-hl')?.points, 4,
    'UNIVEN must award 4.0 APS points at exactly 40%')
  assert.ok(univenFortyPercentBoundary.excluded.some((item) => item.subject === 'sepedi-fal' && item.mark === 39),
    'UNIVEN must award no APS points at 39%, immediately below the 40% threshold')

  const univenBestSeven = computeAps(UNIVERSITY_MAP.univen, profile([
    ['maths', 90], ['physical-sciences', 80], ['life-sciences', 70],
    ['accounting', 60], ['geography', 50], ['english-hl', 40],
    ['sepedi-fal', 39], ['business-studies', 35], ['life-orientation', 100],
  ]))
  assert.equal(univenBestSeven.counted.length, 6,
    'UNIVEN must select only the seven highest non-LO subjects, then exclude a selected subject below 40% from scoring')
  assert.ok(univenBestSeven.excluded.some((item) => item.subject === 'sepedi-fal' && item.mark === 39 && item.reason.includes('below 40%')),
    'A below-40 subject inside the best seven must remain selected but contribute zero')
  assert.ok(univenBestSeven.excluded.some((item) => item.subject === 'business-studies' && item.mark === 35 && item.reason.includes('Outside the best seven')),
    'An eighth academic subject must not displace a higher selected subject')

  const reviewProfile = profile([
    ['english-hl', 70], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 60], ['accounting', 55], ['business-studies', 55],
    ['economics', 55], ['it', 55], ['geography', 50],
  ])
  const reviewedUnivenHrm = COURSES.find((course) => course.id === 'univen-bcom-human-resource-management')
  assert.ok(reviewedUnivenHrm?.admissionReview && reviewedUnivenHrm.programmeSourceUrl,
    'UNIVEN HRM source conflict must have a review explanation and official programme link')
  assert.deepEqual(reviewedUnivenHrm.requirements[1].anyOf,
    ['accounting', 'business-studies', 'economics', 'it', 'maths'],
    'Retain the 2027 prospectus HRM subject basket until UNIVEN resolves the current-page conflict')
  const hrmReview = evaluateCourse(reviewedUnivenHrm, UNIVERSITY_MAP.univen, reviewProfile)
  assert.equal(hrmReview.status, 'review', 'An official-source conflict must never appear as a confirmed HRM match')
  assert.equal(hrmReview.apsShort, 0, 'The review test profile meets the prospectus APS threshold')
  assert.equal(hrmReview.gaps.length, 0, 'The review test profile meets the encoded 2027 HRM subject and endorsement minima')

  const reviewedScienceProgrammes = [
    ['univen-bsc-computer-science', 'MNBBSP'],
    ['univen-bsc-botany-zoology', 'MNBBSO'],
    ['univen-bsc-mathematics-physics', 'MNBBSH'],
  ]
  for (const [id, programmeCode] of reviewedScienceProgrammes) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course?.admissionReview && course.programmeSourceUrl,
      id + ' must disclose the official faculty-approved alternative and link its programme page')
    assert.equal(course.programmeCode, programmeCode, id + ' should carry the published qualification code')
    const match = evaluateCourse(course, UNIVERSITY_MAP.univen, reviewProfile)
    assert.equal(match.status, 'review', id + ' must not be shown as a confirmed match while faculty-approved alternatives are unspecified')
    assert.equal(match.apsShort, 0, id + ' test profile meets the published APS threshold')
    assert.equal(match.gaps.length, 0, id + ' test profile meets the published subject baseline')
  }

  const passingWsuProfile = profile([
    ['english-hl', 60],
    ['sepedi-fal', 55],
    ['maths', 70],
    ['physical-sciences', 60],
    ['life-sciences', 55],
    ['accounting', 50],
  ])
  assert.equal(evaluateCourse(wsuCourse, UNIVERSITY_MAP.wsu, passingWsuProfile).status, 'qualify',
    'A complete WSU profile meeting the four-subject bachelor endorsement should pass this test case')
  const wsuDiploma = {...wsuCourse,nscEndorsement:'diploma'}
  const belowEnglish = evaluateCourse(wsuDiploma,UNIVERSITY_MAP.wsu,profile([
    ['english-hl',29],['sepedi-fal',40],['maths',40],['physical-sciences',40],['life-sciences',40],['accounting',40],
  ]))
  assert.equal(belowEnglish.status,'miss','WSU diploma entry must separately enforce the 30% English minimum')
  assert.ok(belowEnglish.gaps.some((gap) => gap.includes('at least 30% in English')),
    'WSU should explain when the general English minimum is not met')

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
  const lowApsUniven = evaluateCourse({...passingUnivenCourse,minAps:26},UNIVERSITY_MAP.univen,profile([
    ['english-hl',50],['sepedi-fal',50],['maths',50],['physical-sciences',50],
    ['life-sciences',39],['accounting',39],['geography',39],
  ]))
  assert.equal(lowApsUniven.status,'miss','UNIVEN general degree admission must enforce the 26-point minimum APS')
  assert.ok(lowApsUniven.gaps.some((gap) => gap.includes('UNIVEN APS 20 vs 26 needed')),
    'UNIVEN should explain when the general 26-point APS minimum is not met')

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
  assert.equal(evaluateCourse(mathsRequiredCourse, UNIVERSITY_MAP.wsu, invalidMarkProfile).status, 'review',
    'An out-of-range mark must pause course matching rather than produce an eligibility result')
  assert.ok(getProfileInputIssue(invalidMarkProfile)?.includes('Mathematics must be entered as a percentage from 0 to 100'),
    'Out-of-range marks must produce a clear correction instruction')
  const invalidWitsAps = computeAps(UNIVERSITY_MAP.wits, invalidMarkProfile)
  assert.equal(invalidWitsAps.total, 0, 'An invalid profile must not produce a partial Wits score')
  assert.equal(invalidWitsAps.max, 0, 'An invalid profile must not display a score maximum')
  const activeUniversities = Object.values(UNIVERSITY_MAP).filter((university) => university.method !== 'pending')
  for (const university of activeUniversities) {
    const invalidAps = computeAps(university, invalidMarkProfile)
    assert.equal(invalidAps.total, 0, `${university.short} must not produce a partial score from an invalid mark profile`)
    assert.equal(invalidAps.max, 0, `${university.short} must hide its score maximum until the profile is corrected`)
    const invalidMatches = matchesForUniversity(university, invalidMarkProfile)
    assert.ok(invalidMatches.every((match) =>
      match.status === 'review' &&
      match.aps.total === 0 &&
      match.apsShort === 0 &&
      match.gaps.some((gap) => gap.includes('must be entered as a percentage from 0 to 100')),
    ), `${university.short} must pause all course eligibility outcomes while a mark is out of range`)
  }
  const invalidMarksChat = getReply('What do I qualify for?', {
    profile: invalidMarkProfile,
    selectedUnis: [UNIVERSITY_MAP.wits],
  })
  assert.ok(invalidMarksChat.text.includes('can’t safely interpret your APS') &&
    invalidMarksChat.text.includes('0 to 100'),
  'The Guide must pause mark-based advice and tell learners to correct invalid marks')
  const invalidMarksImprovementChat = getReply('How do I improve my Wits APS?', {
    profile: invalidMarkProfile,
    selectedUnis: [UNIVERSITY_MAP.wits],
  })
  assert.ok(invalidMarksImprovementChat.text.includes('Correct that entry first'),
    'The Guide must not give subject-improvement recommendations from an invalid profile')
  const invalidMarksTvetChat = getReply('Tell me about TVET colleges', {
    profile: invalidMarkProfile,
    selectedUnis: [UNIVERSITY_MAP.wits],
  })
  assert.ok(invalidMarksTvetChat.text.includes('TVET is a practical post-school route'),
    'Non-APS TVET guidance must remain available when APS inputs need correction')

  const duplicateMarkProfile = profile([
    ['english-hl', 80], ['sepedi-fal', 70], ['maths', 80], ['maths', 60],
    ['physical-sciences', 70], ['life-sciences', 65], ['accounting', 60],
    ['geography', 55], ['life-orientation', 70],
  ])
  assert.ok(getProfileInputIssue(duplicateMarkProfile)?.includes('Mathematics appears more than once'),
    'Repeated subject rows must be identified before calculating an APS')
  const duplicateWitsAps = computeAps(UNIVERSITY_MAP.wits, duplicateMarkProfile)
  assert.equal(duplicateWitsAps.total, 0, 'Duplicate subjects must not inflate the Wits seven-subject APS')
  assert.equal(duplicateWitsAps.max, 0, 'Duplicate subjects must pause the advertised Wits APS maximum')
  for (const universityId of ['uwc', 'maties', 'standard7', 'standard8']) {
    const university = universityId === 'standard7'
      ? UNIVERSITY_MAP.up
      : universityId === 'standard8'
        ? UNIVERSITY_MAP.ukzn
        : UNIVERSITY_MAP[universityId]
    const duplicateAps = computeAps(university, duplicateMarkProfile)
    assert.equal(duplicateAps.total, 0, `Duplicate subjects must block the ${university.short} APS`)
    assert.equal(duplicateAps.max, 0, `Duplicate subjects must hide the ${university.short} score maximum`)
  }
  const duplicateMatch = evaluateCourse(mathsRequiredCourse, UNIVERSITY_MAP.wits, duplicateMarkProfile)
  assert.equal(duplicateMatch.status, 'review', 'Duplicate subjects must block a course eligibility outcome')
  assert.equal(duplicateMatch.aps.total, 0, 'Duplicate-subject course matching must not retain an inflated APS')
  assert.ok(duplicateMatch.gaps.some((gap) => gap.includes('Mathematics appears more than once')),
    'Course results must tell learners which duplicated subject to correct')

  assert.equal(getProfileInputIssue(profile([['english-hl', 0], ['maths', 0]])), null,
    'A genuine 0% is a valid mark and must not be mistaken for an empty or invalid field')
  const unknownSubjectProfile = profile([
    ['english-hl', 80], ['sepedi-fal', 70], ['invented-subject', 90],
  ])
  assert.ok(getProfileInputIssue(unknownSubjectProfile)?.includes('not a recognised Bokamoso subject'),
    'An unrecognised subject key must be corrected instead of being counted as an eligible school subject')
  const unknownSubjectAps = computeAps(UNIVERSITY_MAP.uj, unknownSubjectProfile)
  assert.equal(unknownSubjectAps.total, 0,
    'An unrecognised subject must not contribute points to a standard university APS')
  assert.equal(unknownSubjectAps.max, 0,
    'An unrecognised subject must pause the standard university APS maximum')
  const unlistedAdvancedProgrammeProfile = profile([
    ['english-hl', 80], ['maths', 70], ['ap-unlisted', 95],
  ])
  assert.ok(getProfileInputIssue(unlistedAdvancedProgrammeProfile)?.includes('not a recognised Bokamoso subject'),
    'Only explicitly supported Advanced Programme subject keys may be accepted as excluded profile entries')

  const ulProfile = profile([
    ['english-hl', 70], ['maths', 80], ['physical-sciences', 70],
    ['life-sciences', 65], ['accounting', 60], ['geography', 55],
    ['sepedi-fal', 50], ['life-orientation', 50],
  ])
  const ulUniversity = UNIVERSITY_MAP.ul
  assert.match(ulUniversity.methodNote, /separate table titled APS Conversion Table for Non-NSC examinations/)
  assert.match(ulUniversity.methodNote, /not the general NSC APS table/,
    'UL must not apply the separate non-NSC conversion table’s NSC 8 equivalence to ordinary NSC marks')
  const ulPhysicalSciences = COURSES.find((course) => course.id === 'ul-bsc-physical-sciences')
  const ulMedicine = COURSES.find((course) => course.id === 'ul-mbchb')
  assert.ok(ulPhysicalSciences && ulMedicine, 'UL 2027 science and medicine programme records must exist')
  const ulAps = computeAps(ulUniversity, ulProfile, [['english-hl'], ['maths'], ['physical-sciences']])
  assert.equal(ulAps.counted.length, 6, 'UL must count six recognised subjects')
  assert.equal(ulAps.counted.some((item) => item.subject === 'life-orientation'), false, 'UL must exclude Life Orientation from APS')
  assert.ok(ulAps.counted.some((item) => item.subject === 'physical-sciences'), 'UL must force programme-required subjects into the six-subject calculation')
  assert.equal(ulAps.total, 33, 'UL APS should add the achievement levels for the six counted subjects')
  assert.equal(evaluateCourse(ulPhysicalSciences, ulUniversity, ulProfile).status, 'qualify',
    'UL Physical Sciences stream should pass when faculty minima, six-subject APS and UL general NSC rules are met')

  const ulHundredProfile = profile([
    ['english-hl',100], ['maths',90], ['physical-sciences',80],
    ['life-sciences',70], ['accounting',60], ['geography',50], ['life-orientation',50],
  ])
  const ulHundred = computeAps(ulUniversity, ulHundredProfile, [['english-hl'], ['maths'], ['physical-sciences']])
  assert.equal(ulHundred.total, 36, 'UL provisionally scores a selected 100% as 7 within the top band')
  assert.ok(ulHundred.reviewNotes?.some((note) => note.includes('does not state how exactly 100% is treated')),
    'A selected 100% must create an explicit institutional-review note')
  const ulHundredMatch = evaluateCourse(ulPhysicalSciences, ulUniversity, ulHundredProfile)
  assert.equal(ulHundredMatch.status, 'review', 'UL results with a selected 100% must never be presented as fully confirmed')

  const ulHundredBoundaryCourse = {
    id: 'test-ul-unpublished-100-boundary',
    uni: 'ul',
    name: 'UL unpublished 100 percent boundary test',
    faculty: 'Test',
    minAps: 37,
    requirements: [],
    careers: [],
  }
  const ulHundredBoundaryMatch = evaluateCourse(ulHundredBoundaryCourse, ulUniversity, ulHundredProfile)
  assert.equal(ulHundredBoundaryMatch.aps.total, 36,
    'UL should keep the provisional general NSC 80–99% score for exactly 100% pending confirmation')
  assert.equal(ulHundredBoundaryMatch.status, 'review',
    'UL must not show a firm miss where the unspecified 100% band could change the APS result')

  const ulMissingLO = evaluateCourse(ulPhysicalSciences, ulUniversity, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',65], ['accounting',60], ['geography',55],
  ]))
  assert.equal(ulMissingLO.status, 'miss', 'UL general admission must require a Life Orientation mark')
  assert.ok(ulMissingLO.gaps.some((gap) => gap.includes('at least 40% in Life Orientation')),
    'UL should explain its separate Life Orientation minimum')
  const ulLowLO = evaluateCourse(ulPhysicalSciences, ulUniversity, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',65], ['accounting',60], ['geography',55], ['life-orientation',39],
  ]))
  assert.equal(ulLowLO.status, 'miss', 'UL general admission must enforce the 40% Life Orientation minimum')
  assert.ok(ulLowLO.gaps.some((gap) => gap.includes('at least 40% in Life Orientation')),
    'UL should explain when the Life Orientation mark is below its general minimum')

  const ulFailGeneralNsc = evaluateCourse(ulPhysicalSciences, ulUniversity, profile([
    ['english-hl',50], ['maths',60], ['physical-sciences',60],
    ['life-sciences',40], ['accounting',40], ['geography',39], ['life-orientation',40],
  ]))
  assert.equal(ulFailGeneralNsc.status, 'miss', 'UL degree entry must require four recognised 20-credit subjects at 50% or higher')

  assert.equal(COURSES.filter((course) => course.uni === 'ul').length, 28,
    'UL starter programme catalogue should contain the 28 prospectus-backed degree/ECP records')
  assert.equal(ulMedicine.admissionReview !== undefined, true,
    'Health programmes must disclose that the prospectus does not name the permitted additional-subject group')

  const ump = UNIVERSITY_MAP.ump
  const umpProfile = profile([
    ['english-hl',65], ['sepedi-fal',55], ['maths',45], ['life-orientation',55],
    ['geography',60], ['life-sciences',55], ['accounting',50],
  ])
  assert.equal(ump.method, 'pending',
    'UMP must remain pending because the only explicit LO-halving rule found is programme-specific and the general evidence is for 2026')
  assert.equal(ump.max, 0, 'UMP must not expose a provisional university-wide score maximum')
  assert.match(ump.methodNote, /Foundation Phase BEd page publishes a seven-point table/,
    'UMP learner guidance must preserve the complete BEd-only seven-point conversion')
  assert.match(ump.methodNote, /current Higher Certificate ICT User Support page publishes APS 20/,
    'UMP learner guidance must preserve the additional current Higher Certificate programme evidence')
  assert.match(ump.methodNote, /programme-specific rule cannot safely be generalised/,
    'UMP learner guidance must not generalise the BEd-only LO weighting rule')
  const umpAps = computeAps(ump, umpProfile)
  assert.equal(umpAps.total, 0, 'UMP must return no provisional total while its current-intake method is unresolved')
  assert.equal(umpAps.max, 0, 'UMP must return no provisional maximum while its current-intake method is unresolved')
  assert.equal(umpAps.counted.length, 0, 'UMP must not count learner subjects under an unverified method')
  const umpBEd = COURSES.find((course) => course.id === 'ump-bed-foundation-phase')
  const umpDiploma = COURSES.find((course) => course.id === 'ump-diploma-ict-applications-development')
  const umpForestry = COURSES.find((course) => course.id === 'ump-bsc-forestry')
  const umpEnvironment = COURSES.find((course) => course.id === 'ump-bsc-environmental-sciences')
  const umpBAdmin = COURSES.find((course) => course.id === 'ump-badmin')
  const umpBICT = COURSES.find((course) => course.id === 'ump-bachelor-information-communication-technology')
  const umpHcert = COURSES.find((course) => course.id === 'ump-higher-certificate-ict-user-support')
  const umpCourses = [umpBEd, umpDiploma, umpForestry, umpEnvironment, umpBAdmin, umpBICT, umpHcert]
  assert.ok(umpCourses.every(Boolean),
    'UMP BEd, ICT diploma and BICT, Forestry, Environmental Science and BAdmin routes must be recorded')
  assert.equal(umpCourses.length, 7, 'UMP catalogue must retain six 2026 references plus one current undated Higher Certificate ICT lead')
  for (const course of umpCourses) {
    const match = evaluateCourse(course, ump, umpProfile)
    assert.equal(match.status, 'review',
      `UMP ${course.name} must remain review-only while the current-intake APS method is unresolved`)
    assert.equal(match.aps.total, 0, `UMP ${course.name} must not expose a learner APS total`)
    assert.equal(match.aps.max, 0, `UMP ${course.name} must not expose a provisional score maximum`)
    assert.equal(match.aps.counted.length, 0, `UMP ${course.name} must not expose counted subjects`)
  }
  assert.ok(umpBEd.sourceYear === 2026,
    'UMP Foundation Phase BEd formula evidence must remain explicitly tied to its 2026 source year')
  assert.ok(umpBEd.note.includes('APS 26') && umpBEd.note.includes('Mathematical Literacy'),
    'UMP BEd programme thresholds must remain as source reference data even while the general calculator is disabled')
  assert.ok(umpHcert && umpHcert.sourceYear === undefined &&
    umpHcert.programmeSourceLabel?.includes('intake year not stated'),
    'UMP Higher Certificate ICT must remain a current undated official-page lead rather than a falsely year-stamped 2027 route')
  assert.equal(umpHcert.minAps, 20,
    'UMP Higher Certificate ICT must preserve its Mathematics-route APS threshold of 20')
  assert.deepEqual(umpHcert.minApsBySubject, { maths: 20, 'maths-lit': 22 },
    'UMP Higher Certificate ICT must preserve its different Mathematical Literacy APS threshold of 22')
  assert.ok(umpHcert.requirements.some((requirement) =>
    requirement.anyOf.includes('english-hl') && requirement.anyOf.includes('english-fal') && requirement.min === 50,
  ), 'UMP Higher Certificate ICT must preserve English at Level 4')
  assert.ok(umpHcert.requirements.some((requirement) =>
    requirement.minSubjects === 3 && requirement.min === 30 && requirement.label.includes('three content subjects'),
  ), 'UMP Higher Certificate ICT must preserve three additional content subjects at Level 2')
  assert.deepEqual(umpHcert.campuses, ['Mbombela Campus', 'Siyabuswa Campus'],
    'UMP Higher Certificate ICT must preserve both campuses shown on the official programme page')
  assert.ok(umpHcert.note.includes('one-year, full-time') && umpHcert.note.includes('120-credit'),
    'UMP Higher Certificate ICT must preserve its published duration and credit total')
  const umpHcertOtherSubjects = umpHcert.requirements.find((requirement) =>
    requirement.minSubjects === 3 && requirement.label.includes('three content subjects'),
  )
  assert.ok(umpHcertOtherSubjects?.anyOf.includes('sepedi-fal') &&
    umpHcertOtherSubjects.anyOf.includes('afrikaans-hl') &&
    !umpHcertOtherSubjects.anyOf.includes('english-hl') &&
    !umpHcertOtherSubjects.anyOf.includes('life-orientation'),
    'UMP Higher Certificate content-subject group must allow a second language but exclude the separately required English and LO')
  const umpHcertMatch = evaluateCourse(umpHcert, ump, umpProfile)
  assert.equal(umpHcertMatch.status, 'review',
    'UMP Higher Certificate ICT must remain review-only while the institution-wide method is pending')
  assert.equal(umpHcertMatch.aps.total, 0,
    'UMP Higher Certificate ICT must not turn its published programme threshold into a calculated learner APS')
  assert.equal(umpHcertMatch.aps.max, 0,
    'UMP Higher Certificate ICT must not expose a provisional scoring maximum')
  assert.equal(umpHcertMatch.apsShort, 0,
    'UMP Higher Certificate ICT must not generate a points deficit while the scoring method is unresolved')
  assert.ok(umpDiploma.note.includes('Technical Mathematics') && umpDiploma.note.includes('confirmation'),
    'UMP ICT Technical Mathematics alternative must retain its explicit institutional-confirmation caveat')


  const cut = UNIVERSITY_MAP.cut
  const cutAps = computeAps(cut, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',50],
    ['business-studies',100], ['life-orientation',25],
  ]))
  assert.equal(cutAps.counted.filter((item) => item.subject !== 'life-orientation').length, 6,
    'CUT must count the best six academic subjects and keep LO outside those six')
  assert.equal(cutAps.counted.find((item) => item.subject === 'life-orientation')?.points, 1,
    'CUT awards the additional LO point regardless of the entered percentage')
  assert.equal(cutAps.total, 38, 'CUT should total the six highest academic scores plus one LO point')
  assert.equal(cutAps.max, 49, 'CUT maximum is six 8-point subjects plus one LO point')
  const cutBelowThirty = computeAps(cut, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',29],
    ['life-orientation',50],
  ]))
  assert.ok(cutBelowThirty.reviewNotes?.some((note) => note.includes('does not state the points')),
    'A selected subject below 30% must be flagged because CUT does not publish that band')

  const cutBelowBandCourse = {
    id: 'test-cut-unpublished-lower-band',
    uni: 'cut',
    name: 'CUT unpublished lower-band review test',
    faculty: 'Test',
    minAps: 31,
    requirements: [],
    careers: [],
  }
  const cutBelowBandMatch = evaluateCourse(cutBelowBandCourse, cut, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',29],
    ['life-orientation',50],
  ]))
  assert.equal(cutBelowBandMatch.aps.total, 30,
    'CUT test profile should provisionally score 30 with an unpublished 29% band assigned zero')
  assert.equal(cutBelowBandMatch.status, 'review',
    'CUT must not show a firm APS miss when its unpublished below-30 band could change the score')
  const cutDeanDiscretionCourse = {
    id: 'test-cut-dean-discretion',
    uni: 'cut',
    name: 'CUT Dean discretion review test',
    faculty: 'Test',
    minAps: 33,
    requirements: [],
    careers: [],
  }
  const cutDeanDiscretionMatch = evaluateCourse(cutDeanDiscretionCourse, cut, profile([
    ['english-fal',45], ['maths',90], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',50],
    ['life-orientation',70],
  ]))
  assert.equal(cutDeanDiscretionMatch.aps.total, 32,
    'CUT discretionary English profile should show its provisional points total')
  assert.equal(cutDeanDiscretionMatch.status, 'review',
    'CUT Dean discretion must not become a firm rejection when English is in its published individual-consideration range')

  const cutEngineering = COURSES.find((course) => course.id === 'cut-beng-tech-mechanical')
  const cutDiplomaElectrical = COURSES.find((course) => course.id === 'cut-diploma-eng-tech-electrical')
  const cutNetworking = COURSES.find((course) => course.id === 'cut-diploma-computer-networking')
  const cutItEcp = COURSES.find((course) => course.id === 'cut-diploma-information-technology-ecp')
  const cutNetworkingEcp = COURSES.find((course) => course.id === 'cut-diploma-computer-networking-ecp')
  const cutRadiography = COURSES.find((course) => course.id === 'cut-bachelor-radiography-diagnostics')
  assert.ok(cutEngineering && cutDiplomaElectrical && cutNetworking && cutItEcp && cutNetworkingEcp && cutRadiography,
    'CUT engineering, IT, ECP and Radiography routes must be recorded')
  const cutEngineeringProfile = profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',50],
    ['business-studies',100], ['life-orientation',70],
  ])
  assert.equal(evaluateCourse(cutEngineering, cut, cutEngineeringProfile).status, 'qualify',
    'CUT Mechanical BEngTech should pass when APS, Maths, Physical Sciences and NSC endorsement minima are met')
  assert.equal(evaluateCourse(cutEngineering, cut, profile([
    ['english-hl',70], ['maths-lit',99], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',50], ['life-orientation',70],
  ])).status, 'miss',
    'CUT engineering must not accept Mathematical Literacy in place of Mathematics')
  const cutEnglishDiscretion = evaluateCourse(cutEngineering, cut, profile([
    ['english-hl',45], ['maths',90], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',50], ['life-orientation',70],
  ]))
  assert.equal(cutEnglishDiscretion.status, 'review',
    'CUT English at 40–49% with 27+ points must be escalated for discretionary review')
  assert.ok(cutEnglishDiscretion.aps.reviewNotes?.some((note) => note.includes('Faculty Dean’s discretion')),
    'CUT English discretion must be explained to the learner')
  const cutDiplomaProfile = profile([
    ['english-hl',60], ['maths',70], ['physical-sciences',60],
    ['life-sciences',50], ['accounting',50], ['geography',50], ['life-orientation',40],
  ])
  assert.equal(evaluateCourse(cutDiplomaElectrical, cut, cutDiplomaProfile).status, 'qualify',
    'CUT Electrical Engineering Diploma should apply the 27-point and programme subject minima')
  const cutNetworkingMathLit = profile([
    ['english-hl',60], ['maths-lit',60], ['physical-sciences',50],
    ['life-sciences',50], ['accounting',50], ['geography',50], ['life-orientation',40],
  ])
  assert.equal(evaluateCourse(cutNetworking, cut, cutNetworkingMathLit).status, 'qualify',
    'CUT Computer Networking must accept the published Mathematical Literacy 60% route')
  const cutNetworkingItOnly = evaluateCourse(cutNetworking, cut, profile([
    ['english-hl',70], ['it',60], ['physical-sciences',50],
    ['life-sciences',50], ['accounting',50], ['geography',50], ['life-orientation',40],
  ]))
  assert.equal(cutNetworkingItOnly.status, 'review',
    'A CAPS IT mark mapped to CUT’s Computer Science alternative must be confirmed')
  assert.ok(cutNetworkingItOnly.aps.reviewNotes?.some((note) => note.includes('maps the CAPS Information Technology')),
    'The IT-to-Computer-Science mapping must be visible')
  const cutEcpProfile = profile([
    ['english-hl',60], ['maths',40], ['physical-sciences',40],
    ['life-sciences',50], ['accounting',50], ['geography',50], ['life-orientation',50],
  ])
  const cutEcpMatch = evaluateCourse(cutItEcp, cut, cutEcpProfile)
  assert.ok(cutEcpMatch.aps.total >= 22 && cutEcpMatch.aps.total <= 26,
    'CUT ECP regression profile must fall inside the published 22–26 selection-test band')
  assert.equal(cutEcpMatch.status, 'review',
    'CUT IT ECP must remain in review because 22–26 scores require the 2026 Calendar selection-test pathway')
  const cutEcpLowLO = evaluateCourse(cutItEcp, cut, profile([
    ['english-hl',60], ['maths',40], ['physical-sciences',40],
    ['life-sciences',50], ['accounting',50], ['geography',50], ['life-orientation',40],
  ]))
  assert.ok(cutEcpLowLO.aps.total >= 22 && cutEcpLowLO.aps.total <= 26,
    'CUT low-LO regression profile must remain inside the selection-test score range')
  assert.equal(cutEcpLowLO.status, 'miss',
    'CUT must not let a selection-test review override a known Life Orientation mark below the 50% requirement')
  assert.equal(evaluateCourse(cutItEcp, cut, cutEngineeringProfile).status, 'miss',
    'CUT ECP must reject a score above its published 22–26 eligibility range')
  const cutNetworkingEcpMatch = evaluateCourse(cutNetworkingEcp, cut, cutEcpProfile)
  assert.ok(cutNetworkingEcpMatch.aps.total >= 22 && cutNetworkingEcpMatch.aps.total <= 26,
    'CUT Computer Networking ECP must use the 22–26 selection-test range')
  assert.equal(cutNetworkingEcpMatch.status, 'review',
    'CUT Computer Networking ECP must remain in review because 22–26 scores require the 2026 Calendar selection-test pathway')
  const cutNscOnlyCourse = {
    id: 'test-cut-nsc-endorsement',
    uni: 'cut',
    name: 'CUT NSC endorsement test',
    faculty: 'Test',
    minAps: 0,
    requirements: [],
    careers: [],
    nscEndorsement: 'diploma',
  }
  const cutOneFail = evaluateCourse(cutNscOnlyCourse, cut, profile([
    ['english-hl',60], ['maths',60], ['physical-sciences',50],
    ['geography',25], ['life-sciences',50], ['accounting',50], ['life-orientation',40],
  ]))
  assert.equal(cutOneFail.status, 'review',
    'One failed subject can meet the six-of-seven NSC endorsement threshold, but a below-30 APS band still requires source confirmation')
  assert.ok(!cutOneFail.gaps.some((gap) => gap.includes('at least 6 of the 7 subjects')),
    'Exactly one failed subject must not violate CUT’s six-of-seven endorsement rule')
  const cutTwoFails = evaluateCourse(cutNscOnlyCourse, cut, profile([
    ['english-hl',60], ['maths',60], ['physical-sciences',60],
    ['geography',25], ['life-sciences',25], ['accounting',50], ['life-orientation',40],
  ]))
  assert.equal(cutTwoFails.status, 'miss',
    'CUT diploma entry must reject a profile with only five passes among its seven counted subjects')
  assert.ok(cutTwoFails.gaps.some((gap) => gap.includes('at least 6 of the 7 subjects')),
    'CUT should explain the six-of-seven NSC pass requirement')
  const cutRadiographyMatch = evaluateCourse(cutRadiography, cut, profile([
    ['english-hl',70], ['maths',70], ['physical-sciences',60],
    ['life-sciences',60], ['accounting',60], ['geography',50], ['life-orientation',40],
  ]))
  assert.equal(cutRadiographyMatch.status, 'qualify',
    'CUT Radiography should check its 30-point minimum and programme-specific subject thresholds')
  assert.equal(COURSES.filter((course) => course.uni === 'cut').length, 9,
    'CUT starter catalogue should contain nine mainstream and extended-curriculum programme routes')


  const cput = UNIVERSITY_MAP.cput
  assert.equal(cput.method, 'cput', 'CPUT must use its institution-specific programme-method calculator')
  const cputMethod1Profile = profile([
    ['english-hl',57], ['maths',55], ['physical-sciences',50],
    ['life-sciences',54], ['geography',43], ['accounting',45],
    ['life-orientation',100], ['ap-maths',99],
  ])
  const cputMethod1 = computeAps(cput, cputMethod1Profile, [], [], 'method1')
  assert.equal(cputMethod1.total, 30.4, 'CPUT Method 1 must add the six percentages and divide by 10')
  assert.equal(cputMethod1.max, 60, 'CPUT Method 1 maximum is 60')
  assert.equal(cputMethod1.counted.length, 6, 'CPUT Method 1 must count six eligible subjects')
  assert.ok(!cputMethod1.counted.some((item) => item.subject === 'life-orientation' || item.subject === 'ap-maths'),
    'CPUT Method 1 must exclude Life Orientation and Advanced Programme subjects')
  assert.ok(cputMethod1.excluded.some((item) => item.subject === 'life-orientation'),
    'CPUT should explain that Life Orientation is excluded')

  const cputMethod2Profile = profile([
    ['english-hl',57], ['maths',55], ['physical-sciences',50], ['accounting',54],
  ])
  const cputMethod2 = computeAps(cput, cputMethod2Profile, [], [], 'method2')
  assert.equal(cputMethod2.total, 32.1, 'CPUT Method 2 must double Mathematics and Physical Sciences')
  assert.equal(cputMethod2.max, 60, 'CPUT Method 2 maximum is 60')
  assert.equal(cputMethod2.counted.find((item) => item.subject === 'maths')?.weight, 2,
    'CPUT Method 2 must weight Mathematics twice')
  assert.equal(cputMethod2.counted.find((item) => item.subject === 'physical-sciences')?.weight, 2,
    'CPUT Method 2 must weight Physical Sciences twice')

  const cputMethod3Profile = profile([
    ['english-hl',57], ['maths',55], ['accounting',62],
    ['geography',54], ['life-sciences',48], ['business-studies',65],
  ])
  const cputMethod3 = computeAps(cput, cputMethod3Profile, [], [], 'method3')
  assert.equal(cputMethod3.total, 45.8, 'CPUT Method 3 must double Mathematics and Accounting')
  assert.equal(cputMethod3.max, 80, 'CPUT Method 3 maximum is 80')
  assert.equal(cputMethod3.counted.length, 6, 'CPUT Method 3 must count English, Maths, Accounting and three others')

  const cputMechanical = COURSES.find((course) => course.id === 'cput-diploma-mechanical-engineering')
  const cputApplications = COURSES.find((course) => course.id === 'cput-diploma-applications-development')
  const cputAccountancy = COURSES.find((course) => course.id === 'cput-diploma-accountancy')
  const cputAccountancyEcp = COURSES.find((course) => course.id === 'cput-diploma-accountancy-extended')
  assert.ok(cputMechanical && cputApplications && cputAccountancy && cputAccountancyEcp,
    'CPUT programme catalogue must include Mechanical Engineering, Applications Development and both Accountancy routes')
  const cputMechanicalMatch = evaluateCourse(cputMechanical, cput, cputMethod2Profile)
  assert.equal(cputMechanicalMatch.aps.formulaMethod, 'method2',
    'CPUT matching must calculate the formula attached to the individual programme')
  assert.equal(cputMechanicalMatch.aps.total, 32.1, 'Mechanical Engineering must use the Method 2 result, not the general Method 1 preview')
  assert.equal(cputMechanicalMatch.status, 'qualify',
    'CPUT Mechanical Engineering must pass when Method 2 APS and the three NSC subject requirements are met')

  const cputMathLitProfile = profile([
    ['english-hl',60], ['maths-lit',60], ['accounting',65],
    ['life-sciences',60], ['geography',60], ['business-studies',55],
  ])
  const cputMathLitMatch = evaluateCourse(cputApplications, cput, cputMathLitProfile)
  assert.equal(cputMathLitMatch.requiredAps, 30,
    'CPUT Applications Development must select the higher published APS when the Maths Literacy route is used')
  assert.equal(cputMathLitMatch.aps.formulaMethod, 'method1',
    'CPUT Applications Development must use Method 1')

  const cputMissingCore = evaluateCourse(cputMechanical, cput, profile([
    ['english-hl',70], ['physical-sciences',70], ['accounting',70],
    ['geography',70], ['life-sciences',70],
  ]))
  assert.equal(cputMissingCore.status, 'review',
    'A five-mark profile missing CPUT Method 2 Mathematics is still incomplete and must not be shown as a final rejection')
  assert.ok(cputMissingCore.gaps.some((gap) => gap.includes('pure Mathematics')),
    'CPUT Method 2 must explain its missing Mathematics component')

  const cputCompleteProfileMissingCore = evaluateCourse(cputMechanical, cput, profile([
    ['english-hl',70], ['physical-sciences',70], ['accounting',70],
    ['geography',70], ['life-sciences',70], ['history',70],
    ['business-studies',70],
  ]))
  assert.equal(cputCompleteProfileMissingCore.status, 'miss',
    'A full seven-subject profile with no required CPUT Method 2 Mathematics may be reported as a programme-requirement miss')
  assert.ok(cputCompleteProfileMissingCore.gaps.some((gap) => gap.includes('pure Mathematics')),
    'The complete-profile CPUT result must still identify the missing Mathematics component')

  const accountancyMathsProfile = profile([
    ['english-hl',50], ['maths',40], ['accounting',50],
    ['life-sciences',60], ['geography',60], ['business-studies',55], ['history',60],
    ['life-orientation',90],
  ])
  const accountancyMathsMatch = evaluateCourse(cputAccountancy, cput, accountancyMathsProfile)
  assert.equal(accountancyMathsMatch.aps.total, 41.0,
    'CPUT Accountancy must double both pure Mathematics and Accounting while using three additional subjects')
  assert.equal(accountancyMathsMatch.status, 'qualify',
    'CPUT Accountancy should qualify on the published APS 38, English and Mathematics route')

  const accountancyMathLitProfile = profile([
    ['english-hl',50], ['maths-lit',60], ['accounting',50],
    ['life-sciences',60], ['geography',60], ['business-studies',55], ['history',60],
  ])
  const accountancyMathLitMatch = evaluateCourse(cputAccountancy, cput, accountancyMathLitProfile)
  assert.equal(accountancyMathLitMatch.aps.total, 39.0,
    'CPUT must not double Mathematical Literacy on the Accountancy Method 3 route')
  assert.equal(accountancyMathLitMatch.status, 'review',
    'CPUT Accountancy must allow its published Mathematical Literacy 60% route while showing an APS review note')

  const accountancyAccountingRoute = profile([
    ['english-hl',50], ['accounting',50], ['life-sciences',60],
    ['geography',60], ['business-studies',55], ['history',60], ['tourism',55],
  ])
  const accountingOnlyMatch = evaluateCourse(cputAccountancy, cput, accountancyAccountingRoute)
  assert.equal(accountingOnlyMatch.status, 'review',
    'CPUT Accountancy must recognise its published Accounting alternative but flag the incomplete formula pairing for confirmation')
  assert.ok(accountingOnlyMatch.aps.counted.some((item) => item.subject === 'accounting' && item.weight === 2),
    'Accounting receives double weight when it is the selected subject route')

  assert.equal(accountancyMathLitMatch.status, 'review',
    'The alternate Maths Literacy route must be visibly marked for CPUT confirmation because the prospectus does not detail every Method 3 slot combination')
  assert.ok(accountancyMathLitMatch.aps.reviewNotes?.some((note) => note.includes('confirm this score with CPUT')),
    'CPUT Method 3 alternatives need a transparent score-review note')

  const accountancyEcpMatch = evaluateCourse(cputAccountancyEcp, cput, profile([
    ['english-hl',50], ['maths-lit',40], ['life-sciences',80],
    ['geography',80], ['business-studies',80], ['history',80], ['tourism',75],
  ]))
  assert.equal(accountancyEcpMatch.requiredAps, 35,
    'CPUT Accountancy ECP must use its lower published APS')
  assert.equal(accountancyEcpMatch.status, 'review',
    'The Extended Curriculum alternative route must still be flagged for confirmation when one of the doubled Method 3 subjects is absent')

  const cputMethod1Required = computeAps(cput, profile([
    ['english-hl',80], ['maths',25], ['physical-sciences',90],
    ['life-sciences',85], ['geography',80], ['accounting',75], ['business-studies',99],
  ]), [['maths']], [], 'method1')
  assert.ok(cputMethod1Required.counted.some((item) => item.subject === 'maths'),
    'CPUT Method 1 must include a named programme-required subject in its six counted subjects')

  assert.equal(COURSES.filter((course) => course.uni === 'cput').length, 13,
    'CPUT should contain thirteen explicitly sourced NSC programme routes, including the Method 3 Accountancy pathways')


  const maties = UNIVERSITY_MAP.maties
  const matiesProfile = profile([
    ['english-hl', 60], ['afrikaans-hl', 80], ['maths', 70],
    ['physical-sciences', 50], ['geography', 40], ['life-sciences', 30],
    ['accounting', 90], ['life-orientation', 100],
  ])
  const matiesAps = computeAps(maties, matiesProfile)
  assert.equal(matiesAps.counted.length, 6,
    'Stellenbosch general NSC average must use six subjects')
  assert.ok(matiesAps.counted.some((item) => item.subject === 'afrikaans-hl'),
    'Stellenbosch must include the best language of instruction when both English and Afrikaans are entered')
  assert.ok(!matiesAps.counted.some((item) => item.subject === 'life-orientation'),
    'Stellenbosch general NSC average must exclude Life Orientation')
  assert.equal(matiesAps.total, 65,
    'Stellenbosch general score is the average of the best language plus five other eligible subjects, not a points-band sum')
  assert.equal(matiesAps.max, 100,
    'Stellenbosch general average must retain its percentage-scale maximum')


  const rhodes = UNIVERSITY_MAP.ru
  const rhodesExampleAps = computeAps(rhodes, profile([
    ['english-hl', 78], ['sepedi-hl', 74], ['maths', 65],
    ['life-sciences', 75], ['accounting', 72], ['history', 69],
    ['life-orientation', 68], ['ap-maths', 60],
  ]))
  assert.equal(rhodesExampleAps.counted.length, 6,
    'Rhodes must count six subjects in its 2027 NSC APS')
  assert.equal(rhodesExampleAps.total, 43.3,
    'Rhodes must reproduce the 2027 prospectus example total using six subject percentages divided by ten')
  assert.ok(!rhodesExampleAps.counted.some((item) =>
    item.subject === 'life-orientation' || item.subject === 'ap-maths'),
  'Rhodes must exclude Life Orientation and Advanced Programme Mathematics from its six-subject APS')
  assert.equal(rhodesExampleAps.max, 60,
    'Rhodes must retain the 60-point maximum for six percentage-divided-by-ten subjects')

  const rhodesBelowForty = computeAps(rhodes, profile([
    ['english-hl', 60], ['maths', 39], ['physical-sciences', 90],
    ['accounting', 90], ['life-sciences', 90], ['geography', 90],
    ['life-orientation', 100],
  ]), [['maths'], ['physical-sciences']])
  assert.ok(rhodesBelowForty.counted.some((item) =>
    item.subject === 'maths' && item.points === 3.9),
  'Rhodes must preserve the literal 2027 percentage-divided-by-ten estimate for a selected 39% mark')
  assert.ok(rhodesBelowForty.reviewNotes?.some((note) =>
    note.includes('2026 Undergraduate Information Booklet') && note.includes('does not restate the below-40 rule')),
  'A selected Rhodes mark below 40% must be flagged because the 2026 and 2027 source wording differs')

  const rhodesAtForty = computeAps(rhodes, profile([
    ['english-hl', 60], ['maths', 40], ['physical-sciences', 90],
    ['accounting', 90], ['life-sciences', 90], ['geography', 90],
    ['life-orientation', 100],
  ]), [['maths'], ['physical-sciences']])
  assert.ok(!rhodesAtForty.reviewNotes?.some((note) => note.includes('below-40 rule')),
    'Rhodes’ exact 40% boundary must not be treated as below 40%')

  const rhodesBcomReview = matchesForUniversity(rhodes, profile([
    ['english-hl', 90], ['sepedi-hl', 90], ['maths', 90],
    ['physical-sciences', 90], ['accounting', 90], ['geography', 35],
    ['life-orientation', 90],
  ])).find((match) => match.course.id === 'rhodes-bcom')
  assert.ok(rhodesBcomReview,
    'The Rhodes BCom course must remain available for the low-mark boundary regression')
  assert.equal(rhodesBcomReview.aps.total, 48.5,
    'The Rhodes BCom review profile must include six eligible subjects, including the 35% subject')
  assert.equal(rhodesBcomReview.status, 'review',
    'A Rhodes course meeting the published BCom thresholds with a selected below-40 mark must not be presented as confirmed eligibility')
  assert.ok(rhodesBcomReview.aps.reviewNotes?.some((note) => note.includes('2026 Undergraduate Information Booklet')),
    'The Rhodes BCom result must surface the source-year warning on the course match itself')

  const nmu = UNIVERSITY_MAP.nmu
  assert.equal(nmu.method, 'nmu', 'NMU must use its raw-percentage Applicant Score method')
  const nmuMarks = [
    ['isizulu-hl',70], ['english-fal',60], ['maths',65],
    ['physical-sciences',50], ['life-sciences',62], ['history',60],
    ['geography',55], ['life-orientation',88],
  ]
  const nmuQ1Profile = { ...profile(nmuMarks), schoolQuintile: 'q1-q3' }
  const nmuQ1Aps = computeAps(nmu, nmuQ1Profile, [['maths'], ['physical-sciences']])
  assert.equal(nmuQ1Aps.total, 374,
    'NMU adds six raw percentages and a separate 7-point bonus for an eligible Q1–3 school with LO at 50%+')
  assert.equal(nmuQ1Aps.max, 607, 'The NMU maximum is 607 only when the Q1–3 LO bonus applies')
  assert.equal(nmuQ1Aps.bonusPoints, 7, 'NMU must show the Q1–3 bonus separately')
  assert.equal(nmuQ1Aps.counted.length, 6, 'NMU Applicant Score uses exactly six 20-credit subjects')
  assert.ok(!nmuQ1Aps.counted.some((item) => item.subject === 'life-orientation'),
    'Life Orientation does not occupy one of NMU’s six AS subject slots')
  assert.ok(nmuQ1Aps.counted.some((item) => item.subject === 'physical-sciences'),
    'NMU must force a programme-required Physical Sciences subject into the six scores')

  const nmuQ4Aps = computeAps(nmu, { ...profile(nmuMarks), schoolQuintile: 'q4-q5' })
  assert.equal(nmuQ4Aps.total, 372, 'NMU Q4–5 learners do not receive the +7 bonus')
  assert.equal(nmuQ4Aps.max, 600, 'The normal NMU Applicant Score maximum is 600')
  assert.equal(nmuQ4Aps.bonusPoints, undefined, 'No quintile bonus should be recorded for Q4–5')
  const nmuUnknownAps = computeAps(nmu, profile(nmuMarks))
  assert.equal(nmuUnknownAps.total, 372, 'Unknown school quintile must never be assumed to qualify for the bonus')
  assert.ok(nmuUnknownAps.notes.some((note) => note.includes('current score excludes the bonus')),
    'Unknown quintile must explain that a possible +7 has not been assumed')
  const nmuLoBoundary = computeAps(nmu, {
    ...profile(nmuMarks.map(([subject, mark]) => [subject, subject === 'life-orientation' ? 49 : mark])),
    schoolQuintile: 'q1-q3',
  })
  assert.equal(nmuLoBoundary.total, 372, 'NMU awards the quintile bonus only from 50% in Life Orientation')

  const nmuMechanical = COURSES.find((course) => course.id === 'nmu-bengtech-mechanical-engineering')
  const nmuSoftware = COURSES.find((course) => course.id === 'nmu-diploma-it-software-development')
  assert.ok(nmuMechanical && nmuSoftware, 'NMU catalogue must include Mechanical Engineering and IT Software Development')
  const nmuMechanicalMatch = evaluateCourse(nmuMechanical, nmu, nmuQ1Profile)
  assert.equal(nmuMechanicalMatch.aps.total, 374, 'Mechanical Engineering must include Maths and Physical Sciences in the programme AS')
  assert.equal(nmuMechanicalMatch.requiredAps, 370, 'NMU Mechanical Engineering requires AS 370 for the Maths route')
  assert.equal(nmuMechanicalMatch.status, 'qualify', 'NMU Mechanical Engineering should pass when all published minimums are met')
  assert.ok(nmuMechanicalMatch.aps.counted.some((item) => item.subject === 'physical-sciences'),
    'NMU course-specific required subjects must be included in the six-subject AS')

  const nmuMathLitProfile = profile([
    ['isizulu-hl',70], ['english-fal',60], ['maths-lit',60],
    ['physical-sciences',50], ['life-sciences',62], ['history',60],
    ['geography',55], ['life-orientation',88],
  ])
  const nmuMathLitMatch = evaluateCourse(nmuSoftware, nmu, nmuMathLitProfile)
  assert.equal(nmuMathLitMatch.requiredAps, 345,
    'NMU IT Software Development uses the distinct 345 AS threshold for the Mathematical Literacy route')
  assert.equal(nmuMathLitMatch.status, 'qualify',
    'NMU IT Software Development should accept Mathematical Literacy at the published 60% minimum')

  const nmuTechMathProfile = profile([
    ['isizulu-hl',75], ['english-fal',65], ['tech-maths',60],
    ['tech-sciences',55], ['life-sciences',70], ['history',65],
    ['geography',60], ['life-orientation',40],
  ])
  const nmuTechMathMatch = evaluateCourse(nmuMechanical, nmu, nmuTechMathProfile)
  assert.equal(nmuTechMathMatch.requiredAps, 370,
    'NMU Mechanical Engineering uses the published Technical Mathematics AS threshold')
  assert.equal(nmuTechMathMatch.status, 'qualify',
    'NMU Mechanical Engineering should accept Technical Mathematics with Technical Sciences at the published thresholds')

  const nmuMissingFundamental = evaluateCourse(nmuMechanical, nmu, profile([
    ['english-fal',70], ['maths',70], ['physical-sciences',60],
    ['life-sciences',60], ['history',60], ['geography',60], ['life-orientation',70],
  ]))
  assert.ok(nmuMissingFundamental.gaps.some((gap) => gap.includes('Home Language')),
    'NMU must report a missing Home Language fundamental')
  assert.equal(COURSES.filter((course) => course.uni === 'nmu').length, 8,
    'NMU should include eight source-linked 2027 NSC programme routes')

  const unisa = UNIVERSITY_MAP.unisa
  assert.ok(unisa && unisa.method === 'unisa' && unisa.max === 42,
    'UNISA should have its own verified six-subject, 42-point method')
  const unisaProfile = profile([
    ['english-fal', 82],
    ['maths', 73],
    ['physical-sciences', 64],
    ['life-sciences', 59],
    ['history', 45],
    ['geography', 35],
    ['accounting', 25],
    ['life-orientation', 99],
  ])
  const unisaAps = computeAps(unisa, unisaProfile)
  assert.equal(unisaAps.total, 27,
    'UNISA should add the six highest eligible 1–7 bands (7+6+5+4+3+2)')
  assert.equal(unisaAps.counted.length, 6,
    'UNISA should count exactly six recognised 20-credit subjects')
  assert.ok(!unisaAps.counted.some((item) => item.subject === 'life-orientation'),
    'UNISA must exclude 10-credit Life Orientation')
  assert.ok(unisaAps.excluded.some((item) => item.subject === 'accounting'),
    'UNISA should leave a seventh eligible subject outside the six-subject total')
  assert.equal(computeAps(unisa, profile([
    ['english-fal', 80], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 50], ['history', 40], ['geography', 30],
  ])).total, 27,
    'UNISA must award the published 1–7 bands including 30–39%=2')
  const unisaBcom = COURSES.find((course) => course.id === 'unisa-bcom-general')
  const unisaDipIt = COURSES.find((course) => course.id === 'unisa-diploma-information-technology')
  const unisaHigherCertificates = COURSES.filter((course) => course.uni === 'unisa' && course.pathway)
  assert.equal(COURSES.filter((course) => course.uni === 'unisa').length, 9,
    'UNISA should include nine source-linked 2027 undergraduate routes in this catalogue tranche')
  assert.equal(unisaBcom?.minAps, 21, 'UNISA BCom General should carry its published APS 21')
  assert.equal(unisaBcom?.programmeCode, '98314 - GEN', 'UNISA BCom General should carry its published qualification code')
  assert.equal(unisaBcom?.nscEndorsement, 'bachelor', 'UNISA BCom General requires a bachelor NSC endorsement')
  assert.ok(unisaBcom?.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.min === 50),
    'UNISA BCom General requires 50% in pure Mathematics, not Mathematical Literacy')
  assert.equal(unisaDipIt?.minAps, 18, 'UNISA Diploma in IT should carry its published APS 18')
  assert.equal(unisaDipIt?.nscEndorsement, 'diploma', 'UNISA Diploma in IT requires a diploma NSC endorsement')
  const unisaBba = COURSES.find((course) => course.id === 'unisa-bachelor-business-administration')
  const unisaAccounting = COURSES.find((course) => course.id === 'unisa-bachelor-accounting-financial')
  const unisaBed = COURSES.find((course) => course.id === 'unisa-bed-foundation-phase')
  assert.equal(unisaBba?.minAps, 21, 'UNISA BBA should carry its published APS 21')
  assert.equal(unisaAccounting?.minAps, 21, 'UNISA Accounting Sciences should carry its published APS 21')
  assert.equal(unisaAccounting?.requirements.find((requirement) => requirement.anyOf.includes('maths-lit'))?.minimumBySubject?.['maths-lit'], 60,
    'UNISA Financial Accounting must preserve its separate 60% Mathematical Literacy route')
  assert.equal(unisaBed?.minAps, 23, 'UNISA Foundation Phase BEd should carry its published APS 23')
  assert.equal(unisaBed?.requirements.find((requirement) => requirement.anyOf.includes('maths-lit'))?.minimumBySubject?.['maths-lit'], 50,
    'UNISA Foundation Phase BEd must preserve its separate 50% Mathematical Literacy route')
  assert.equal(unisaHigherCertificates.length, 4, 'Four verified UNISA Higher Certificate pathways should be present')
  assert.ok(COURSES.filter((course) => course.uni === 'unisa').every((course) =>
    course.sourceYear === 2027 && Boolean(course.programmeCode) && Boolean(course.saqaId) &&
    Boolean(course.programmeSourceUrl) && Boolean(course.admissionReview?.includes('capacity')),
  ), 'Every UNISA 2027 route must retain source year, qualification identifiers, official URL and capacity caveat')

  const unisaCourseProfile = profile([
    ['english-fal', 82], ['maths', 45], ['physical-sciences', 64],
    ['life-sciences', 59], ['history', 45], ['geography', 35],
    ['accounting', 25], ['life-orientation', 99],
  ])
  const unisaBcomMatch = evaluateCourse(unisaBcom, unisa, unisaCourseProfile)
  assert.equal(unisaBcomMatch.aps.total, 24,
    'A programme requirement must not force a lower seventh subject into UNISA’s six recognised subjects')
  assert.ok(unisaBcomMatch.aps.excluded.some((item) => item.subject === 'accounting'),
    'UNISA course matching must preserve the six highest subjects and keep a lower seventh subject excluded')
  assert.ok(unisaBcomMatch.gaps.some((gap) => gap.includes('Mathematics') && gap.includes('50%')),
    'UNISA should separately check the BCom Mathematics threshold after computing the institution APS')

  const nwu = UNIVERSITY_MAP.nwu
  assert.ok(nwu && nwu.method === 'nwu' && nwu.max === 48,
    'NWU must use its own Council-approved 8-point, 48-point APS model')
  assert.ok(
    nwu.methodNote.includes('four recognised 20-credit subjects at 50% or higher') &&
    nwu.methodNote.includes('language of education') &&
    nwu.methodNote.includes('manual confirmation'),
    'NWU directory card must distinguish the general bachelor-entry baseline from the APS score',
  )
  assert.deepEqual([89, 90, 100].map((mark) => band8(mark)), [7, 8, 8],
    'NWU 8-point NSC conversion must award 8 points from 90%')
  const nwuCoreProfile = profile([
    ['english-fal', 50], ['sepedi-hl', 40], ['maths', 30],
    ['physical-sciences', 100], ['life-sciences', 99], ['geography', 98],
    ['accounting', 97], ['business-studies', 96], ['life-orientation', 99],
  ])
  const nwuAps = computeAps(nwu, nwuCoreProfile)
  assert.equal(nwuAps.total, 33,
    'NWU APS must score two languages, Maths and the next three best subjects on the 8-point scale')
  assert.equal(nwuAps.counted.length, 6,
    'NWU APS must count exactly six 20-credit subjects')
  const nwuCounted = new Set(nwuAps.counted.map((item) => item.subject))
  assert.ok(nwuAps.reviewNotes?.some((note) => note.includes('does not ask which subject was the language of education')),
    'NWU results must disclose that the language-of-instruction requirement is not separately captured')
  const nwuBaselineCourse = {
    id: 'test-nwu-bachelor-baseline',
    uni: 'nwu',
    name: 'NWU bachelor baseline test',
    faculty: 'Test',
    minAps: 0,
    requirements: [],
    careers: [],
  }
  const nwuBelowFourSubjectsAt50 = evaluateCourse(nwuBaselineCourse, nwu, profile([
    ['english-fal', 50], ['sepedi-hl', 40], ['maths', 30],
    ['physical-sciences', 45], ['life-sciences', 20], ['geography', 10],
  ]))
  assert.ok(nwuBelowFourSubjectsAt50.gaps.some((gap) => gap.includes('four recognised 20-credit subjects at 50% or higher')),
    'NWU must check its separate bachelor-entry baseline of four subjects at 50%')
  assert.equal(nwuBelowFourSubjectsAt50.status, 'miss',
    'A profile that misses NWU general bachelor entry requirements must not appear to qualify on APS alone')
  assert.ok(['english-fal', 'sepedi-hl', 'maths', 'physical-sciences', 'life-sciences', 'geography'].every((subject) => nwuCounted.has(subject)),
    'NWU must reserve both languages and Mathematics before selecting the next three best subjects')
  assert.ok(nwuAps.excluded.some((item) => item.subject === 'accounting') &&
    nwuAps.excluded.some((item) => item.subject === 'business-studies'),
    'NWU must not let stronger extra subjects displace its three compulsory APS subjects')
  assert.ok(!nwuCounted.has('life-orientation'),
    'NWU must exclude Life Orientation from its APS')

  const nwuMathsLiteracyProfile = profile([
    ['afrikaans-hl', 82], ['setswana-fal', 74], ['maths-lit', 68],
    ['business-studies', 90], ['economics', 85], ['geography', 80],
    ['history', 79], ['life-orientation', 100],
  ])
  const nwuMathsLiteracyAps = computeAps(nwu, nwuMathsLiteracyProfile)
  assert.ok(nwuMathsLiteracyAps.counted.some((item) => item.subject === 'maths-lit'),
    'NWU must accept Mathematical Literacy as the third compulsory APS subject')
  assert.equal(nwuMathsLiteracyAps.total, 40,
    'NWU Maths Literacy route must retain the 8-point top band and then select the next three best subjects')

  const nwuLoLtReview = evaluateCourse(nwuBaselineCourse, nwu, nwuMathsLiteracyProfile)
  assert.ok(!nwuLoLtReview.gaps.some((gap) => gap.includes('four recognised 20-credit subjects at 50% or higher')),
    'A profile with four or more 50% subjects must pass NWU’s separate bachelor-entry subject-count baseline')
  assert.equal(nwuLoLtReview.status, 'review',
    'A potential NWU match must remain under review until the language-of-education requirement is confirmed')

  const nwuTechnicalMathsOnlyProfile = profile([
    ['english-fal', 80], ['sepedi-hl', 70], ['tech-maths', 60],
    ['physical-sciences', 60], ['life-sciences', 60], ['geography', 60],
    ['accounting', 60],
  ])
  const nwuTechnicalMathsOnlyMatch = evaluateCourse(
    COURSES.find((course) => course.id === 'nwu-bsc-it'),
    nwu,
    nwuTechnicalMathsOnlyProfile,
  )
  assert.ok(nwuTechnicalMathsOnlyMatch.gaps.some((gap) => gap.includes('Mathematics or Mathematical Literacy among the six APS subjects')),
    'Technical Mathematics may meet a listed programme-specific minimum but must not silently replace the NWU APS core')
  assert.equal(nwuTechnicalMathsOnlyMatch.status, 'miss',
    'A Technical Mathematics-only profile must not be shown as meeting NWU general APS requirements')

  const nwuDuplicateLanguageProfile = profile([
    ['english-hl', 90], ['english-fal', 80], ['maths', 70],
    ['physical-sciences', 60], ['life-sciences', 50], ['geography', 40],
    ['accounting', 30],
  ])
  const nwuDuplicateLanguageCourse = {
    id: 'test-nwu-distinct-language-core',
    uni: 'nwu',
    name: 'NWU distinct language core test',
    faculty: 'Test',
    minAps: 0,
    requirements: [],
    careers: [],
  }
  const nwuDuplicateLanguageMatch = evaluateCourse(nwuDuplicateLanguageCourse, nwu, nwuDuplicateLanguageProfile)
  assert.ok(nwuDuplicateLanguageMatch.gaps.some((gap) => gap.includes('two different official language subjects')),
    'Two levels of English cannot substitute for the two different official languages in NWU’s compulsory APS core')
  assert.equal(nwuDuplicateLanguageMatch.status, 'miss',
    'A learner missing a compulsory NWU language must not be shown as a qualifying match')

  const up = UNIVERSITY_MAP.up
  assert.ok(up && up.method === 'standard7' && up.max === 42,
    'UP must use its verified six-subject, 42-point NSC APS scale')
  const upSixSubjects = computeAps(up, profile([
    ['english-fal', 80], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 50], ['history', 40], ['geography', 30],
    ['life-orientation', 99],
  ]))
  assert.equal(upSixSubjects.total, 27,
    'UP must score six recognised subjects on the NSC 1–7 table and exclude LO')
  assert.equal(upSixSubjects.reviewNotes?.length ?? 0, 0,
    'The UP selection caveat should not be triggered when exactly six eligible subjects are entered')

  const upMoreThanSix = profile([
    ['english-fal', 80], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 50], ['history', 40], ['geography', 30],
    ['accounting', 29], ['life-orientation', 99],
  ])
  const upProvisionalAps = computeAps(up, upMoreThanSix)
  assert.equal(upProvisionalAps.total, 27,
    'UP may display a provisional highest-six estimate when extra eligible subjects are entered')
  assert.ok(upProvisionalAps.reviewNotes?.some((note) => note.includes('2026 Faculty of Economic and Management Sciences brochure says the APS is based on “any six”')) &&
    upProvisionalAps.reviewNotes.some((note) => note.includes('does not confirm a highest-six rule')),
    'UP must disclose that the 2026 faculty source says any six and the 2027 general source does not confirm a highest-six rule')
  const upProvisionalCourse = {
    id: 'test-up-extra-subject-selection',
    uni: 'up',
    name: 'UP extra-subject selection review test',
    faculty: 'Test',
    minAps: 42,
    requirements: [],
    careers: [],
  }
  const upProvisionalMatch = evaluateCourse(upProvisionalCourse, up, upMoreThanSix)
  assert.equal(upProvisionalMatch.status, 'review',
    'A potentially affected UP result must remain under review even when the provisional score is below the APS floor')

  // UP's general six-subject APS and its course-specific subject minima are
  // separate checks. A BEng applicant can meet English/Maths/Physics minimums
  // while those lower marks are not among the six highest APS subjects.
  const upBeng = COURSES.find((course) => course.id === 'up-beng')
  assert.ok(upBeng, 'The 2027 UP BEng route must remain in the course catalogue')
  const upBengSeparateRequirements = profile([
    ['english-fal', 60], ['maths', 70], ['physical-sciences', 70],
    ['life-sciences', 100], ['accounting', 100], ['history', 100],
    ['geography', 100], ['business-studies', 100], ['economics', 100],
    ['life-orientation', 100],
  ])
  const upBengSeparateMatch = evaluateCourse(upBeng, up, upBengSeparateRequirements)
  assert.equal(upBengSeparateMatch.aps.total, 42,
    'UP must calculate its provisional APS from the six highest recognised 20-credit subjects, not force course prerequisites into the six')
  assert.deepEqual(
    upBengSeparateMatch.aps.counted.map((item) => item.subject).sort(),
    ['accounting', 'business-studies', 'economics', 'geography', 'history', 'life-sciences'].sort(),
    'UP BEng English, Mathematics and Physical Sciences minima must be checked separately rather than displacing the six higher APS subjects',
  )
  assert.equal(upBengSeparateMatch.gaps.length, 0,
    'The UP BEng subject prerequisites must still pass independently when their separate mark thresholds are met')
  assert.equal(upBengSeparateMatch.status, 'review',
    'UP must retain review status for a profile with more than six APS-eligible subjects while highest-six selection remains unconfirmed')

  const uj = UNIVERSITY_MAP.uj
  assert.ok(uj && uj.method === 'standard7' && uj.max === 42,
    'UJ must use its published six-subject, 42-point NSC APS method')
  assert.deepEqual(
    [0, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 100].map((mark) => band7(mark)),
    [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7],
    'UJ must use the standard NSC 1–7 achievement bands at every boundary',
  )
  const ujBestSix = computeAps(uj, profile([
    ['english-fal', 82], ['maths', 73], ['physical-sciences', 64],
    ['life-sciences', 59], ['history', 45], ['geography', 35],
    ['accounting', 25], ['life-orientation', 99],
  ]))
  assert.equal(ujBestSix.total, 27,
    'UJ must add the six highest eligible NSC bands and exclude Life Orientation')
  assert.equal(ujBestSix.counted.length, 6,
    'UJ APS must contain exactly six counted school subjects')
  assert.ok(!ujBestSix.counted.some((item) => item.subject === 'life-orientation'),
    'UJ must never count Life Orientation in the APS')
  assert.ok(ujBestSix.excluded.some((item) => item.subject === 'accounting'),
    'A seventh eligible subject must stay outside the six-subject UJ APS')

  const ujBeng = COURSES.find((course) => course.id === 'uj-beng')
  assert.ok(ujBeng, 'The 2027 UJ BEng reference route must exist')
  const ujRequiredSubjectMatch = evaluateCourse(ujBeng, uj, profile([
    ['english-fal', 60], ['maths', 55], ['physical-sciences', 45],
    ['life-sciences', 100], ['history', 99], ['geography', 98],
    ['accounting', 97], ['business-studies', 96], ['life-orientation', 100],
  ]))
  const ujCounted = new Set(ujRequiredSubjectMatch.aps.counted.map((item) => item.subject))
  assert.ok(['english-fal', 'maths', 'physical-sciences'].every((subject) => ujCounted.has(subject)),
    'UJ APS must reserve counted-subject places for all programme-required subjects')
  assert.equal(ujRequiredSubjectMatch.aps.counted.length, 6,
    'UJ programme-specific required subjects must be included without expanding the six-subject APS')
  assert.equal(ujRequiredSubjectMatch.status, 'miss',
    'Meeting the UJ APS total must not override a missed programme-specific subject minimum')

  const tut = UNIVERSITY_MAP.tut
  assert.ok(tut && tut.method === 'tut' && tut.max === 42,
    'TUT must use its verified six-subject 2027 APS method')
  assert.ok(
    tut.methodNote.includes('does not state which six eligible subjects') &&
    tut.methodNote.includes('provisionally selects the highest six') &&
    tut.methodNote.includes('confirmation with TUT'),
    'TUT directory must disclose the unresolved subject-selection rule rather than describe best-six as confirmed',
  )
  assert.equal(computeAps(tut, profile([
    ['english-fal', 80], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 50], ['history', 40], ['geography', 30],
    ['accounting', 29], ['life-orientation', 99],
  ])).total, 27,
    'TUT must count six best eligible subjects, award 2 points at 30–39%, and exclude LO and Level 1 marks')
  assert.equal(computeAps(tut, profile([
    ['english-fal', 29], ['maths', 30], ['physical-sciences', 40],
    ['life-sciences', 50], ['history', 60], ['geography', 70],
    ['accounting', 80], ['life-orientation', 99],
  ])).total, 27,
    'TUT must give zero for 0–29%, then count the six best remaining subjects')
  const tutSixNscSubjectsWithLo = evaluateCourse(
    COURSES.find((course) => course.id === 'tut-bengtech-mechanical'),
    tut,
    profile([
      ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
      ['life-sciences', 60], ['geography', 60], ['life-orientation', 80],
    ]),
  )
  assert.ok(!tutSixNscSubjectsWithLo.gaps.some((gap) => gap.includes('APS incomplete')),
    'TUT minimum six NSC subjects may include Life Orientation even though LO is excluded from APS scoring')
  assert.equal(tutSixNscSubjectsWithLo.aps.counted.length, 5,
    'TUT should exclude Life Orientation from the score while still recognising it as an entered NSC subject')
  assert.equal(tutSixNscSubjectsWithLo.status, 'review',
    'A TUT estimate with fewer than six APS-scored subjects must not become a definitive qualify/miss result')
  const tutLoScoreWarning = getApsCompletionWarning(matchesForUniversity(tut, profile([
    ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 60], ['geography', 60], ['life-orientation', 80],
  ])))
  assert.match(tutLoScoreWarning ?? '', /5 of 6 eligible subjects currently contribute to the TUT APS/,
    'TUT results must disclose a five-subject APS score even when six NSC subject entries include Life Orientation')
  assert.match(tutLoScoreWarning ?? '', /Life Orientation and Level 1 marks/,
    'TUT score warning must distinguish APS exclusions from the six-subject NSC entry baseline')
  const tutFullScoreWarning = getApsCompletionWarning(matchesForUniversity(tut, profile([
    ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 60], ['geography', 60], ['history', 60],
    ['life-orientation', 80],
  ])))
  assert.equal(tutFullScoreWarning, undefined,
    'TUT must not show a partial-score warning when six eligible academic subjects are available')
  const tutShortNscWarning = getApsCompletionWarning(matchesForUniversity(tut, profile([
    ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 60], ['life-orientation', 80],
  ])))
  assert.match(tutShortNscWarning ?? '', /5 of 6 NSC subjects are entered/,
    'TUT must describe its six-subject admission baseline as NSC subject entries, not six scored academic subjects')

  const tutSixEnteredOneLevelOne = evaluateCourse(
    COURSES.find((course) => course.id === 'tut-bengtech-mechanical'),
    tut,
    profile([
      ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
      ['life-sciences', 60], ['geography', 60], ['history', 29],
      ['life-orientation', 80],
    ]),
  )
  assert.ok(!tutSixEnteredOneLevelOne.gaps.some((gap) => gap.includes('APS incomplete')),
    'TUT should validate six NSC subject entries separately from its exclusion of Level 1 marks in the APS')
  assert.equal(tutSixEnteredOneLevelOne.aps.counted.length, 5,
    'TUT should exclude a Level 1 mark from the APS while still recognising six entered NSC subjects')
  assert.equal(tutSixEnteredOneLevelOne.status, 'review',
    'A TUT estimate with a Level 1 exclusion must remain review-only when fewer than six subjects score')

  const tutLevelOne = computeAps(tut, profile([
    ['english-fal', 90], ['maths', 80], ['physical-sciences', 70],
    ['life-sciences', 60], ['history', 50], ['geography', 29],
    ['life-orientation', 99],
  ]))
  assert.equal(tutLevelOne.counted.length, 5,
    'TUT must exclude a Level 1 subject from the six APS slots rather than counting it as a zero-point subject')
  assert.ok(tutLevelOne.excluded.some((item) => item.subject === 'geography' && item.reason.includes('Level 1')),
    'TUT must explain why an entered Level 1 subject is excluded')
  assert.equal(tutLevelOne.total, 29,
    'TUT must calculate the five remaining eligible subjects without treating Level 1 as an APS subject')

  const tutRequired = computeAps(tut, profile([
    ['english-fal', 90], ['maths', 80], ['physical-sciences', 70],
    ['life-sciences', 60], ['history', 50], ['geography', 40],
    ['accounting', 30], ['life-orientation', 99],
  ]), [['accounting']])
  assert.ok(tutRequired.counted.some((item) => item.subject === 'accounting'),
    'TUT programme-required subjects must be included in the six APS subjects when provided')

  const tutSelectionReviewCourse = evaluateCourse(
    COURSES.find((course) => course.id === 'tut-bengtech-mechanical'),
    tut,
    profile([
      ['english-fal', 50], ['maths', 50], ['physical-sciences', 50],
      ['life-sciences', 50], ['history', 50], ['geography', 50],
      ['accounting', 50], ['life-orientation', 99],
    ]),
  )
  assert.ok(tutSelectionReviewCourse.aps.reviewNotes?.some((note) => note.includes('does not explicitly say how the six APS subjects are selected')),
    'TUT must disclose the unresolved official selection rule when more than six eligible marks are available')
  assert.equal(tutSelectionReviewCourse.aps.counted.length, 6,
    'TUT may show a provisional six-subject estimate while clearly flagging the source ambiguity')
  assert.equal(tutSelectionReviewCourse.status, 'review',
    'TUT must not label a potentially affected result as a confirmed miss or eligibility outcome')

  const tutCourses = COURSES.filter((course) => course.uni === 'tut')
  assert.equal(tutCourses.length, 47, 'TUT catalogue should include forty-seven source-linked 2027 programme routes')
  assert.ok(tutCourses.every((course) => course.sourceYear === 2027 && course.programmeSourceUrl?.includes('First-Year-Course_Information.pdf')),
    'Every TUT programme route must identify the 2027 prospectus source')

  const tutExpandedRouteExpectations = [["tut-dip-commercial-photography",22,40,["Arts Campus"],"diploma"],["tut-dip-fashion-design-technology",20,40,["Arts Campus"],"diploma"],["tut-dip-fine-applied-arts",20,40,["Arts Campus"],"diploma"],["tut-dip-integrated-communication-design",24,50,["Arts Campus"],"diploma"],["tut-dip-interior-design",22,50,["Arts Campus"],"diploma"],["tut-dip-jewellery-design-manufacture",20,40,["Arts Campus"],"diploma"],["tut-dip-motion-picture-production",22,50,["Arts Campus"],"diploma"],["tut-dip-performing-arts-dance",20,50,["Arts Campus"],"diploma"],["tut-dip-performing-arts-jazz-music",20,50,["Arts Campus"],"diploma"],["tut-dip-performing-arts-opera",20,50,["Arts Campus"],"diploma"],["tut-dip-performing-arts-technical-theatre",20,50,["Arts Campus"],"diploma"],["tut-dip-performing-arts-theatre-arts",20,50,["Arts Campus"],"diploma"],["tut-hcert-music",18,40,["Arts Campus"],null],["tut-dip-economics",22,50,["Ga-Rankuwa"],"diploma"],["tut-dip-financial-management",22,50,["Ga-Rankuwa","Mbombela","Polokwane"],"diploma"],["tut-dip-financial-planning",22,50,["Ga-Rankuwa"],"diploma"],["tut-dip-internal-auditing",22,50,["Ga-Rankuwa","Mbombela","Polokwane"],"diploma"],["tut-dip-public-finance",22,50,["Ga-Rankuwa","Mbombela","Polokwane"],"diploma"],["tut-hcert-accounting",22,50,["Ga-Rankuwa"],null],["tut-bachelor-architecture",25,50,["Pretoria"],"bachelor"],["tut-bachelor-architecture-extended",25,50,["Pretoria"],"bachelor"],["tut-bgeomatics",25,50,["Pretoria"],"bachelor"],["tut-bengtech-chemical",28,50,["Pretoria"],"bachelor"],["tut-beng-materials-polymer-technology",28,50,["Pretoria"],"bachelor"],["tut-dip-industrial-design",21,50,["Pretoria"],"diploma"],["tut-hcert-industrial-engineering",20,50,["Pretoria"],null]]
  for (const [id, minAps, englishMinimum, campuses, endorsement] of tutExpandedRouteExpectations) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course, `TUT 2027 route ${id} must be present`)
    assert.equal(course.minAps, minAps, `TUT route ${id} must retain its published APS minimum`)
    assert.deepEqual(course.campuses, campuses, `TUT route ${id} must retain its prospectus campus list`)
    assert.equal(course.sourceYear, 2027, `TUT route ${id} must retain its source year`)
    assert.ok(course.requirements.some((requirement) =>
      requirement.min === englishMinimum &&
      requirement.anyOf.some((subject) => subject === 'english-hl' || subject === 'english-fal')),
    `TUT route ${id} must enforce its published English level`)
    assert.equal(course.nscEndorsement ?? null, endorsement, `TUT route ${id} must use the correct NSC endorsement rule`)
  }
  assert.equal(tutExpandedRouteExpectations.length, 26, 'This update must add twenty-six prospectus-backed TUT routes')

  const tutFashion = COURSES.find((course) => course.id === 'tut-dip-fashion-design-technology')
  const tutArtsProfile = profile([
    ['english-fal',40], ['maths',50], ['physical-sciences',50],
    ['life-sciences',50], ['geography',50], ['history',50], ['life-orientation',80],
  ])
  assert.equal(evaluateCourse(tutFashion, tut, tutArtsProfile).status, 'qualify',
    'TUT Fashion Design and Technology should qualify when its English, diploma endorsement and APS minimums are met')

  const tutIntegratedDesign = COURSES.find((course) => course.id === 'tut-dip-integrated-communication-design')
  const tutIntegratedLowEnglish = evaluateCourse(tutIntegratedDesign, tut, profile([
    ['english-fal',45], ['maths',60], ['physical-sciences',60],
    ['life-sciences',60], ['geography',60], ['history',60], ['life-orientation',80],
  ]))
  assert.ok(tutIntegratedLowEnglish.gaps.some((gap) => gap.includes('English') && gap.includes('50%')),
    'TUT Integrated Communication Design must enforce its higher English Level 4 minimum')

  const tutInteriorDesign = COURSES.find((course) => course.id === 'tut-dip-interior-design')
  assert.equal(tutInteriorDesign.requirements.length, 1,
    'TUT Interior Design recommended subjects must not be promoted to compulsory requirements')
  assert.ok(tutInteriorDesign.note.includes('recommended, not compulsory'),
    'TUT Interior Design must explain that its additional named subjects are recommendations')

  const tutChemicalEngineering = COURSES.find((course) => course.id === 'tut-bengtech-chemical')
  assert.equal(evaluateCourse(tutChemicalEngineering, tut, profile([
    ['english-fal',60], ['maths',60], ['physical-sciences',60],
    ['life-sciences',60], ['geography',60], ['history',60], ['life-orientation',80],
  ])).status, 'qualify',
    'TUT Chemical Engineering must match at the published APS and compulsory subject levels')

  const tutEconomicsMathLit = evaluateCourse(
    COURSES.find((course) => course.id === 'tut-dip-economics'),
    tut,
    profile([
      ['english-fal',60], ['maths-lit',70], ['accounting',50],
      ['history',50], ['geography',50], ['life-sciences',50], ['life-orientation',80],
    ]),
  )
  assert.equal(tutEconomicsMathLit.requiredAps, 24,
    'TUT Economics must use the 24-point Mathematical Literacy route')
  assert.equal(tutEconomicsMathLit.status, 'qualify',
    'TUT Economics Mathematical Literacy route should match when its Level 6 subject minimum is met')


  const tutPublicFinance = COURSES.find((course) => course.id === 'tut-dip-public-finance')
  const tutPublicFinanceAccounting = evaluateCourse(tutPublicFinance, tut, profile([
    ['english-fal',60], ['accounting',50], ['physical-sciences',50],
    ['life-sciences',50], ['geography',50], ['history',50], ['life-orientation',80],
  ]))
  assert.equal(tutPublicFinanceAccounting.requiredAps, 23,
    'TUT Public Finance must use APS 23 when Accounting is the only entered alternative route')
  const tutPublicFinanceMaths = evaluateCourse(tutPublicFinance, tut, profile([
    ['english-fal',60], ['maths',40], ['physical-sciences',50],
    ['life-sciences',50], ['geography',50], ['history',50], ['life-orientation',80],
  ]))
  assert.equal(tutPublicFinanceMaths.requiredAps, 22,
    'TUT Public Finance must use APS 22 when the Mathematics route is selected')

  const tutHigherCertificateAccounting = COURSES.find((course) => course.id === 'tut-hcert-accounting')
  const tutHigherCertificateAccountingMathLit = evaluateCourse(tutHigherCertificateAccounting, tut, profile([
    ['english-fal',60], ['maths-lit',50], ['accounting',50],
    ['history',50], ['geography',50], ['life-sciences',50], ['life-orientation',80],
  ]))
  assert.equal(tutHigherCertificateAccountingMathLit.requiredAps, 23,
    'TUT Higher Certificate Accounting must use APS 23 for its Mathematical Literacy route')

  const tutMechanical = COURSES.find((course) => course.id === 'tut-bengtech-mechanical')
  assert.ok(tutMechanical && tutMechanical.minAps === 28 && tutMechanical.campuses?.includes('Pretoria'),
    'TUT Mechanical Engineering must carry the published APS threshold and Pretoria campus')
  const tutMechanicalMatch = evaluateCourse(tutMechanical, tut, profile([
    ['english-fal', 60], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 60], ['geography', 60], ['history', 60],
    ['life-orientation', 80],
  ]))
  assert.equal(tutMechanicalMatch.status, 'qualify',
    'TUT Mechanical Engineering should qualify when the 2027 APS and compulsory subject levels are met')
  const tutForestry = COURSES.find((course) => course.id === 'tut-hcert-forestry-management')
  assert.ok(tutForestry && tutForestry.minAps === 18 && tutForestry.minApsBySubject?.['maths-lit'] === 21,
    'TUT Forestry Management must preserve the distinct Mathematical Literacy APS minimum')
  assert.deepEqual(tutForestry.campuses, ['Mbombela'],
    'TUT Forestry Management is listed only at Mbombela in the 2027 prospectus')
  const tutForestryMathLit = evaluateCourse(tutForestry, tut, profile([
    ['english-fal', 50], ['maths-lit', 70], ['accounting', 50],
    ['history', 50], ['geography', 50], ['tourism', 50],
    ['life-orientation', 80],
  ]))
  assert.equal(tutForestryMathLit.requiredAps, 21,
    'TUT Forestry Management must select its 21-point Mathematical Literacy route')
  const tutForestryMaths = evaluateCourse(tutForestry, tut, profile([
    ['english-fal',50], ['maths',60], ['accounting',50],
    ['history',50], ['geography',50], ['tourism',50], ['life-orientation',80],
  ]))
  assert.equal(tutForestryMaths.requiredAps, 18,
    'TUT Forestry Management must retain its 18-point Mathematics route when Mathematical Literacy is not used')
  assert.equal(tutForestryMathLit.status, 'qualify',
    'TUT Forestry Management Mathematical Literacy route should qualify at the published subject and APS minimums')
  const tutCivilDiploma = COURSES.find((course) => course.id === 'tut-dip-civil-engineering')
  assert.ok(tutCivilDiploma && tutCivilDiploma.minAps === 26,
    'TUT Civil Engineering Diploma must preserve the published APS minimum of 26')
  const tutElectricalBeng = COURSES.find((course) => course.id === 'tut-bengtech-electrical')
  const tutElectricalBengMatch = evaluateCourse(tutElectricalBeng, tut, profile([
    ['english-fal', 70], ['maths', 70], ['physical-sciences', 70],
    ['life-sciences', 70], ['geography', 70], ['history', 70],
    ['accounting', 70], ['life-orientation', 80],
  ]))
  assert.equal(tutElectricalBengMatch.status, 'review',
    'TUT Electrical Engineering should be held for confirmation when seven eligible marks make the six-subject selection rule relevant, even if the provisional minima are met')
  const tutElectricalBengMissingAdditional = evaluateCourse(tutElectricalBeng, tut, profile([
    ['english-fal', 70], ['maths', 70], ['physical-sciences', 70],
    ['life-sciences', 70], ['life-orientation', 80],
  ]))
  assert.ok(tutElectricalBengMissingAdditional.gaps.some((gap) => gap.includes('Any three additional subjects')),
    'TUT Electrical Engineering must report when fewer than three additional subjects are entered')
  const tutEnvironmentalHealth = COURSES.find((course) => course.id === 'tut-benvironmental-health')
  const tutEnvironmentalHealthMatch = evaluateCourse(tutEnvironmentalHealth, tut, profile([
    ['english-fal', 70], ['maths', 70], ['physical-sciences', 70],
    ['life-sciences', 70], ['geography', 70], ['history', 70],
    ['life-orientation', 80],
  ]))
  assert.equal(tutEnvironmentalHealthMatch.status, 'qualify',
    'TUT Environmental Health must require two additional Level 4 subjects in addition to its four named subjects')

  const tutPharmacy = COURSES.find((course) => course.id === 'tut-bpharm')
  const tutPharmacyMatch = evaluateCourse(tutPharmacy, tut, profile([
    ['english-fal', 70], ['maths', 70], ['physical-sciences', 70],
    ['life-sciences', 70], ['geography', 70], ['history', 70],
    ['life-orientation', 80],
  ]))
  assert.equal(tutPharmacyMatch.status, 'qualify',
    'TUT Pharmacy must require two additional Level 4 subjects in addition to its four named subjects')

  const tutIndustrialChemistry = COURSES.find((course) => course.id === 'tut-bsc-industrial-chemistry')
  assert.ok(tutIndustrialChemistry && tutIndustrialChemistry.minAps === 24,
    'TUT Industrial Chemistry BSc must preserve the published APS minimum of 24')
  assert.ok(tutIndustrialChemistry.requirements.some((requirement) => requirement.anyOf.includes('maths') && requirement.min === 60),
    'TUT Industrial Chemistry must require Mathematics at NSC Level 5')
  const tutElectricalDiploma = COURSES.find((course) => course.id === 'tut-dip-electrical-engineering')
  assert.deepEqual(tutElectricalDiploma.campuses, ['Pretoria', 'eMalahleni'],
    'TUT Electrical Engineering Diploma must include its Pretoria base campus and eMalahleni additional campus')
  const tutHcertWater = COURSES.find((course) => course.id === 'tut-hcert-construction-water-waste')
  assert.ok(tutHcertWater && tutHcertWater.minAps === 20 && tutHcertWater.nscEndorsement === undefined,
    'TUT Higher Certificate route must not inherit a diploma/bachelor NSC endorsement rule')

  const tutAccounting = COURSES.find((course) => course.id === 'tut-dip-accounting')
  assert.ok(tutAccounting && tutAccounting.minAps === 22 && tutAccounting.minApsBySubject?.['maths-lit'] === 24,
    'TUT Accounting must preserve the separate Mathematical Literacy APS minimum')
  const tutAccountingMaths = evaluateCourse(tutAccounting, tut, profile([
    ['english-fal',60], ['maths',60], ['accounting',50],
    ['history',50], ['geography',50], ['life-sciences',50], ['life-orientation',80],
  ]))
  assert.equal(tutAccountingMaths.requiredAps, 22,
    'TUT Accounting must retain the 22-point Accounting/Mathematics route when Mathematical Literacy is not used')
  assert.deepEqual(tutAccounting.campuses, ['Ga-Rankuwa', 'Mbombela', 'Polokwane'],
    'TUT Accounting must record its listed Mbombela and Polokwane campuses')

  const ufh = UNIVERSITY_MAP.ufh
  assert.equal(ufh.method, 'pending',
    'UFH must stay unscored until its seven 2027 calculator fields and faculty-specific LO treatment are fully defined')
  assert.equal(ufh.max, 0,
    'UFH must not advertise an APS maximum while its 2027 seven-field scoring method is incomplete')
  assert.ok(ufh.methodNote.includes('development-site copy labels the fields') &&
    ufh.methodNote.includes('explicitly says its result is worked out on the NSC seven-point scale') &&
    ufh.methodNote.includes('production-page calculator does not publish a points-conversion table') &&
    ufh.methodNote.includes('First Language 1') &&
    ufh.methodNote.includes('Second Language 1') &&
    ufh.methodNote.includes('three further subject dropdowns') &&
    ufh.methodNote.includes('Select 1') &&
    ufh.methodNote.includes('development-site copy') &&
    ufh.methodNote.includes('Subject 5–7') &&
    ufh.methodNote.includes('general Bachelor-entry baseline') &&
    ufh.methodNote.includes('four subjects at Level 4 or higher') &&
    ufh.methodNote.includes('one subject at Level 2 or higher') &&
    ufh.methodNote.includes('APS 26 or higher') &&
    ufh.methodNote.includes('LO Level 4 figure is an entry minimum, not proof that LO contributes points to the APS') &&
    ufh.methodNote.includes('dedicated LO input but publishes no cross-faculty weighting rule') &&
    ufh.methodNote.includes('only the Management and Commerce selection section expressly caps LO at Level 4 for APS') &&
    ufh.methodNote.includes('does not clarify whether its separate English Level 4 requirement may count') &&
    ufh.methodNote.includes('31 October 2026 undergraduate closing date'),
    'UFH directory note must preserve the production calculator fields, seven-field distinction and general Bachelor entry baseline/date caveat')
  assert.ok(ufh.methodNote.includes('Management and Commerce') && ufh.methodNote.includes('Level 4'),
    'UFH directory note must scope the explicitly published 2027 LO cap to Management and Commerce')
  assert.ok(
    ufh.methodNote.includes('2026 General Prospectus') &&
    ufh.methodNote.includes('0–29%') &&
    ufh.methodNote.includes('90–100%') &&
    ufh.methodNote.includes('2 for 30–39%') &&
    ufh.methodNote.includes('not silently carried forward'),
    'UFH directory note must preserve the exact older 2026 APS scale and explicitly prevent it being treated as verified for 2027',
  )
  const ufhCourses = COURSES.filter((course) => course.uni === 'ufh')
  assert.equal(ufhCourses.length, 43,
    'UFH should expose 43 source-linked 2027 programme routes as research leads')
  assert.ok(ufhCourses.every((course) =>
    course.sourceYear === 2027 &&
    course.programmeSourceUrl?.includes('Study-Guide-2027.pdf') &&
    Boolean(course.programmeCode) &&
    Boolean(course.saqaId) &&
    Boolean(course.admissionReview),
  ), 'Every UFH research lead must carry its 2027 official source, qualification code, SAQA ID and method-review warning')
  const ufhAccounting = COURSES.find((course) => course.id === 'ufh-bcom-accounting')
  assert.ok(ufhAccounting && ufhAccounting.minAps === 32 &&
    ufhAccounting.programmeCode === '60001' && ufhAccounting.saqaId === '17394',
  'UFH BCom Accounting must retain its official 2027 code, SAQA ID and APS 32 threshold')
  assert.equal(ufhAccounting.requirements.find((requirement) => requirement.label.includes('English'))?.min, 60,
    'UFH BCom Accounting must require English at 60%')
  assert.equal(ufhAccounting.requirements.find((requirement) => requirement.label === 'Mathematics 60%')?.min, 60,
    'UFH BCom Accounting must require Mathematics at 60%')
  assert.deepEqual(
    ufhAccounting.requirements.filter((requirement) => requirement.label.includes('other subjects'))
      .map((requirement) => ({ min: requirement.min, minSubjects: requirement.minSubjects })),
    [{ min: 60, minSubjects: 2 }, { min: 50, minSubjects: 2 }],
    'UFH BCom Accounting must require two distinct other subjects at 60% and two further subjects at 50%',
  )
  const ufhAccountingExtended = COURSES.find((course) => course.id === 'ufh-bcom-accounting-extended')
  assert.ok(ufhAccountingExtended?.pathway && ufhAccountingExtended.minAps === 28 &&
    ufhAccountingExtended.programmeCode === '60006' && ufhAccountingExtended.saqaId === '17394',
  'UFH BCom Accounting ECP must be a distinct APS 28 route with the published code')
  assert.equal(ufhAccountingExtended.requirements.find((requirement) => requirement.label.includes('English'))?.min, 50,
    'UFH BCom Accounting ECP must require English at 50%')
  assert.equal(ufhAccountingExtended.requirements.find((requirement) => requirement.label === 'Mathematics 50%')?.min, 50,
    'UFH BCom Accounting ECP must require Mathematics at 50%')
  assert.deepEqual(
    ufhAccountingExtended.requirements.filter((requirement) => requirement.label.includes('other subjects'))
      .map((requirement) => ({ min: requirement.min, minSubjects: requirement.minSubjects })),
    [{ min: 60, minSubjects: 2 }, { min: 50, minSubjects: 2 }],
    'UFH BCom Accounting ECP must preserve the four-subject 60%/50% split',
  )
  const ufhAccountingLead = evaluateCourse(ufhAccounting, ufh, profile([
    ['english-hl', 85], ['maths', 85], ['accounting', 80], ['geography', 80],
    ['history', 75], ['life-sciences', 75], ['life-orientation', 80],
  ]))
  const ufhAccountingExtendedLead = evaluateCourse(ufhAccountingExtended, ufh, profile([
    ['english-hl', 75], ['maths', 75], ['accounting', 80], ['geography', 80],
    ['history', 65], ['life-sciences', 65], ['life-orientation', 80],
  ]))
  for (const lead of [ufhAccountingLead, ufhAccountingExtendedLead]) {
    assert.equal(lead.status, 'review',
      'UFH Accounting routes must remain review-only while the institutional APS method is pending')
    assert.equal(lead.aps.total, 0,
      'UFH Accounting routes must not calculate a provisional APS total')
    assert.equal(lead.apsShort, 0,
      'UFH Accounting routes must not infer an APS deficit from the pending method')
  }
  const ufhNursing = COURSES.find((course) => course.id === 'ufh-bachelor-nursing')
  assert.ok(ufhNursing && ufhNursing.minAps === 28 && ufhNursing.minApsBySubject?.['maths-lit'] === 29,
    'UFH Nursing must preserve the published APS 28 / APS 29 Mathematical Literacy threshold')
  const ufhNursingLead = evaluateCourse(ufhNursing, ufh, profile([
    ['english-fal', 95], ['maths', 95], ['physical-sciences', 95],
    ['life-sciences', 95], ['accounting', 95], ['geography', 95],
    ['life-orientation', 95],
  ]))
  assert.equal(ufhNursingLead.status, 'review',
    'UFH programme entries must remain review-only even when entered marks are very high')
  assert.equal(ufhNursingLead.aps.total, 0,
    'UFH must not calculate a placeholder APS while subject selection and cross-faculty LO treatment remain unresolved')
  assert.equal(ufhNursingLead.apsShort, 0,
    'A pending UFH score must not be represented as zero points short or below the programme threshold')
  assert.ok(ufhNursingLead.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated')),
    'UFH review leads must explicitly state that no eligibility assessment has been made')
  const ufhExtended = COURSES.find((course) => course.id === 'ufh-bsc-agriculture-soil-science-extended')
  assert.ok(ufhExtended?.pathway && ufhExtended.minAps === 27,
    'UFH Science and Agriculture extended routes must remain distinct from their mainstream programme')
  const ufhAgriculture = COURSES.find((course) => course.id === 'ufh-bachelor-agriculture')
  assert.equal(ufhAgriculture?.requirements.find((requirement) =>
    requirement.anyOf.includes('maths') && requirement.anyOf.includes('maths-lit'),
  )?.minimumBySubject?.['maths-lit'], 60,
  'UFH Bachelor of Agriculture must preserve its higher Mathematical Literacy subject threshold')

  const ufhLawExtended = COURSES.find((course) => course.id === 'ufh-llb-extended')
  assert.ok(ufhLawExtended?.pathway && ufhLawExtended.minAps === 28,
    'UFH LLB Extended must remain separate and retain the published conditional APS note')
  assert.ok(ufhLawExtended?.requirements.some((requirement) => requirement.anyOf.includes('tech-maths')),
    'UFH LLB Extended must include the published Technical Mathematics alternative')
  const ufhCropsExtended = COURSES.find((course) => course.id === 'ufh-bsc-agriculture-crops-extended')
  assert.ok(ufhCropsExtended?.pathway && ufhCropsExtended.minAps === 27,
    'UFH Crops ECP must remain a separate 2027 route')
  const ufhExtension = COURSES.find((course) => course.id === 'ufh-bachelor-agriculture-agricultural-extension')
  assert.equal(ufhExtension?.minApsBySubject?.['maths-lit'], 29,
    'UFH Agricultural Extension must preserve APS 29 for the Mathematical Literacy route')
  const ufhExtensionEcp = COURSES.find((course) => course.id === 'ufh-bachelor-agriculture-agricultural-extension-extended')
  assert.equal(ufhExtensionEcp?.minApsBySubject?.['maths-lit'], 28,
    'UFH Agricultural Extension ECP must preserve APS 28 for the Mathematical Literacy route')
  assert.ok(['ufh-bachelor-fine-art', 'ufh-bachelor-library-information-science', 'ufh-bachelor-music',
    'ufh-bachelor-social-science-communication', 'ufh-bachelor-arts-philosophy-politics-law']
    .every((id) => ufhCourses.some((course) => course.id === id)),
  'UFH Humanities 2027 catalogue must include the published Fine Art, Library and Information Science, Music, Communication, and Philosophy/Politics/Law routes')
  assert.ok(ufhCourses.every((course) =>
    evaluateCourse(course, ufh, profile([
      ['english-fal', 95], ['sepedi-hl', 95], ['maths', 95],
      ['maths-lit', 95], ['tech-maths', 95], ['physical-sciences', 95],
      ['life-sciences', 95], ['geography', 95], ['agricultural-sciences', 95],
      ['accounting', 95], ['business-studies', 95], ['economics', 95],
      ['it', 95], ['dramatic-arts', 95], ['life-orientation', 95],
    ])).status === 'review'),
  'All UFH research leads must remain review-only even when a learner enters high marks across every subject')
  assert.ok(ufhCourses.every((course) =>
    evaluateCourse(course, ufh, profile([
      ['english-fal', 95], ['sepedi-hl', 95], ['maths', 95],
      ['maths-lit', 95], ['tech-maths', 95], ['physical-sciences', 95],
      ['life-sciences', 95], ['geography', 95], ['agricultural-sciences', 95],
      ['accounting', 95], ['business-studies', 95], ['economics', 95],
      ['it', 95], ['dramatic-arts', 95], ['life-orientation', 95],
    ])).aps.total === 0),
  'No UFH research lead may calculate an unofficial APS while the institution method remains pending')

  const smu = UNIVERSITY_MAP.smu
  const smuCourses = COURSES.filter((course) => course.uni === 'smu')
  assert.equal(smu.method, 'pending',
    'SMU must remain pending while its current school pages do not establish one common APS conversion')
  assert.equal(smu.max, 0,
    'SMU must keep its university-wide calculator disabled while the school methods conflict')
  assert.equal(smu.planningNotice?.sourceYear, 2027,
    'SMU application dates must be scoped to the official 2027 application cycle')
  assert.equal(smu.planningNotice?.sourceUrl, 'https://www.smu.ac.za/students/apply/online-application/',
    'SMU application dates must link to the official university application instructions')
  assert.equal(smu.planningNotice?.sourceLabel, 'View SMU 2027 application instructions',
    'SMU application link must not be mislabeled as an academic calendar')
  assert.ok(
    smu.planningNotice?.text.includes('opened on 1 April 2026') &&
    smu.planningNotice.text.includes('closed on 31 July 2026') &&
    smu.planningNotice.text.includes('cannot be submitted after the closing date') &&
    smu.planningNotice.text.includes('up to two study choices') &&
    smu.planningNotice.text.includes('does not verify the intake-year applicability'),
    'SMU learner guidance must preserve the official cycle dates, two-choice limit and distinction from admission-rule verification',
  )
  assert.deepEqual(smu.planningNotice?.events, [{
    id: 'undergraduate-application-window',
    title: 'Published 2027 undergraduate application period',
    startDate: '2026-04-01',
    endDate: '2026-07-31',
  }], 'SMU event data must preserve the official 2027 undergraduate application window')
  assert.equal(getCalendarEventStatus('2026-04-01', '2026-07-31', new Date(2026, 11, 23, 12)), 'passed',
    'SMU 2027 undergraduate application window must show as passed on 23 December 2026')
  assert.ok(smu.methodNote.includes('APS minimums (38 and 37)') &&
    smu.methodNote.includes('pre-selection scores (29 and 23)'),
  'SMU card must distinguish the Medicine/Dentistry APS minima from their separate pre-selection scores')
  assert.ok(smu.methodNote.includes('0–29%=1') && smu.methodNote.includes('80–100%=7'),
    'SMU card must preserve every lower and upper NSC band published by the live Medicine and Dentistry pages')
  assert.ok(smu.methodNote.includes('five-subject pre-selection score, not the 38-point APS'),
    'SMU guidance must not confuse the MBChB pre-selection score with its APS minimum')
  assert.ok(smu.methodNote.includes('21-point route plus Computer Literacy at NQF Level 3'),
    'SMU guidance must distinguish the current BNAM programme-page route from the broader Nursing admissions-page route')
  assert.ok(smuCourses.every((course) =>
    course.admissionReview.includes('0–29%=1') &&
    course.admissionReview.includes('only 50–100% bands') &&
    course.admissionReview.includes('do not establish one common'),
  ), 'Every SMU programme lead must carry the same current-school-rule caveat without enabling institution-wide scoring')
  assert.ok(smu.methodNote.includes('32-point MBChB-ECP I table') && smu.methodNote.includes('BMCA01'),
    'SMU card must preserve the distinct Medicine ECP threshold and programme code')
  assert.ok(smu.methodNote.includes('50–100%') && smu.methodNote.includes('BPRA01/BPHA01'),
    'SMU card must preserve Pharmacy’s incomplete conversion table and programme-code conflict')
  assert.ok(smu.methodNote.includes('combined first-four score 16') &&
    smu.methodNote.includes('programme-specific constructions'),
  'SMU card must preserve the Health Care Sciences route variation')
  assert.ok(smu.methodNote.includes('SMU 2026/2027 Undergraduate Prospectus') &&
    smu.methodNote.includes('flip-book target does not expose inspectable prospectus pages'),
  'SMU learner guidance must acknowledge the official 2026/2027 prospectus link without implying that its inaccessible viewer confirms a common APS formula')
  assert.equal(smuCourses.length, 20,
    'SMU should expose 20 source-linked programme research leads including the distinct, review-only Medicine ECP route')
  assert.ok(smuCourses.every((course) =>
    course.sourceYear === undefined &&
    course.programmeSourceLabel?.includes('intake year not stated') &&
    Boolean(course.programmeSourceUrl?.startsWith('https://www.smu.ac.za/')) &&
    Boolean(course.admissionReview) &&
    course.minAps > 0,
  ), 'Every SMU lead must retain its official source and review warning without inventing an intake year')
  const smuTestProfile = profile([
    ['english-fal', 95], ['sepedi-hl', 95], ['maths', 95],
    ['maths-lit', 95], ['physical-sciences', 95], ['life-sciences', 95],
    ['agricultural-sciences', 95], ['accounting', 95], ['economics', 95],
    ['geography', 95], ['history', 95], ['business-studies', 95],
    ['life-orientation', 95], ['it', 95], ['tourism', 95],
  ])
  const smuLeads = matchesForUniversity(smu, smuTestProfile)
  assert.equal(smuLeads.length, 20,
    'SMU research leads must be discoverable through the university results workflow')
  assert.ok(smuLeads.every((match) =>
    match.status === 'review' &&
    match.aps.total === 0 &&
    match.apsShort === 0 &&
    match.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated')),
  ), 'No SMU programme lead may produce an APS score, a points deficit or an eligibility decision while its method remains pending')
  const smuPointBasedCourses = smuCourses.filter((course) => ['School of Health Care Sciences', 'School of Science and Technology'].includes(course.faculty))
  assert.ok(smuPointBasedCourses.every((course) => course.requirements.length > 0 && course.requirements.every((requirement) => requirement.min === 0 && requirement.publishedThresholdText?.includes('SMU points'))),
    'SMU Health Care Sciences and Science/Technology subject points must not be converted into unsupported NSC percentages')
  const smuNursing = COURSES.find((course) => course.id === 'smu-nursing-midwifery')
  assert.equal(smuNursing?.programmeCode, undefined, 'SMU Nursing abbreviation BNAM must not be promoted to a qualification code')
  assert.ok(smuNursing?.thresholdDescription?.includes('APS 25') && smuNursing.thresholdDescription.includes('21-point'), 'SMU Nursing must disclose both conflicting NSC constructions')
  assert.equal(smuNursing?.admissionAlternatives?.length, 2, 'SMU Nursing must display both NSC routes separately')
  assert.ok(smuNursing?.admissionAlternatives?.[0].description.includes('combined score of at least 16'), 'SMU Nursing must preserve the admissions-page combined-score alternative')
  assert.ok(smuNursing?.admissionAlternatives?.[1].description.includes('21 NSC points') && smuNursing.admissionAlternatives[1].description.includes('NQF Level 3'), 'SMU Nursing must preserve the 21-point route and Computer Literacy condition')
  assert.ok(smuNursing?.supportingSources?.some((source) => source.url === 'https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/'), 'SMU Nursing must link the separate official programme-page evidence')
  const smuMedicine = COURSES.find((course) => course.id === 'smu-mbchb')
  assert.equal(smuMedicine?.minAps, 38,
    'SMU MBChB must preserve the published minimum total of 38')
  assert.ok(smuMedicine?.requirements.some((requirement) => requirement.anyOf.includes('life-orientation')),
    'SMU MBChB entry criteria must retain Life Orientation as a separately listed requirement')
  assert.equal(smuMedicine?.requirements.filter((requirement) =>
    requirement.anyOf.some((subject) => !['english-hl', 'english-fal', 'maths', 'physical-sciences', 'life-sciences', 'life-orientation'].includes(subject)),
  ).length, 2,
  'SMU MBChB must keep its two additional-subject thresholds as distinct requirements')
  const smuOralHygiene = COURSES.find((course) => course.id === 'smu-oral-hygiene')
  assert.equal(smuOralHygiene?.minApsBySubject?.['maths-lit'], 31,
    'SMU Oral Hygiene must preserve the separate Mathematical Literacy APS minimum')
  assert.equal(smuOralHygiene?.requirements.find((requirement) =>
    requirement.anyOf.includes('maths-lit'),
  )?.minimumBySubject?.['maths-lit'], 80,
  'SMU Oral Hygiene must preserve the published higher Mathematical Literacy percentage threshold')
  const smuPharmacy = COURSES.find((course) => course.id === 'smu-bpharm')
  assert.equal(smuPharmacy?.programmeCode, 'BPHA01',
    'SMU Pharmacy catalogue code should follow the School programme list and Registrar Enrolment Management Unit, which both publish BPHA01')
  assert.ok(smuPharmacy?.admissionReview?.includes('BPRA01') && smuPharmacy.admissionReview.includes('BPHA01'),
    'SMU Pharmacy admissions-page BPRA01 discrepancy must remain visible for institutional confirmation')
  assert.ok(
    smuPharmacy?.supportingSources?.some((source) => source.url === 'https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/') &&
    smuPharmacy.supportingSources.some((source) => source.url === 'https://www.smu.ac.za/explore-smu/departments/registrar/enrolment-management-unit/'),
    'SMU Pharmacy code must link to both official pages that independently identify BPHA01')
  assert.ok(smuPharmacy?.admissionReview?.includes('0–49% score bands') ||
    smuPharmacy?.admissionReview?.includes('0–49 score bands'),
    'SMU Pharmacy must continue to disclose that the lower NSC conversion bands are missing')
  const smuMedicineEcp = COURSES.find((course) => course.id === 'smu-mbchb-ecp')
  assert.equal(smuMedicineEcp?.programmeCode, 'BMCA01',
    'SMU MBChB ECP must use the code published by the School of Medicine programme list')
  assert.equal(smuMedicineEcp?.minAps, 32,
    'SMU MBChB ECP must preserve its separately published 32-point table')
  assert.equal(smuMedicineEcp?.pathway, true,
    'SMU MBChB ECP must remain a distinct extended pathway, not be merged into mainstream MBChB')
  assert.ok(smuMedicineEcp?.requirements.some((requirement) => requirement.anyOf.includes('life-orientation')),
    'SMU MBChB ECP must retain its separately listed Life Orientation Level 4 condition')
  assert.equal(smuMedicineEcp?.requirements.filter((requirement) =>
    requirement.label.includes('Two additional NSC subjects'),
  ).length, 1,
  'SMU MBChB ECP must preserve two additional subjects as a distinct subject-count requirement')
  assert.ok(smuMedicineEcp?.admissionReview?.includes('does not identify the applicable intake year'),
    'SMU MBChB ECP must remain review-only until its intake-year applicability is confirmed')



  const mut = UNIVERSITY_MAP.mut
  const mutCourses = COURSES.filter((course) => course.uni === 'mut')
  const mut2027Courses = mutCourses.filter((course) => course.sourceYear === 2027)
  const mutCurrentPageLeads = mutCourses.filter((course) => course.sourceYear === undefined)
  const mutAccessRoutes = mut2027Courses.filter((course) => course.id.startsWith('mut-access-'))
  assert.equal(mut.method, 'pending',
    'MUT must remain pending while its general points table omits the lower bands and the university-wide LO rule')
  assert.equal(mut.max, 0,
    'MUT must not expose an APS scale while the university-wide conversion and subject rules remain unresolved')
  assert.equal(mut.planningNotice?.sourceYear, 2027,
    'MUT planning dates must be explicitly scoped to the 2027 institutional calendar')
  assert.equal(mut.planningNotice?.sourceUrl, 'https://www.mut.ac.za/wp-content/uploads/2026/12/Institutional-Calendar-2027.pdf',
    'MUT planning notice must link directly to the official 2027 University Calendar')
  const mutPlanningText = mut.planningNotice?.text ?? ''
  assert.ok(
    mutPlanningText.includes('11 January 2027') &&
    mutPlanningText.includes('18–22 January 2027') &&
    mutPlanningText.includes('1–12 February 2027') &&
    mutPlanningText.includes('not confirmation that a programme is accepting applications'),
    'MUT calendar milestones must be displayed with dates and a warning that they do not prove application availability',
  )
  assert.deepEqual(mut.planningNotice?.events, [
    { id: 'candidate-selection', title: 'Selection of candidates for 2027', startDate: '2027-01-11' },
    { id: 'new-student-registration', title: 'Registration of new annual and semester students', startDate: '2027-01-18', endDate: '2027-01-22' },
    { id: 'late-registration', title: 'Late registration', startDate: '2027-02-01', endDate: '2027-02-12' },
  ], 'MUT calendar data must preserve the three dates and ranges exactly as published in its official 2027 calendar')
  assert.ok(
    mut.methodNote.includes('best five') &&
    mut.methodNote.includes('intake year not stated') &&
    mut.methodNote.includes('0–39%') &&
    mut.methodNote.includes('2026 edition') &&
    mut.methodNote.includes('best six excluding LO') &&
    mut.methodNote.includes('25/23 points') &&
    mut.methodNote.includes('current ICT page says 24/23') &&
    mut.methodNote.includes('historical, not a verified 2027 policy'),
    'MUT learner guidance must distinguish the undated best-five page, 2026 prospectus, current ICT figures and historical-only six-subject rule without calculating a score',
  )
  assert.equal(mut2027Courses.length, 26,
    'MUT should expose 26 dated 2027 CAO Handbook routes without enabling the institutional calculator')
  assert.equal(mutCurrentPageLeads.length, 3,
    'MUT should separately expose three current departmental webpage leads whose intake year is not stated')
  assert.equal(mutCourses.length, 29,
    'MUT should keep 26 dated 2027 CAO routes and three undated current-page leads as separate records')
  assert.deepEqual(
    mutAccessRoutes.map((course) => course.programmeCode).sort(),
    ['MN-M-ANA', 'MN-M-BUB', 'MN-M-CEB', 'MN-M-CVB', 'MN-M-EEB', 'MN-M-MEB', 'MN-M-SVB'],
    'MUT alternative access routes must preserve all seven CAO 2027 programme codes',
  )
  assert.ok(mutAccessRoutes.every((course) =>
    course.minAps === 0 &&
    course.scoreType === 'not-calculated' &&
    course.pathway === true &&
    course.campuses?.includes('Main Campus (Umlazi)') &&
    course.programmeSourceLabel === 'CAO Handbook Entry 2027 — alternative access route' &&
    course.admissionReview &&
    !course.applicationDeadline,
  ), 'MUT access routes must remain unscored, source-labelled, campus-scoped and free of stale 2026 deadlines')
  assert.deepEqual(
    Object.fromEntries(mutAccessRoutes.map((course) => [course.programmeCode, course.note?.match(/published duration ([^.]+)\./)?.[1] ?? 'not stated'])),
    {
      'MN-M-ANA': '6 months',
      'MN-M-BUB': '1 year',
      'MN-M-CEB': '6 months',
      'MN-M-CVB': '6 months',
      'MN-M-EEB': '6 months',
      'MN-M-MEB': 'not stated',
      'MN-M-SVB': '6 months',
    },
    'MUT access-course durations must match the CAO 2027 table without filling the blank Mechanical duration',
  )
  const mutElectricalAccess = mutAccessRoutes.find((course) => course.programmeCode === 'MN-M-EEB')
  assert.ok(
    mutElectricalAccess?.requirements.some((requirement) => requirement.anyOf.includes('english-hl') && requirement.min === 50) &&
    mutElectricalAccess.requirements.some((requirement) => requirement.anyOf.includes('english-fal') && requirement.min === 40),
    'MUT Electrical access route must preserve its separate Home Language Level 4 and FAL Level 3 requirements',
  )
  const mutSurveyingAccess = mutAccessRoutes.find((course) => course.programmeCode === 'MN-M-SVB')
  assert.ok(
    mutSurveyingAccess?.thresholdDescription?.includes('Maths/Technical Science') &&
    mutSurveyingAccess.note?.includes('preserved verbatim'),
    'MUT Surveying access route must retain the source ambiguity instead of normalizing the subject label',
  )
  const mutBuildingAccess = mutAccessRoutes.find((course) => course.programmeCode === 'MN-M-BUB')
  const mutBuildingNcv = mutBuildingAccess?.admissionAlternatives?.find((route) => route.label === 'NC(V) Level 4')
  assert.ok(
    mutBuildingNcv?.description.includes('Construction Materials and Construction Technology at Level 6') &&
    mutBuildingNcv.sourceUrl === 'https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf',
    'MUT Building access route must retain its distinct NC(V) Level 4 alternative and direct CAO source',
  )
  const expectedMutAlternativeLabels = {
    'MN-M-ANA': ['Senior Certificate', 'N3 qualification'],
    'MN-M-BUB': ['Senior Certificate', 'N3 qualification', 'NC(V) Level 4', 'Home Language achievement-rating route (code 4)'],
    'MN-M-CEB': ['Senior Certificate', 'N3/N4 qualification', 'NC(V) Level 4', 'GCE/GCSE/IGCSE/Cambridge School Certificate'],
    'MN-M-CVB': ['Senior Certificate', 'N3 qualification', 'GCE/GCSE/IGCSE/Cambridge School Certificate'],
    'MN-M-EEB': ['Senior Certificate', 'N3 qualification', 'GCE/GCSE/IGCSE/Cambridge School Certificate'],
    'MN-M-MEB': ['Senior Certificate', 'N3 qualification', 'GCE/GCSE/IGCSE/Cambridge School Certificate'],
    'MN-M-SVB': ['Senior Certificate', 'N3 qualification', 'NC(V) Level 4'],
  }
  for (const [programmeCode, expectedLabels] of Object.entries(expectedMutAlternativeLabels)) {
    const course = mutAccessRoutes.find((route) => route.programmeCode === programmeCode)
    assert.deepEqual(
      course?.admissionAlternatives?.map((route) => route.label),
      expectedLabels,
      `MUT ${programmeCode} must keep its separately published qualification-system routes distinct`,
    )
    assert.ok(
      course?.admissionAlternatives?.every((route) =>
        route.sourceUrl === 'https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf'),
      `MUT ${programmeCode} alternatives must link to the official CAO 2027 Handbook`,
    )
  }
  assert.ok(
    ['mut-access-building', 'mut-access-chemical-engineering', 'mut-access-civil-engineering', 'mut-access-electrical-engineering', 'mut-access-mechanical-engineering', 'mut-access-surveying']
      .every((id) => COURSES.find((course) => course.id === id)?.note?.includes('may not be repeated')),
    'MUT access-course non-repeat restrictions must remain visible where the CAO handbook publishes them',
  )
  assert.ok(mut2027Courses.every((course) =>
    course.programmeSourceUrl?.startsWith('https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027') &&
    Boolean(course.programmeCode) &&
    Boolean(course.admissionReview),
  ), 'Every MUT 2027 route must carry an official CAO source, programme code, source year and pending-method review warning')
  assert.ok(mutCurrentPageLeads.every((course) =>
    !course.sourceYear &&
    course.programmeSourceUrl?.startsWith('https://www.mut.ac.za/faculty-of-management-sciences/') &&
    Boolean(course.saqaId) &&
    Boolean(course.admissionReview?.includes('does not identify an intake year')),
  ), 'Current MUT webpage leads must be clearly separated from verified 2027 CAO routes')
  assert.ok(mutCurrentPageLeads.every((course) =>
    course.programmeSourceLabel === 'Current MUT departmental page — intake year not stated',
  ), 'MUT current-page source links must explicitly disclose that the page does not identify an intake year')
  assert.ok(
    ['mut-diploma-human-resource-management-current-page', 'mut-diploma-marketing-current-page'].every((id) =>
      Boolean(COURSES.find((course) => course.id === id)?.programmeCode)),
    'MUT HRM and Marketing leads should keep their visible programme codes from the official faculty index')
  assert.equal(COURSES.find((course) => course.id === 'mut-diploma-public-management-current-page')?.programmeCode, undefined,
    'MUT Public Management must not inherit the Public Administration code while the naming discrepancy remains unresolved')
  assert.deepEqual(
    Object.fromEntries(mut2027Courses.filter((course) => course.minAps > 0).map((course) => [course.programmeCode, course.minAps])),
    {
      'MN-M-DOT': 25,
      'MN-M-DPN': 25,
      'MN-M-DP5': 25,
      'MN-M-DCP': 25,
      'MN-M-DC4': 25,
      'MN-M-DCX': 22,
      'MN-M-DCN': 28,
      'MN-M-BNT': 34,
      'MN-M-DAT': 25,
      'MN-M-DFP': 25,
      'MN-M-DFY': 25,
    },
    'MUT numeric programme minima must match the explicit 2027 CAO Handbook values only'
  )
  assert.ok(mut2027Courses.filter((course) => course.minAps === 0).every((course) =>
    Boolean(course.thresholdDescription?.includes('no numeric points total')) &&
    course.admissionReview,
  ), 'MUT routes with no numeric CAO points total must keep descriptive thresholds rather than invented scores')
  assert.equal(COURSES.find((course) => course.id === 'mut-diploma-mechanical-engineering')?.requirements.some((requirement) =>
    requirement.anyOf.includes('mechanical-tech'),
  ), false, 'MUT Mechanical Technology Level 4 is recommended in the source and must not be enforced as compulsory')
  assert.equal(COURSES.find((course) => course.id === 'mut-diploma-office-management-technology')?.requirements.some((requirement) =>
    requirement.anyOf.includes('life-orientation'),
  ), false, 'MUT Office Management’s course-specific LO exclusion must not be converted into a university-wide score formula')
  const mutOfficeManagement = COURSES.find((course) => course.id === 'mut-diploma-office-management-technology')
  assert.ok(mutOfficeManagement?.supportingSources?.some((source) =>
    source.url === 'https://www.mut.ac.za/faculty-of-management-sciences/department-of-office-technology/' &&
    source.label.includes('intake year not stated'),
  ), 'MUT Office Management should retain its current department page as a supplementary, undated source')
  const mutMarketing = COURSES.find((course) => course.id === 'mut-diploma-marketing-current-page')
  assert.ok(mutMarketing?.minAps === 25 &&
    mutMarketing.saqaId === '96863' &&
    mutMarketing.requirements.some((requirement) =>
      requirement.anyOf.includes('maths-lit') && requirement.minimumBySubject?.['maths-lit'] === 50) &&
    mutMarketing.requirements.some((requirement) => requirement.minSubjects === 4 && requirement.min === 30),
  'MUT Marketing current-page lead should preserve its 25-point published minimum, programme identifier and full NSC subject basket')
  assert.ok(mutMarketing?.note?.includes('Life Orientation and Level 1–2 subjects'),
    'MUT Marketing should preserve its explicit LO and lower-achievement-level exclusions')
  assert.ok(mutMarketing?.thresholdDescription?.includes('four other subjects at Level 3+') &&
    mutMarketing.thresholdDescription.includes('Life Orientation and Levels 1–2 are excluded') &&
    mutMarketing.admissionReview?.includes('does not identify an intake year'),
    'MUT Marketing summary must display the four additional subjects, explicit exclusions and undated source status')
  const mutHrm = COURSES.find((course) => course.id === 'mut-diploma-human-resource-management-current-page')
  assert.ok(mutHrm?.minAps === 25 &&
    mutHrm.saqaId === '96861' &&
    mutHrm.requirements.some((requirement) =>
      requirement.anyOf.includes('english-hl') && requirement.minimumBySubject?.['english-fal'] === 40),
  'MUT Human Resource current-page lead should retain its 25-point minimum, SAQA identifier and English thresholds')
  assert.ok(mutHrm?.note?.includes('does not state whether Life Orientation is included'),
    'MUT Human Resource record must disclose the unresolved Life Orientation handling instead of inferring it')
  assert.ok(mutHrm?.thresholdDescription?.includes('any other four subjects at Level 3+') &&
    mutHrm.thresholdDescription.includes('does not specify whether LO is included') &&
    mutHrm.admissionReview?.includes('does not identify an intake year'),
    'MUT Human Resource summary must display the four additional Level 3 subjects, unresolved LO scope and undated source status')
  const mutPublicManagement = COURSES.find((course) => course.id === 'mut-diploma-public-management-current-page')
  assert.ok(mutPublicManagement?.minAps === 25 &&
    mutPublicManagement.saqaId === '72290' &&
    mutPublicManagement.programmeCode === undefined &&
    mutPublicManagement.note?.includes('does not assume that code maps to the department page title') &&
    mutPublicManagement.requirements.some((requirement) =>
      requirement.anyOf.includes('english-hl') && requirement.minimumBySubject?.['english-fal'] === 40) &&
    mutPublicManagement.thresholdDescription?.includes('25-point minimum explicitly excluding Life Orientation') &&
    mutPublicManagement.thresholdDescription.includes('N6 route at 60% average') &&
    mutPublicManagement.admissionReview?.includes('does not identify an intake year'),
  'MUT Public Management must retain its current-page minimum, explicit LO exclusion and N6 alternative without assuming the conflicting Public Administration code')
  assert.ok(COURSES.find((course) => course.id === 'mut-diploma-agriculture-animal-production')?.requirements.some((requirement) =>
    requirement.minimumBySubject?.['maths-lit'] === 50,
  ), 'MUT Agriculture must preserve the higher Mathematical Literacy Level 4 threshold separately from Mathematics/Technical Mathematics Level 3')


  const uzuluCourses = COURSES.filter((course) => course.uni === 'uzulu')
  const uzuluHandbookCourses = uzuluCourses.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf',
  )
  const uzuluAdditionalCaoLeads = uzuluCourses.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/download/New_Programmes.html',
  )
  assert.equal(uzuluCourses.length, 22,
    'UNIZULU should expose nine detailed CAO Handbook routes, ten additional 2027 CAO Education listings and three undated Computer Science programme-page leads while its institutional calculator remains disabled')
  assert.equal(uzuluHandbookCourses.length, 9,
    'Nine UNIZULU CAO Handbook routes must retain their detailed published minimums')
  assert.ok(uzuluHandbookCourses.every((course) =>
    course.sourceYear === 2027 &&
    Boolean(course.programmeCode) &&
    Boolean(course.admissionReview),
  ), 'Every detailed UNIZULU CAO Handbook route must carry a source year, programme code and pending-method review warning')
  assert.deepEqual(
    Object.fromEntries(uzuluHandbookCourses.map((course) => [course.programmeCode, course.minAps])),
    {
      'ZU-M-BCN': 28,
      'ZU-A-AB2': 26,
      'ZU-A-AES': 26,
      'ZU-A-AAA': 26,
      'ZU-A-AHU': 26,
      'ZU-M-HMP': 28,
      'ZU-M-HYM': 28,
      'ZU-M-HYP': 28,
      'ZU-R-AC2': 22,
    },
    'UNIZULU programme minimums must match the explicit 2027 CAO Handbook values'
  )
  assert.equal(uzuluAdditionalCaoLeads.length, 10,
    'Ten additional UNIZULU BEd specialisation leads must be recorded from the CAO additional-programmes page')
  assert.ok(uzuluAdditionalCaoLeads.every((course) =>
    course.sourceYear === 2027 &&
    course.minAps === 0 &&
    course.applicationDeadline === '2026-11-30' &&
    course.thresholdDescription?.includes('does not display the detailed minimum entry requirements') &&
    Boolean(course.admissionReview) &&
    course.requirements.length === 0,
  ), 'UNIZULU additional CAO leads must record only visible index facts and leave detailed admission rules unmodelled')
  assert.equal(new Set(uzuluAdditionalCaoLeads.map((course) => course.programmeCode)).size, 10,
    'Every additional UNIZULU CAO programme lead must keep its distinct official code')
  assert.equal(COURSES.find((course) => course.id === 'uzulu-hcert-accountancy')?.nscEndorsement, undefined,
    'UNIZULU Higher Certificate must not be mislabeled as a bachelor or diploma endorsement')

  const vut = UNIVERSITY_MAP.vut
  const vutCourses = COURSES.filter((course) => course.uni === 'vut')
  assert.equal(vut.method, 'pending',
    'VUT must remain pending because the new faculty prospectuses do not establish one common subject aggregation rule')
  assert.ok(vut.methodNote.includes('0–29% = 1') && vut.methodNote.includes('90–100% = 8') &&
    vut.methodNote.includes('six academic examination components plus LO') &&
    vut.methodNote.includes('does not explicitly say whether that list defines the APS subject set') &&
    vut.methodNote.includes('named bonuses stack with the category bonuses') &&
    vut.methodNote.includes('2027 prospectus gives a six-subject cap for IT and Extended IT') &&
    vut.methodNote.includes('undated live FACS page also displays a six-subject cap for Non-Destructive Testing') &&
    vut.methodNote.includes('2027 NDT prospectus row does not expressly repeat that cap') &&
    vut.methodNote.includes('partial 40–99% conversion key') &&
    vut.methodNote.includes('seven-best-subject rule') &&
    vut.methodNote.includes("'Max 3'") &&
    vut.methodNote.includes('route-level Human Sciences and Engineering & Technology thresholds') &&
    vut.methodNote.includes('official Human Sciences prospectus currently linked by VUT') &&
    vut.methodNote.includes('internal inconsistency in the historical source') &&
    vut.methodNote.includes('23/26 points and six prescribed subjects') &&
    vut.methodNote.includes('2027 general brochure gives 22/24'),
    'VUT institution card must state the FMS NSC subject-list gap, separate N3/N4 method, FACS IT-only six-subject cap and Medical Laboratory LO caveat')
  assert.equal(vut.max, 0,
    'VUT must remain unscored while the common NSC subject aggregation rule is unresolved')
  assert.equal(vut.planningNotice?.sourceYear, 2027,
    'VUT planning notice must be scoped to the 2027 registration cycle')
  assert.equal(vut.planningNotice?.sourceUrl, 'https://vut.ac.za/registration/',
    'VUT planning notice must link to the official 2027 registration portal')
  assert.equal(vut.planningNotice?.sourceLabel, 'View VUT 2027 registration portal')
  assert.deepEqual(vut.planningNotice?.supportingSources, [{
    label: 'VUT 2027 application status and closing notice',
    url: 'https://vut.ac.za/how-to-apply/',
  }], 'VUT application closure must be linked separately from the registration portal')
  assert.ok(
    vut.planningNotice?.text.includes('currently marks 2027 online applications as closed') &&
    vut.planningNotice.text.includes('not a reopening of applications') &&
    vut.planningNotice.text.includes('no walk-ins will be permitted') &&
    vut.planningNotice.text.includes('does not automatically guarantee registration'),
    'VUT guidance must distinguish closed applications from quota-limited registration and preserve the non-guarantee warning',
  )
  assert.deepEqual(vut.planningNotice?.events, [
    {
      id: 'first-time-entrant-registration',
      title: 'First-time entrant registration opens (until programme quotas are filled)',
      startDate: '2027-01-18',
    },
    {
      id: 'classes-commence',
      title: 'Classes commence',
      startDate: '2027-02-01',
    },
  ], 'VUT first-time entrant registration and class-start dates must match the official 2027 portal')
  assert.equal(vutCourses.length, 46,
    'VUT should expose 46 programme routes from its official 2027 minimum-requirements document')
  assert.ok(SUBJECTS.some((subject) =>
    subject.key === 'hospitality-studies' && subject.label === 'Hospitality Studies',
  ), 'The learner subject selector must include Hospitality Studies as a CAPS subject')
  const vutFoodService = vutCourses.find((course) => course.id === 'vut-dip-food-service-management')
  assert.ok(vutFoodService?.requirements.some((requirement) =>
    requirement.label === 'One listed hospitality or business subject' &&
    requirement.anyOf.includes('hospitality-studies') &&
    requirement.anyOf.includes('tourism') &&
    requirement.anyOf.includes('accounting') &&
    requirement.anyOf.includes('business-studies') &&
    requirement.anyOf.includes('consumer-studies'),
  ), 'VUT Food Service Management must accept Hospitality Studies and the other listed NSC subject alternatives')
  const vutFacsUrl = 'https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf'
  const vutFmsUrl = 'https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf'
  const vutGeneralUrl = 'https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf'
  const vutFacsCourses = vutCourses.filter((course) => course.faculty.startsWith('Applied and Computer Sciences'))
  const vutFmsCourses = vutCourses.filter((course) =>
    course.faculty.startsWith('Management Sciences —') && course.id !== 'vut-dip-operations-management',
  )
  assert.ok(vutCourses.every((course) =>
    course.sourceYear === 2027 &&
    [vutFacsUrl, vutFmsUrl, vutGeneralUrl].includes(course.programmeSourceUrl) &&
    course.programmeSourceLabel === (
      course.programmeSourceUrl === vutFacsUrl
        ? '2027 VUT Faculty of Applied & Computer Sciences Prospectus'
        : course.programmeSourceUrl === vutFmsUrl
          ? '2027 VUT Faculty of Management Sciences Prospectus'
          : 'VUT 2027 Undergraduate Minimum Admission Requirements'
    ) &&
    Boolean(course.admissionReview) &&
    course.minAps > 0,
  ), 'Every VUT programme lead must retain an official 2027 source with a faculty-specific or general source label, published threshold and review warning')
  assert.equal(vutFacsCourses.length, 8,
    'All eight Applied & Computer Sciences routes must be linked to the faculty 2027 prospectus')
  assert.ok(vutFacsCourses.every((course) => course.programmeSourceUrl === vutFacsUrl),
    'Applied & Computer Sciences records must link to the 2027 faculty prospectus')
  assert.equal(vutFmsCourses.length, 8,
    'Eight programme records represented in the 2027 Management Sciences prospectus must be identified')
  assert.ok(vutFmsCourses.every((course) => course.programmeSourceUrl === vutFmsUrl),
    'Management Sciences records must link to the 2027 faculty prospectus')
  assert.ok(vutCourses.filter((course) =>
    !vutFacsCourses.includes(course) && !vutFmsCourses.includes(course),
  ).every((course) => course.programmeSourceUrl === vutGeneralUrl),
  'Engineering, Human Sciences and Operations Management leads must retain the source that supports their published route details')
  const vutMechanical = COURSES.find((course) => course.id === 'vut-dip-engineering-mechanical')
  const vutMechanicalExtended = COURSES.find((course) => course.id === 'vut-dip-engineering-extended-mechanical')
  assert.ok(vutMechanical && vutMechanical.minAps === 24 &&
    vutMechanical.requirements.some((requirement) => requirement.anyOf.includes('maths')) &&
    vutMechanical.requirements.some((requirement) => requirement.anyOf.includes('physical-sciences')),
  'VUT mainstream Mechanical Engineering must preserve its 24-point minimum and compulsory subject thresholds')
  assert.ok(vutMechanicalExtended?.pathway && vutMechanicalExtended.minAps === 22,
    'VUT four-year extended Mechanical Engineering must remain a separate 22-point pathway')
  const vutBed = COURSES.find((course) => course.id === 'vut-bed-senior-phase-fet')
  assert.ok(vutBed?.sourceYear === 2027 &&
    vutBed.minApsBySubject?.maths === 22 &&
    vutBed.minApsBySubject?.['maths-lit'] === 24 &&
    vutBed.supportingSources?.some((source) =>
      source.url === 'https://vut.ac.za/faculty-of-human-sciences/' &&
      source.label.includes('current Prospectus link')) &&
    vutBed.supportingSources?.some((source) =>
      source.url === 'https://vut.ac.za/wp-content/uploads/2026/03/Prospectus-Faculty-of-Human-Sciences-2025.pdf#page=9' &&
      source.label.includes('download filename says 2025') &&
      source.label.includes('historical BEd cross-check only')) &&
    vutBed.note.includes('six prescribed school subjects') &&
    vutBed.note.includes('23 points with Mathematics or 26 with Mathematical Literacy') &&
    vutBed.note.includes('detailed BEd qualification table immediately afterwards instead states 22 / 24 points') &&
    vutBed.note.includes('internal inconsistency in the historical source') &&
    vutBed.note.includes('2027 route'),
  'VUT BEd must retain the current 2027 22/24 requirement, cite the live linked 2026 edition despite its 2025 filename, and disclose the 2026 source internal conflict')
  const vutHumanSciencesUrl = 'https://vut.ac.za/human-sciences-programmes-vaal-university-of-technology/'
  const vutHumanSciencesCourses = vutCourses.filter((course) => course.faculty === 'Human Sciences')
  assert.equal(vutHumanSciencesCourses.length, 11,
    'VUT Human Sciences must retain all 11 routes listed on the current official faculty page')
  assert.ok(vutHumanSciencesCourses.every((course) =>
    course.supportingSources?.some((source) =>
      source.url === vutHumanSciencesUrl &&
      source.label.includes('intake year not stated') &&
      source.label.includes('cross-check only'),
    ),
  ), 'All 11 VUT Human Sciences routes must link to the current undated faculty page without treating it as a 2027 primary source')
  const vutTourism = vutHumanSciencesCourses.find((course) => course.id === 'vut-dip-tourism-management')
  assert.ok(vutTourism?.minApsBySubject?.maths === 20 &&
    vutTourism.minApsBySubject?.['maths-lit'] === 21 &&
    vutTourism.note.includes('2027 brochure value is retained') &&
    vutTourism.note.includes('Mathematics/Technical Mathematics at Level 3'),
  'VUT Tourism must preserve the 2027 source thresholds while disclosing the undated live-page Mathematics discrepancy')
  const vutPublicRelations = vutHumanSciencesCourses.find((course) => course.id === 'vut-dip-public-relations-management')
  assert.ok(vutPublicRelations?.note.includes('2027 brochure value is retained') &&
    vutPublicRelations.note.includes('Mathematical Literacy at Level 4'),
  'VUT Public Relations must preserve the 2027 source threshold while disclosing the undated live-page Mathematical Literacy discrepancy')
  const vutFis = COURSES.find((course) => course.id === "vut-dip-financial-information-systems")
  const vutFisMaths = vutFis?.requirements.find((requirement) => requirement.minimumBySubject)
  assert.equal(vutFisMaths?.minimumBySubject?.maths, 40,
    'VUT Accountancy Mathematics / Technical Mathematics requirement must reflect Level 3 (40%)')
  assert.equal(vutFisMaths?.minimumBySubject?.['maths-lit'], 60,
    'VUT Financial Information Systems Mathematical Literacy requirement must reflect Level 5 (60%)')
  const vutAudit = COURSES.find((course) => course.id === "vut-dip-internal-auditing")
  const vutAuditMaths = vutAudit?.requirements.find((requirement) => requirement.minimumBySubject)
  assert.equal(vutAuditMaths?.minimumBySubject?.['maths-lit'], 70,
    'VUT Internal Auditing Mathematical Literacy requirement must reflect Level 6 (70%)')
  const vutCma = COURSES.find((course) => course.id === 'vut-dip-cost-and-management-accounting')
  assert.ok(vutCma?.note.includes('Accounting and Mathematics as programme bonus subjects'),
    'VUT Cost and Management Accounting must retain the 2027 Accountancy bonus-subject note without calculating bonus points')
  assert.ok(vutFis?.note.includes('Accounting and Mathematics as programme bonus subjects') &&
    vutAudit?.note.includes('Accounting and Mathematics as programme bonus subjects'),
    'VUT Financial Information Systems and Internal Auditing must preserve their published programme bonus subjects')
  const vutHrm = COURSES.find((course) => course.id === 'vut-dip-human-resource-management')
  assert.ok(vutHrm?.requirements.some((requirement) =>
    requirement.label === 'One other subject at Level 4' && requirement.min === 50 && requirement.minSubjects === 1) &&
    vutHrm.requirements.some((requirement) =>
      requirement.label === 'Three additional subjects at Level 3 or higher' &&
      requirement.min === 40 && requirement.minSubjects === 3 && requirement.distinctFromPrevious === true),
    'VUT Human Resource Management must preserve its distinct Level 4 subject plus three additional Level 3 subjects')
  assert.ok(vutHrm.note.includes('minimum combined score 9'),
    'VUT Human Resource Management must disclose the three additional subjects minimum score of nine')
  const vutFmsAlternativeAps = {
    'vut-dip-financial-information-systems': { maths: 20, 'tech-maths': 20, 'maths-lit': 22 },
    'vut-dip-cost-and-management-accounting': { maths: 20, 'tech-maths': 20, 'maths-lit': 22 },
    'vut-dip-internal-auditing': { maths: 20, 'tech-maths': 20, 'maths-lit': 23 },
    'vut-dip-human-resource-management': { maths: 20, 'tech-maths': 20, 'maths-lit': 21 },
    'vut-dip-logistics-and-supply-chain-management': { maths: 20, 'tech-maths': 20, 'maths-lit': 21 },
    'vut-dip-marketing': { maths: 20, 'tech-maths': 20, 'maths-lit': 21 },
    'vut-dip-retail-business-management': { maths: 20, 'tech-maths': 20, 'maths-lit': 21 },
    'vut-dip-sport-management': { maths: 20, 'tech-maths': 20, 'maths-lit': 21 },
  }
  const vutFmsMathsLitMinimums = {
    'vut-dip-financial-information-systems': 60,
    'vut-dip-cost-and-management-accounting': 60,
    'vut-dip-internal-auditing': 70,
    'vut-dip-human-resource-management': 50,
    'vut-dip-logistics-and-supply-chain-management': 50,
    'vut-dip-marketing': 50,
    'vut-dip-retail-business-management': 50,
    'vut-dip-sport-management': 50,
  }
  for (const [id, alternatives] of Object.entries(vutFmsAlternativeAps)) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course, `VUT FMS 2027 route ${id} must be present`)
    assert.equal(course.minAps, 20,
      `VUT FMS route ${id} must preserve the base Mathematics/Technical Mathematics threshold`)
    assert.deepEqual(course.minApsBySubject, alternatives,
      `VUT FMS route ${id} must preserve its distinct Mathematics, Technical Mathematics and Mathematical Literacy APS thresholds`)
    assert.ok(course.requirements.some((requirement) =>
      requirement.anyOf.includes('maths-lit') &&
      requirement.minimumBySubject?.['maths-lit'] === vutFmsMathsLitMinimums[id]),
    `VUT FMS route ${id} must preserve its published NSC Mathematical Literacy subject-level threshold`)
  }
  for (const id of [
    'vut-dip-logistics-and-supply-chain-management',
    'vut-dip-marketing',
    'vut-dip-retail-business-management',
    'vut-dip-sport-management',
  ]) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course?.requirements.some((requirement) =>
      requirement.label === 'One other subject' && requirement.min === 50),
    `VUT FMS route ${id} must preserve the separate Level 4 other-subject requirement`)
  }
  const vutAnalytical = COURSES.find((course) => course.id === 'vut-dip-analytical-chemistry')
  const vutAnalyticalOtherSubjects = vutAnalytical?.requirements.find((requirement) => requirement.label === 'Any other three subjects')
  const vutAnalyticalPhysicalScience = vutAnalytical?.requirements.find((requirement) =>
    requirement.anyOf.includes('physical-sciences'),
  )
  assert.equal(vutAnalyticalPhysicalScience?.min, 50,
    'VUT Analytical Chemistry requires Physical Sciences or Technical Sciences Level 4 (50%)')
  assert.ok(vutAnalyticalPhysicalScience?.anyOf.includes('physical-sciences') &&
    vutAnalyticalPhysicalScience.anyOf.includes('tech-sciences'),
    'VUT Analytical Chemistry must accept both NSC Physical Sciences and Technical Sciences')
  assert.ok(vutAnalyticalOtherSubjects &&
    vutAnalyticalOtherSubjects.minSubjects === 3 &&
    vutAnalyticalOtherSubjects.publishedTotalPoints === 9 &&
    vutAnalyticalOtherSubjects.publishedThresholdText === 'Combined total of at least 9 VUT points across the three subjects' &&
    !vutAnalyticalOtherSubjects.anyOf.includes('life-orientation'),
  'VUT Analytical Chemistry must preserve the published combined 9-point requirement for any three other subjects without enabling calculation, not impose a separate 40% floor on each')
  const vutBiotech = COURSES.find((course) => course.id === 'vut-dip-biotechnology')
  const vutNdt = COURSES.find((course) => course.id === 'vut-dip-non-destructive-testing')
  assert.ok(vutAnalytical?.note.includes('Physical Sciences or Technical Sciences Level 4 (50%)') &&
    vutAnalytical.note.includes('Engineering Mathematics at 60%') &&
    vutAnalytical.note.includes('one point each for Pure Mathematics Level 5 and Physical Sciences Level 5') &&
    vutAnalytical.note.includes('not assessed by this learner-profile route'),
    'VUT Analytical Chemistry must distinguish the compulsory Level 4 Physical Sciences threshold from the separate Level 5 bonus and preserve the N4 alternatives')
  assert.ok(vutBiotech?.note.includes('Engineering Mathematics at 60%') &&
    vutBiotech.note.includes('Engineering Science at 60%') &&
    vutBiotech.note.includes('higher than Level 4') &&
    vutBiotech.note.includes('not calculated here'),
    'VUT Biotechnology must preserve N4 alternatives and its limited higher-than-Level-4 bonus note without inventing a bonus total')
  assert.ok(vutNdt?.note.includes('NC(V) Level 4') &&
    vutNdt.note.includes('Higher Certificate in Physical Sciences at NQF Level 5') &&
    vutNdt.note.includes('3–5 years of relevant industrial experience') &&
    vutNdt.note.includes('not evaluated from this NSC marks profile'),
    'VUT NDT must disclose its alternative entry routes without treating them as an NSC APS match')
  const vutEnvironmental = COURSES.find((course) => course.id === 'vut-dip-environmental-science')
  const vutEnvironmentalOtherSubjects = vutEnvironmental?.requirements.find((requirement) =>
    requirement.label === 'Any other three subjects',
  )
  assert.ok(vutEnvironmentalOtherSubjects?.minSubjects === 3 &&
    vutEnvironmentalOtherSubjects.publishedTotalPoints === 9 &&
    vutEnvironmentalOtherSubjects.distinctFromPrevious === true &&
    !vutEnvironmentalOtherSubjects.anyOf.includes('life-orientation') &&
    vutEnvironmentalOtherSubjects.publishedThresholdText === 'Combined total of at least 9 VUT points across the three subjects',
    'VUT Environmental Science must preserve the three distinct other-subject combined nine-point requirement excluding LO')
  const vutMls = COURSES.find((course) => course.id === 'vut-bhsc-medical-laboratory-science')
  const vutMlsOtherSubjects = vutMls?.requirements.find((requirement) =>
    requirement.label === 'Any other two subjects',
  )
  assert.ok(vutMlsOtherSubjects?.minSubjects === 2 &&
    vutMlsOtherSubjects.publishedTotalPoints === 10 &&
    vutMlsOtherSubjects.distinctFromPrevious === true &&
    !vutMlsOtherSubjects.anyOf.includes('life-orientation') &&
    vutMlsOtherSubjects.publishedThresholdText === 'Combined total of at least 10 VUT points across the two subjects',
    'VUT Medical Laboratory Science must preserve the two distinct other-subject combined ten-point requirement excluding LO')
  assert.ok(vutMls?.requirements.every((requirement) => !requirement.anyOf.includes('maths-lit')) &&
    vutMls.note.includes('Mathematical Literacy is not accepted'),
    'VUT Medical Laboratory Science must not accidentally offer a Mathematical Literacy route')
  assert.ok(vutMls?.note.includes("Life Orientation row marked 'Max 3'") &&
    vutMls.note.includes('does not add those points to the published 27 total'),
    'VUT Medical Laboratory Science must preserve the separate LO Max 3 row without adding it to the 27-point total that explicitly excludes LO')
  const vutAgriculture = COURSES.find((course) => course.id === 'vut-dip-agricultural-management')
  assert.ok(vutAgriculture?.note.includes('Business Studies, Economics, Computer Studies and Geography at Level 3 are recommended, not compulsory'),
    'VUT Agricultural Management recommendations must not be promoted to compulsory requirements')
  const vutIt = COURSES.find((course) => course.id === 'vut-dip-information-technology')
  assert.equal(vutIt?.minApsBySubject?.['maths-lit'], 28,
    'VUT Information Technology must preserve its higher Mathematical Literacy APS threshold')
  const vutEngineeringNcvIds = [
    'vut-dip-engineering-chemical',
    'vut-dip-engineering-civil',
    'vut-dip-engineering-industrial',
    'vut-dip-engineering-mechanical',
    'vut-dip-engineering-metallurgical',
    'vut-dip-engineering-electronic',
    'vut-dip-engineering-power',
    'vut-dip-engineering-process-control',
    'vut-dip-engineering-computer-systems',
  ]
  for (const id of vutEngineeringNcvIds) {
    const course = COURSES.find((item) => item.id === id)
    const route = course?.admissionAlternatives?.find((item) => item.label === 'NC(V) Level 4 admission route')
    assert.ok(route &&
      route.sourceUrl === 'https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf' &&
      route.description.includes('English Level 4') &&
      route.description.includes('Technical Mathematics Level 4') &&
      route.description.includes('Engineering Science') &&
      route.description.includes('total is 24 excluding Life Orientation') &&
      route.description.includes('not assessed using an NSC marks profile'),
      `VUT mainstream engineering route ${id} must show the separately published NC(V) Level 4 route without treating it as NSC APS`)
  }
  const vutElectronicEngineering = COURSES.find((course) => course.id === 'vut-dip-engineering-electronic')
  const vutElectronicNcvRoute = vutElectronicEngineering?.admissionAlternatives?.find((item) =>
    item.label === 'NC(V) Level 4 admission route')
  assert.ok(vutElectronicNcvRoute?.description.includes('all-caps') &&
    vutElectronicNcvRoute.description.includes('DI0823') &&
    vutElectronicNcvRoute.description.includes('not establish whether') &&
    vutElectronicNcvRoute.description.includes('tenth route'),
    'VUT Electronic Engineering must disclose the unresolved extra Electrical Engineering label without inventing a tenth NC(V) qualification')
  assert.ok(vutElectronicEngineering?.supportingSources?.some((source) =>
    source.url === 'https://vut.ac.za/engineering-programmes-vaal-university-of-technology/' &&
    source.label.includes('undated NC(V) Table 4')),
    'VUT Electronic Engineering must link the current live FET table as an undated cross-check')
  assert.ok(vutElectronicEngineering?.supportingSources?.some((source) =>
    source.url === 'https://vut.ac.za/wp-content/uploads/2026/01/Prospectus-2026-FET-FINAL_20-Jan-2026.pdf' &&
    source.label.includes('2026') && source.label.includes('historical')),
    'VUT Electronic Engineering must label the DI0823 prospectus evidence as historical, not a 2027 admission rule')
  assert.equal(vutCourses.filter((course) =>
    course.admissionAlternatives?.some((item) => item.label === 'NC(V) Level 4 admission route')).length, 9,
    'VUT must retain exactly nine NC(V) alternative references until the extra Electrical Engineering label is clarified')
  assert.ok(!vutCourses.some((course) => course.id === 'vut-dip-engineering-electrical'),
    'VUT must not create a separate Electrical Engineering course from the ambiguous NC(V) table line')
  assert.ok(UNIVERSITY_MAP.vut.methodNote.includes('ambiguous all-caps') &&
    UNIVERSITY_MAP.vut.methodNote.includes('DI0823') &&
    UNIVERSITY_MAP.vut.methodNote.includes('do not infer a tenth route'),
    'VUT pending-method guidance must disclose the unresolved NC(V) route-label ambiguity')

  for (const id of [
    'vut-dip-engineering-extended-chemical',
    'vut-dip-engineering-extended-civil',
    'vut-dip-engineering-extended-industrial',
    'vut-dip-engineering-extended-mechanical',
    'vut-dip-engineering-extended-metallurgical',
    'vut-dip-engineering-extended-electronic',
    'vut-dip-engineering-extended-power',
    'vut-dip-engineering-extended-process-control',
    'vut-dip-engineering-extended-computer-systems',
    'vut-dip-operations-management',
  ]) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(!course?.admissionAlternatives?.some((item) => item.label === 'NC(V) Level 4 admission route'),
      `VUT route ${id} must not inherit the NC(V) alternative when the 2027 table does not list it`)
  }
  const vutLeads = matchesForUniversity(vut, profile([
    ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100],
    ['maths-lit', 100], ['tech-maths', 100], ['physical-sciences', 100],
    ['life-sciences', 100], ['accounting', 100], ['geography', 100],
    ['business-studies', 100], ['tourism', 100], ['it', 100],
    ['life-orientation', 100],
  ]))
  assert.equal(vutLeads.length, 46,
    'All VUT source-linked programme routes must appear in the university results workflow')
  assert.ok(vutLeads.every((match) =>
    match.status === 'review' &&
    match.aps.total === 0 &&
    match.apsShort === 0 &&
    match.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated')),
  ), 'No VUT programme lead may calculate an unofficial APS or eligibility result while the institution method remains pending')

  const vutChatReply = getReply('What can I study?', {
    profile: profile([
      ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100],
      ['maths-lit', 100], ['tech-maths', 100], ['physical-sciences', 100],
      ['life-sciences', 100], ['accounting', 100], ['geography', 100],
      ['business-studies', 100], ['tourism', 100], ['it', 100],
      ['life-orientation', 100],
    ]),
    selectedUnis: [vut],
  })
  assert.ok(vutChatReply.text.includes('not assessed') && vutChatReply.text.includes('no learner APS or eligibility decision is calculated'),
    'The Guide must not turn a pending-university programme lead into an APS or eligibility claim')
  assert.ok(!vutChatReply.text.includes('official method pending'),
    'The Guide must not display the pending method label as if it were a valid APS scale')
  const unizuluTips = getReply('How do I improve my APS for UNIZULU?', {
    profile: profile([['english-fal', 70], ['sepedi-hl', 80], ['maths', 60]]),
    selectedUnis: [UNIVERSITY_MAP.uct],
  })
  assert.ok(unizuluTips.text.startsWith('UNIZULU is in the institution directory'),
    'The Guide must recognise all public university aliases rather than silently using the first selected university')
  const ulTips = getReply('How do I improve my APS for UL?', {
    profile: profile([['english-fal', 70], ['sepedi-hl', 80], ['maths', 60]]),
    selectedUnis: [UNIVERSITY_MAP.uct],
  })
  assert.ok(ulTips.text.startsWith('UL:'),
    'Short university acronyms must match as whole words and not inside another university name')
  const southAfricaTips = getReply('How do I improve my APS in South Africa?', {
    profile: profile([['english-fal', 70], ['sepedi-hl', 80], ['maths', 60]]),
    selectedUnis: [UNIVERSITY_MAP.uct],
  })
  assert.ok(southAfricaTips.text.startsWith('At UCT every percentage point counts'),
    'A country reference must not be mistaken for the UNISA acronym in university matching')

  const unizulu = UNIVERSITY_MAP.uzulu
  assert.equal(unizulu.method, 'pending',
    'UNIZULU must remain unscored while the 2026 faculty handbooks show differing NSC scoring methods')
  assert.ok(unizulu.methodNote.includes('8-point') && unizulu.methodNote.includes('1–7'),
    'UNIZULU directory warning must explain the cross-faculty conversion conflict')
  assert.ok(unizulu.methodNote.includes('six best NSC subjects') &&
    unizulu.methodNote.includes('edition not stated') &&
    unizulu.methodNote.includes('exact 80% boundary unstated') &&
    unizulu.methodNote.includes('published 2019, updated 2020') &&
    unizulu.methodNote.includes('30 points and Mathematics 50%') &&
    unizulu.methodNote.includes('30 points and Mathematics 60%'),
    'UNIZULU directory warning must preserve the faculty-scoped FSAE method and the current parent-page vs dated route-page Computer Science conflict')
  assert.ok(unizulu.methodNote.includes('FlipHTML5') &&
     unizulu.methodNote.includes('0–9% band') &&
     unizulu.methodNote.includes('unconfirmed provenance') &&
     unizulu.methodNote.includes('universal LO treatment'),
     'UNIZULU must disclose the external-host 2027 booklet limits instead of silently treating it as verified')
   assert.equal(unizulu.max, 0,
     'The external-host booklet must not enable a provisional university-wide UNIZULU APS maximum')
   const unizuluProgrammeRoutes = COURSES.filter((course) => course.uni === 'uzulu')
  const unizuluHandbookRoutes = unizuluProgrammeRoutes.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf',
  )
  const unizuluIndexOnlyRoutes = unizuluProgrammeRoutes.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/download/New_Programmes.html',
  )
  assert.equal(unizuluProgrammeRoutes.length, 22,
    'UNIZULU must expose nine detailed 2027 CAO Handbook routes, ten index-only 2027 CAO Education listings and three undated Computer Science programme-page leads')
  assert.equal(unizuluHandbookRoutes.length, 9,
    'The detailed 2027 Handbook records must be distinguishable from the index-only CAO listings')
  assert.ok(unizuluHandbookRoutes.every((course) =>
    course.sourceYear === 2027 && Boolean(course.admissionReview),
  ), 'UNIZULU Handbook route records must remain official-source 2027 references with pending-method warnings')
  assert.equal(unizuluIndexOnlyRoutes.length, 10,
    'The ten additional CAO listings must remain a distinct catalogue-only group')
  assert.ok(unizuluIndexOnlyRoutes.every((course) =>
    course.sourceYear === 2027 &&
    course.minAps === 0 &&
    course.requirements.length === 0 &&
    course.applicationDeadline === '2026-11-30' &&
    course.thresholdDescription?.includes('does not display the detailed minimum entry requirements') &&
    Boolean(course.admissionReview),
  ), 'Additional UNIZULU CAO routes must not infer undisplayed entry rules or points thresholds')

  const unizuluCurrentCsLeads = unizuluProgrammeRoutes.filter((course) =>
    course.programmeSourceLabel === 'UNIZULU Computer Science programme page — published 14 May 2019, updated 9 May 2020; 2027 intake not stated',
  )
  assert.equal(unizuluCurrentCsLeads.length, 3,
    'The three named Computer Science routes must remain identifiable as undated leads')
  assert.deepEqual(unizuluCurrentCsLeads.map((course) => course.programmeCode).sort(),
    ['SBSC21', 'SBSC22', 'SBSC23'],
    'Current Computer Science leads must retain their individual official programme codes')
  assert.ok(unizuluCurrentCsLeads.every((course) =>
    course.sourceYear === undefined &&
    course.minAps === 0 &&
    course.requirements.length === 0 &&
    course.nscEndorsement === 'bachelor' &&
    course.thresholdDescription?.includes('28 points and Mathematics 60%') &&
    course.thresholdDescription.includes('30 points and Mathematics 50%') &&
    course.programmeSourceLabel?.includes('published 14 May 2019') &&
    course.programmeSourceLabel.includes('updated 9 May 2020') &&
    course.supportingSources?.length === 4 &&
    course.supportingSources.some((source) => source.url === 'https://www.science.unizulu.ac.za/undergraduate-studies/') &&
    Boolean(course.admissionReview),
  ), 'UNIZULU CS leads must retain the 2019/2020 page metadata and faculty-source link without an invented threshold')
  const unizuluCsMatches = matchesForUniversity(unizulu, profile([
    ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100],
    ['physical-sciences', 100], ['life-sciences', 100], ['it', 100],
    ['accounting', 100], ['geography', 100], ['life-orientation', 100],
  ]))
  const unizuluCsLeadMatches = unizuluCsMatches.filter((match) =>
    unizuluCurrentCsLeads.some((course) => course.id === match.course.id),
  )
  assert.equal(unizuluCsLeadMatches.length, 3,
    'All three current Computer Science leads must appear in the results workflow')
  assert.ok(unizuluCsLeadMatches.every((match) =>
    match.status === 'review' && match.aps.total === 0 && match.aps.max === 0,
  ), 'High marks must not turn yearless Computer Science leads into an APS or eligibility outcome while UNIZULU remains pending')

  const unizuluAps = computeAps(unizulu, profile([
    ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100],
    ['physical-sciences', 100], ['life-sciences', 100], ['accounting', 100],
    ['geography', 100], ['life-orientation', 100],
  ]))
  assert.equal(unizuluAps.total, 0, 'No learner APS total may be calculated for UNIZULU while its common method is pending')
  assert.equal(unizuluAps.max, 0, 'UNIZULU must not advertise a provisional maximum from one faculty handbook')
  assert.ok(unizuluAps.notes.some((note) => note.includes('has not yet been verified')),
    'UNIZULU results must explain why no score is displayed')

  const dut = UNIVERSITY_MAP.dut
  const dutCourses = COURSES.filter((course) => course.uni === 'dut')
  assert.equal(dut.method, 'standard7',
    'DUT must use the official 2027 NSC 1–7 top-six method after the Study Opportunities guide confirms the conversion and subject count')
  assert.equal(dut.max, 42)
  assert.equal(dut.scaleLabel, 'out of 42')
  assert.ok(dut.methodNote.includes('top six subjects') && dut.methodNote.includes('excluding Life Orientation') &&
    dut.methodNote.includes('80–100% = 7') && dut.methodNote.includes('maximum 42'),
    'DUT card must disclose the official 2027 rating bands, six-subject count, LO exclusion and maximum score')
  assert.ok(dut.methodNote.includes('Screen Arts') && dut.methodNote.includes('36-point weighted calculation') &&
    dut.methodNote.includes('English plus the next five best subjects'),
    'DUT card must disclose programme-specific scoring exceptions that are not computed by the general APS')
  assert.equal(dut.planningNotice?.sourceYear, 2027,
    'DUT planning notice must be explicitly scoped to the 2027 first-year registration cycle')
  assert.equal(dut.planningNotice?.sourceUrl, 'https://www.dut.ac.za/wp-content/uploads/2026/12/1st-Year-letter-2027-final.pdf',
    'DUT primary planning source must be the official prospective first-year registration communiqué')
  assert.equal(dut.planningNotice?.sourceLabel, 'View DUT 2027 first-year registration communiqué',
    'DUT primary source link must identify the first-year registration notice, not mislabel it as a calendar')
  assert.deepEqual(dut.planningNotice?.supportingSources, [{
    label: 'DUT 2027 Important Dates calendar',
    url: 'https://www.dut.ac.za/wp-content/uploads/2026/12/Important-Dates-2027.pdf',
  }], 'DUT orientation and lecture milestones must link to the separate official Important Dates calendar')
  assert.ok(
    dut.planningNotice?.text.includes('does not mean that you have been or will be admitted') &&
    dut.planningNotice.text.includes('strict programme-specific cut-off dates') &&
    dut.planningNotice.text.includes('no late registration after the relevant cut-off') &&
    dut.planningNotice.text.includes('do not confirm admission or guarantee a place'),
    'DUT registration guidance must preserve the official non-admission and strict cut-off warnings',
  )
  assert.deepEqual(dut.planningNotice?.events, [
    { id: 'application-status-check', title: 'Check CAO status if no official selection notice has arrived', startDate: '2027-01-15' },
    { id: 'new-first-year-registration', title: 'New undergraduate student registration period', startDate: '2027-01-11', endDate: '2027-02-05' },
    { id: 'first-year-orientation', title: 'First-year student orientation', startDate: '2027-02-05', endDate: '2027-02-06' },
    { id: 'first-term-lectures', title: 'First term and annual/first-semester lectures commence', startDate: '2027-02-08' },
  ], 'DUT planning events must preserve the dates and scope from its 2027 first-year communiqué and official academic calendar')
  const dutScore = computeAps(dut, profile([
    ['english-fal', 100], ['sepedi-hl', 80], ['maths', 70], ['physical-sciences', 60],
    ['life-sciences', 50], ['geography', 40], ['accounting', 30], ['life-orientation', 100],
  ]))
  assert.equal(dutScore.total, 32,
    'DUT NSC APS must use rating codes 7+7+6+5+4+3 for the top six eligible subjects')
  assert.equal(dutScore.max, 42)
  assert.deepEqual(dutScore.counted.map((item) => item.subject),
    ['english-fal', 'sepedi-hl', 'maths', 'physical-sciences', 'life-sciences', 'geography'])
  assert.ok(dutScore.excluded.some((item) => item.subject === 'life-orientation'),
    'DUT must exclude Life Orientation even if its mark is the highest')
  assert.ok(dutScore.excluded.some((item) => item.subject === 'accounting'),
    'DUT must exclude eligible seventh subject when only the top six are counted')

  const dutBandBoundaries = [0, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 100]
  const dutBandTotals = dutBandBoundaries.map((mark) => computeAps(dut, profile([
    ['english-fal', mark], ['sepedi-hl', mark], ['maths', mark],
    ['physical-sciences', mark], ['life-sciences', mark], ['geography', mark],
  ])).total)
  assert.deepEqual(dutBandTotals,
    [6, 6, 12, 12, 18, 18, 24, 24, 30, 30, 36, 36, 42, 42],
    'DUT 2027 APS must honour every published 1–7 band boundary, including 0–29% and 80–100%')
  assert.equal(dutCourses.length, 35,
    'DUT should expose 32 dated 2027 programmes and three undated departmental-page references')
  assert.equal(dutCourses.filter((course) => course.sourceYear === 2027).length, 32)
  assert.equal(dutCourses.filter((course) => course.minAps === 28).length, 4,
    'The three Applied Sciences flyer minima and the BEd Civil Technology CAO minimum should remain the only 28-point DUT routes')
  assert.equal(dutCourses.filter((course) => course.minAps === 0 && Boolean(course.thresholdDescription)).length, 29,
    'DUT routes without a numeric course threshold must preserve a descriptive route label rather than invent a minimum')
  const dutNoFloor = dutCourses.find((course) =>
    course.sourceYear === 2027 && course.minAps === 0 && course.thresholdDescription && course.scoreType !== 'not-calculated',
  )
  assert.ok(dutNoFloor, 'At least one DUT route should exercise the no-published-floor review state')
  const dutNoFloorMatch = evaluateCourse(dutNoFloor, dut, profile([
    ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100], ['physical-sciences', 100],
    ['life-sciences', 100], ['geography', 100], ['accounting', 100],
  ]))
  assert.equal(hasPublishedApsFloor(dutNoFloor), false,
    'A descriptive DUT route with minAps 0 must not be mistaken for a published numeric APS floor')
  assert.equal(hasPublishedApsFloor(dutCourses.find((course) => course.id === 'dut-basc-biotechnology')), true,
    'A DUT route with an explicit numeric APS minimum must still be recognised as having a published floor')
  assert.equal(dutNoFloorMatch.aps.total, 42)
  assert.equal(dutNoFloorMatch.status, 'review',
    'A DUT programme with no published points floor must never be labelled as a guaranteed qualifying result')
  assert.ok(dutNoFloorMatch.gaps.some((gap) => gap.includes('No numeric APS threshold is published')),
    'A no-cutoff DUT route must explain that its APS is contextual only')
  const dutCurrentPageLeads = dutCourses.filter((course) =>
    course.programmeSourceLabel === 'Current DUT departmental page — intake year not stated',
  )
  assert.equal(dutCurrentPageLeads.length, 3,
    'DUT must retain three undated current departmental pages as separate references, not 2027-confirmed courses')
  assert.ok(dutCurrentPageLeads.every((course) =>
    course.sourceYear === undefined &&
    course.minAps === 0 &&
    course.scoreType === 'not-calculated' &&
    Boolean(course.thresholdDescription) &&
    Boolean(course.admissionReview) &&
    course.programmeSourceUrl?.startsWith('https://www.dut.ac.za/course/'),
  ), 'DUT undated departmental leads must preserve scope labels, sources and an explicit no-score state')
  const dutSurveying = dutCurrentPageLeads.find((course) => course.id === 'dut-current-nd-surveying')
  assert.ok(dutSurveying?.thresholdDescription?.includes('conditional NSC score of 28') &&
    dutSurveying.thresholdDescription.includes('Mathematics and Physical Sciences are each doubled') &&
    dutSurveying.thresholdDescription.includes('does not state how many other subjects') &&
    dutSurveying.note?.includes('final selection remains at the Head of Department'),
    'DUT Surveying must retain its weighted 28-point conditional score, missing subject-count caveat and discretionary final selection')
  const dutFis = dutCurrentPageLeads.find((course) => course.id === 'dut-current-nd-financial-information-systems')
  assert.ok(dutFis?.thresholdDescription?.includes('six best subjects excluding Life Orientation') &&
    dutFis.requirements.some((requirement) =>
      requirement.label === 'Accounting Level 3' && requirement.anyOf.length === 1 &&
      requirement.anyOf[0] === 'accounting' && requirement.min === 40) &&
    dutFis.requirements.some((requirement) => requirement.minSubjects === 2 && requirement.min === 40) &&
    dutFis.note?.includes('does not calculate the ranking score') &&
    dutFis.note.includes('or enforce the maximum-one-language condition'),
    'DUT Financial Information Systems must preserve the six-best ranking, core subject levels and language-count limitation without fabricating a points score')
  const dutIt = dutCurrentPageLeads.find((course) => course.id === 'dut-current-nd-information-technology')
  assert.ok(dutIt?.thresholdDescription?.includes('28 points on the Mathematics route') &&
    dutIt.thresholdDescription.includes('30 points on the Mathematical Literacy route') &&
    dutIt.thresholdDescription.includes('maximum of six subjects excluding Life Orientation') &&
    dutIt.scoreType === 'not-calculated',
    'DUT Information Technology must retain its programme-specific 28/30 published thresholds and six-subject cap without calculating an unverified total')
  const dutInternalAudit = dutCourses.find((course) => course.id === 'dut-diploma-internal-auditing')
  const dutInternalAuditEcp = dutCourses.find((course) => course.id === 'dut-diploma-internal-auditing-ecp')
  const dutTaxation = dutCourses.find((course) => course.id === 'dut-diploma-taxation')
  const dutTaxationEcp = dutCourses.find((course) => course.id === 'dut-diploma-taxation-ecp')
  assert.ok([dutInternalAudit, dutInternalAuditEcp, dutTaxation, dutTaxationEcp].every((course) =>
    course?.sourceYear === 2027 &&
    course.programmeSourceUrl === 'https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf' &&
    course.apsSubjectGroups?.some((group) => group.includes('english-hl') && group.includes('english-fal')) &&
    course.minAps === 0 &&
    course.thresholdDescription?.includes('English plus the next five best results') &&
    course.admissionReview,
  ), 'DUT Auditing and Taxation mainstream/ECP routes must preserve the official English-plus-five ranking basket without inventing a fixed points threshold')
  assert.deepEqual(
    [dutInternalAudit?.programmeCode, dutInternalAuditEcp?.programmeCode, dutTaxation?.programmeCode, dutTaxationEcp?.programmeCode],
    ['DU-D-DIA', 'DU-D-DI4', 'DU-D-DTA', 'DU-D-DT6'],
    'DUT Auditing and Taxation routes must retain all four official CAO codes as separate discovery records'
  )
  assert.ok(dutInternalAudit?.note?.includes('Mathematics Level 4') &&
    dutInternalAudit.note.includes('not more than one language') &&
    dutInternalAudit.note.includes('may include an interview') &&
    dutTaxation?.note?.includes('Mathematical Literacy Level 5') &&
    dutTaxation.note.includes('Accounting Level 4') &&
    dutTaxation.note.includes('excluding Life Orientation or more than one language'),
    'DUT Auditing and Taxation notes must preserve their published subject alternatives and selection cautions')
  const dutRankingProfile = profile([
    ['english-fal', 50], ['sepedi-hl', 90], ['maths', 90], ['physical-sciences', 90],
    ['life-sciences', 90], ['accounting', 90], ['geography', 90], ['life-orientation', 100],
  ])
  const dutAuditRanking = evaluateCourse(dutInternalAudit, dut, dutRankingProfile)
  const dutTaxRanking = evaluateCourse(dutTaxation, dut, dutRankingProfile)
  assert.equal(dutAuditRanking.aps.total, 39)
  assert.equal(dutTaxRanking.aps.total, 39)
  assert.ok(dutAuditRanking.aps.counted.some((item) => item.subject === 'english-fal') &&
    dutTaxRanking.aps.counted.some((item) => item.subject === 'english-fal') &&
    !dutAuditRanking.aps.counted.some((item) => item.subject === 'life-orientation'),
    'DUT Auditing and Taxation ranking must reserve English and then use the next five best eligible subjects, excluding LO')
  assert.equal(dutAuditRanking.status, 'review')
  assert.equal(dutTaxRanking.status, 'review')
  const screenArts = dutCourses.find((course) => course.id === 'dut-bachelor-applied-arts-screen-arts')
  assert.ok(screenArts?.scoreType === 'not-calculated' &&
    screenArts.minAps === 0 &&
    screenArts.thresholdDescription?.includes('36 weighted NSC points') &&
    screenArts.note?.includes('tripled') &&
    screenArts.note.includes('doubles') &&
    screenArts.note.includes('interview') &&
    screenArts.programmeCode === 'BASAT1' &&
    screenArts.saqaId === '112050',
    'DUT Screen Arts must be stored as a 2027 programme with its separate weighted 36-point rule, interview and explicit non-calculation status')
  const dutCaoRoutes = dutCourses.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf',
  )
  assert.equal(dutCaoRoutes.length, 7,
    'DUT should retain the seven unchanged routes still sourced from the official CAO 2027 Handbook; the amended Pulp and Paper route must use the later CAO notice')
  assert.ok(dutCaoRoutes.every((course) =>
    course.sourceYear === 2027 && course.applicationDeadline === '2026-09-30' && Boolean(course.programmeCode) && Boolean(course.admissionReview),
  ), 'Every added DUT CAO route must preserve source year, published closing date, programme code and pending-method review warning')
  assert.deepEqual(
    Object.fromEntries(dutCaoRoutes.map((course) => [course.programmeCode, course.minAps])),
    {
      'DU-D-BI3': 0,
      'DU-D-BI4': 0,
      'DU-D-DA4': 0,
      'DU-P-DA4': 0,
      'DU-D-CLM': 0,
      'DU-D-PD3': 25,
      'DU-I-ECT': 28,
    },
    'DUT CAO numeric thresholds must only be entered where the handbook prints a single explicit minimum'
  )
  assert.ok(dutCaoRoutes.filter((course) => course.minAps === 0).every((course) =>
    course.thresholdDescription?.length >= 30,
  ), 'DUT CAO routes without a fixed numeric minimum must retain descriptive threshold text')
  assert.equal(COURSES.find((course) => course.programmeCode === 'DU-D-DA4')?.campuses?.[0], 'ML Sultan/Steve Biko Campus',
    'DUT Durban Accounting Foundation route must retain the handbook campus code')
  assert.equal(COURSES.find((course) => course.programmeCode === 'DU-P-DA4')?.campuses?.[0], 'Pietermaritzburg',
    'DUT Pietermaritzburg Accounting Foundation route must remain separate')
  assert.equal(COURSES.find((course) => course.programmeCode === 'DU-I-ECT')?.campuses?.[0], 'Indumiso Campus',
    'DUT Civil Technology Education route must preserve the Indumiso campus')

  assert.ok(dutCourses.filter((course) => course.pathway === true && course.faculty === 'Engineering and the Built Environment').every((course) =>
    course.applicationDeadline === '2026-12-31' && course.thresholdDescription?.includes('no numeric APS total'),
  ), 'DUT 2027 Engineering ECP leads must preserve the stated 31 December deadline and the absence of a numeric APS')
  const dutAppliedScienceCodes = ['DU-D-BBT', 'DU-D-BFS', 'DU-D-BSY', 'DU-D-SSM', 'DU-D-ATT', 'DU-D-NS3', 'DU-D-SHL']
  const dutAppliedScienceDeadlines = Object.fromEntries(dutCourses
    .filter((course) => dutAppliedScienceCodes.includes(course.programmeCode))
    .map((course) => [course.programmeCode, course.applicationDeadline]))
  assert.deepEqual(dutAppliedScienceDeadlines, {
    'DU-D-BBT': '2026-10-31',
    'DU-D-BFS': '2026-11-30',
    'DU-D-BSY': '2026-10-31',
    'DU-D-SSM': '2026-11-30',
    'DU-D-ATT': '2026-11-30',
    'DU-D-NS3': '2026-10-31',
    'DU-D-SHL': '2026-10-31',
  }, 'DUT Applied Sciences must respect the later CAO change for Food Science, Sport Science and Textile, without moving the other four deadlines')
  const dutCaoClosingChangesUrl = 'https://www.cao.ac.za/download/Closing%20Date%20Changes%20-%2027.10.2026.pdf'
  assert.ok(dutCourses.filter((course) => ['DU-D-BFS', 'DU-D-SSM', 'DU-D-ATT'].includes(course.programmeCode)).every((course) =>
    course.supportingSources?.some((source) =>
      source.url === dutCaoClosingChangesUrl && source.label.includes('27 October 2026')),
  ), 'The three updated DUT Applied Sciences deadlines must link directly to the official 27 October CAO change notice')
  assert.ok(dut.methodNote.includes('30 November') && dut.methodNote.includes('Food Science') && dut.methodNote.includes('Textile Science'),
    'DUT institution guidance must distinguish the later November deadline revisions from the original October extension')
  const dutCaoAmendments = dutCourses.filter((course) =>
    course.programmeSourceUrl === 'https://www.cao.ac.za/download/Entry%20Requirement%20Changes%202027%20Entry%20-%2009.11.2026.pdf',
  )
  assert.equal(dutCaoAmendments.length, 6,
    'DUT Sport Science and Pulp and Paper amendments plus four additional routes must use the later 9 November CAO notice')
  const dutSportScience = dutCourses.find((course) => course.programmeCode === 'DU-D-SSM')
  assert.ok(dutSportScience && dutSportScience.minAps === 28 &&
    dutSportScience.requirements.some((requirement) => requirement.minSubjects === 2 && requirement.min === 50),
    'DUT Sport Science must use the amended 28-point route with two additional Level 4 20-credit subjects, not the old three')
  const dutPulpPaper = dutCourses.find((course) => course.programmeCode === 'DU-D-DPP')
  assert.ok(dutPulpPaper &&
    dutPulpPaper.requirements.some((requirement) =>
      requirement.label.includes('Technical Mathematics Level 5') &&
      requirement.minimumBySubject?.['tech-maths'] === 60) &&
    dutPulpPaper.requirements.some((requirement) =>
      requirement.label.includes('Technical Sciences Level 5') &&
      requirement.minimumBySubject?.['tech-sciences'] === 60) &&
    dutPulpPaper.requirements.some((requirement) => requirement.minSubjects === 2 && requirement.min === 30),
    'DUT Pulp and Paper must use the updated English 4, Mathematics/Technical Mathematics, Science/Technical Sciences and two extra Level 3 subjects')
  const dutChemical = dutCourses.find((course) => course.programmeCode === 'DU-D-ECH')
  assert.ok(dutChemical && dutChemical.minAps === 0 && dutChemical.nscEndorsement === 'bachelor' &&
    dutChemical.requirements.some((requirement) => requirement.minimumBySubject?.['tech-maths'] === 60) &&
    dutChemical.requirements.some((requirement) => requirement.minimumBySubject?.['tech-sciences'] === 60),
    'DUT mainstream Chemical Engineering must preserve the current conditional technical-subject alternatives without inventing a points total')
  const dutCivilDiploma = dutCourses.find((course) => course.programmeCode === 'DU-I-DNC')
  assert.ok(dutCivilDiploma && dutCivilDiploma.nscEndorsement === 'diploma' &&
    dutCivilDiploma.campuses?.includes('Indumiso Campus') &&
    dutCivilDiploma.requirements.some((requirement) => requirement.minSubjects === 3 && requirement.min === 50) &&
    !dutCivilDiploma.requirements.some((requirement) => requirement.anyOf.includes('tech-sciences')),
    'DUT Civil Engineering Diploma must use the new three-subject requirement and must not preserve the removed Technical Sciences alternative')
  const dutTourism = dutCourses.find((course) => course.programmeCode === 'DU-D-DTM')
  assert.ok(dutTourism && dutTourism.minAps === 26 &&
    dutTourism.requirements.some((requirement) =>
      requirement.anyOf.includes('accounting') &&
      requirement.minimumBySubject?.['maths-lit'] === 40) &&
    dutTourism.requirements.some((requirement) => requirement.minSubjects === 3 && requirement.min === 30),
    'DUT Tourism Management must retain the 26-point threshold and the latest Mathematics/Mathematical Literacy/Accounting alternative with three other Level 3 subjects')
  const dutEcotourism = dutCourses.find((course) => course.programmeCode === 'DU-P-ET3')
  assert.ok(dutEcotourism && dutEcotourism.minAps === 0 &&
    dutEcotourism.thresholdDescription?.includes('score cell is blank') &&
    dutEcotourism.campuses?.includes('Pietermaritzburg') &&
    dutEcotourism.requirements.some((requirement) => requirement.anyOf.includes('geography') && requirement.min === 50) &&
    dutEcotourism.requirements.some((requirement) => requirement.minSubjects === 2 && requirement.min === 30),
    'DUT Ecotourism must not carry forward the superseded 25-point value when the updated CAO NSC score cell is blank')
  const dutLeads = matchesForUniversity(dut, profile([
    ['english-fal', 100], ['sepedi-hl', 100], ['maths', 100], ['maths-lit', 100],
    ['tech-maths', 100], ['physical-sciences', 100], ['tech-sciences', 100],
    ['civil-tech', 100], ['life-sciences', 100], ['accounting', 100], ['agricultural-sciences', 100], ['geography', 100],
    ['business-studies', 100], ['tourism', 100], ['it', 100],
    ['life-orientation', 100],
  ]))
  assert.equal(dutLeads.length, 35, 'All 32 dated DUT routes and three undated departmental references must appear in the results workflow')
  assert.ok(dutLeads.every((match) => match.status === 'review'),
    'DUT course cards remain in review where minimum admission, programme-specific baskets or final selection conditions still need institution confirmation')
  assert.ok(dutLeads.filter((match) => match.course.scoreType !== 'not-calculated').every((match) =>
    match.aps.total === 42 && match.aps.max === 42,
  ), 'General DUT routes must display the verified top-six score on the 42-point scale')
  assert.ok(dutLeads.filter((match) => match.course.scoreType === 'not-calculated').every((match) =>
    match.aps.total === 0 && match.aps.max === 0,
  ), 'Weighted Screen Arts and undated legacy page routes must not display a misleading general DUT score')

  assert.ok(dutLeads.some((match) => match.course.id === 'dut-bengtech-chemical-ecp' &&
    match.course.requirements.some((requirement) => requirement.anyOf.includes('tech-sciences') && requirement.min === 60)),
  'DUT engineering ECP requirements must preserve Technical Sciences as a valid Level 5 alternative')
  assert.ok(dutLeads.filter((match) => match.course.sourceYear === 2027).every((match) =>
    match.course.programmeSourceUrl && match.course.programmeCode && match.course.admissionReview,
  ), 'Every dated 2027 DUT programme must retain its official source, published qualification code and review note')
  assert.ok(dutLeads.filter((match) => match.course.sourceYear === undefined).every((match) =>
    match.course.programmeSourceUrl && match.course.programmeSourceLabel === 'Current DUT departmental page — intake year not stated',
  ), 'Undated DUT departmental pages must remain clearly labelled and separate from the 2027 catalogue')

  const dutChatReply = getReply('What can I study?', {
    profile: profile([['english-fal', 80], ['sepedi-hl', 80], ['maths', 70], ['physical-sciences', 70]]),
    selectedUnis: [dut],
  })
  assert.ok(dutChatReply.text.includes('no numeric APS total stated'),
    'The Guide must show DUT non-numeric NSC entry routes without presenting APS zero as a score')

  console.log('Admission checks passed: UCT 28 2027 faculty programme routes remain selection-review only; SPU 10 historical 2026 routes plus three undated current-page leads remain review-only; TUT 47 routes; DUT 32 dated 2027 routes use the verified top-six NSC method, Screen Arts and three undated legacy-page references remain separately unscored; UNIZULU cross-faculty 2026 scoring differences remain pending; VUT 46, UFH 43 and SMU 20 pending-method leads remain unscored; UFH 2027 seven-field NSC calculator evidence is covered without enabling an incomplete general APS; UNISA six-subject APS and 9 qualification routes; NMU Applicant Score; CPUT Method 1/2/3; CUT, WSU, UNIVEN and UL APS methods; Guide safety and matching regression checks.')
} finally {
  await server.close()
}
