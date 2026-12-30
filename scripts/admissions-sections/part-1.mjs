// Admission test section 1 — invoked by scripts/test-admissions.mjs with shared engine modules.
export function runAdmissionsPart1(deps) {
  const { COURSES, UNIVERSITY_MAP, assert, computeAps, evaluateCourse, getApplicationDeadlineStatus, getApsCompletionWarning, getApsScaleDisplayLabel, getCalendarEventStatus, matchesForUniversity, parseStoredProfile } = deps
const profile = (subjects) => ({
    name: 'Admission rules test',
    grade: '12',
    province: 'Limpopo',
    interests: [],
    subjects: subjects.map(([subject, mark]) => ({ subject, mark })),
  })

  const formerlyPendingMethodIds = ['mut', 'smu', 'spu', 'ufh', 'ump', 'uzulu', 'vut']
  const allUniversities = Object.values(UNIVERSITY_MAP)
  const actualPendingUniversityIds = allUniversities
    .filter((university) => university.method === 'pending')
    .map((university) => university.id)
  assert.equal(allUniversities.length, 26,
    'The APS directory must contain all 26 South African public universities')
  assert.deepEqual(actualPendingUniversityIds, [],
    'All 26 universities now have configured APS methods; no directory entry remains on pending')
  assert.equal(allUniversities.filter((university) => university.method !== 'pending').length, 26,
    'The national APS register must report 26 configured methods and 0 pending methods')
  for (const id of formerlyPendingMethodIds) {
    assert.notEqual(UNIVERSITY_MAP[id].method, 'pending', `${id} must have a configured method`)
    assert.ok(UNIVERSITY_MAP[id].max > 0, `${id} must expose its published scale maximum`)
  }

  // An empty, one-mark or two-mark profile must never look like a confirmed
  // failure or successful match on any of the 26 configured methods.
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
  assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP.ufh, 52, null), 'out of 52',
    'Configured UFH scale label must be returned for a complete profile')
  assert.equal(getApsScaleDisplayLabel(UNIVERSITY_MAP.ufh, 52, 'Correct your marks'), 'score paused',
    'Configured UFH method must still explain when invalid marks pause score display')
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

  // Wits must rank the basket by the points each subject contributes. With
  // eight tied 100% marks, pure Mathematics must displace an ordinary subject
  // because the official Wits table gives Mathematics an extra two points.
  const witsBonusSelection = computeAps(wits, profile([
    ['english-hl', 100], ['life-orientation', 100],
    ['afrikaans-hl', 100], ['afrikaans-fal', 100],
    ['isizulu-hl', 100], ['isizulu-fal', 100],
    ['sesotho-hl', 100], ['maths', 100],
  ]))
  assert.equal(witsBonusSelection.total, 56, 'Wits must include pure Mathematics when its two-point bonus makes it part of the best seven')
  assert.ok(witsBonusSelection.counted.some((item) => item.subject === 'maths'), 'Wits best-seven selection must not drop bonus-bearing Mathematics in a tied-mark profile')
  const witsMathsLitOnly = computeAps(wits, profile([
    ['english-hl', 100], ['maths-lit', 100], ['life-orientation', 100],
    ['afrikaans-hl', 100], ['isizulu-hl', 100], ['sepedi-hl', 100], ['geography', 100],
  ]))
  assert.equal(witsMathsLitOnly.max, 54, 'Wits maximum must reflect the absence of the pure-Mathematics bonus on a Maths Literacy-only profile')
  assert.equal(getApsScaleDisplayLabel(wits, witsMathsLitOnly.max, null), 'out of 54', 'Wits result labels must show the profile-specific maximum, not a generic 56-point ceiling')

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


  // Generic pending-method fail-closed guard remains active for any future unverified entry.
  {
    const syntheticPendingUni = { ...UNIVERSITY_MAP.up, method: 'pending', max: 0 }
    const pendingAps = computeAps(syntheticPendingUni, profile([['english-hl', 95], ['maths', 95], ['life-orientation', 95]]))
    assert.equal(pendingAps.total, 0, 'A pending method must return zero even for high marks')
    assert.equal(pendingAps.max, 0, 'A pending method must never expose a score maximum')
    assert.ok(pendingAps.notes.some((note) => note.includes('not yet been verified')))
  }

  // All seven newly configured methods: exact scale, LO, bonus and basket checks.
  {
    const nonLoSix = [['english-hl', 60], ['maths', 60], ['physical-sciences', 60], ['life-sciences', 60], ['geography', 60], ['history', 60]]

    // UFH: 6 non-LO on 0–8 scale plus LO capped at 4 points; 0–29% earns 0, 90–100% earns 8.
    const ufhAps = computeAps(UNIVERSITY_MAP.ufh, profile([...nonLoSix, ['life-orientation', 100]]))
    assert.equal(ufhAps.total, 34, 'UFH six subjects at 60% (6x5=30) plus LO capped at 4 must equal 34')
    assert.equal(ufhAps.max, 52)
    assert.ok(ufhAps.counted.some((item) => item.subject === 'life-orientation' && item.points === 4),
      'UFH must cap Life Orientation at 4 points even for a 100% LO mark')
    const ufhHighLo = computeAps(UNIVERSITY_MAP.ufh, profile([...nonLoSix, ['life-orientation', 90]]))
    assert.equal(ufhAps.total, ufhHighLo.total, 'LO marks above the 4-point cap must not change UFH APS')
    const ufhBelowThirty = computeAps(UNIVERSITY_MAP.ufh, profile([
      ['english-hl', 29], ['maths', 30], ['physical-sciences', 40], ['life-sciences', 50], ['geography', 60], ['history', 70], ['life-orientation', 50],
    ]))
    assert.equal(ufhBelowThirty.total, 0 + 2 + 3 + 4 + 5 + 6 + 4, 'UFH Table 1 bands must follow 0–29%=0 through 80–89%=7')

    // SPU: base 8..1, +2/+1 bonus for Mathematics and HL only, separate LO 0–4 scale.
    const spuAps = computeAps(UNIVERSITY_MAP.spu, profile([
      ['maths', 60], ['english-hl', 40], ['afrikaans-fal', 65], ['geography', 30], ['history', 30], ['accounting', 90], ['life-orientation', 65],
    ]))
    // non-LO points: maths 5+2=7, english-hl 3+1=4, afrikaans-fal (FAL no bonus) 5, geo 2, hist 2, accounting 8 => 28; LO 65% => 1 -> 29
    assert.equal(spuAps.total, 7 + 4 + 5 + 2 + 2 + 8 + 1, 'SPU base, HL/Maths bonus and LO column must combine exactly')
    assert.equal(spuAps.counted.find((item) => item.subject === 'afrikaans-fal')?.points, 5, 'SPU bonus must not apply to FAL')
    assert.equal(spuAps.max, 56)
    const spuMl = computeAps(UNIVERSITY_MAP.spu, profile([
      ['maths-lit', 65], ['english-fal', 65], ['geography', 50], ['history', 50], ['accounting', 50], ['economics', 50], ['life-orientation', 90],
    ]))
    assert.equal(spuMl.counted.find((item) => item.subject === 'maths-lit')?.points, 5, 'SPU maths-lit does not receive the pure-Mathematics bonus')
    const spuTwoHl = computeAps(UNIVERSITY_MAP.spu, profile([
      ['english-hl', 70], ['afrikaans-hl', 70], ['maths', 70], ['geography', 70], ['history', 70], ['accounting', 70], ['life-orientation', 70],
    ]))
    assert.ok(spuTwoHl.reviewNotes?.length, 'SPU must flag multi-HL bonus stacking for review')

    // SPU ranks the six-subject basket after Mathematics/Home Language bonuses;
    // raw-mark selection can otherwise leave a perfect profile at 52/56.
    const spuBonusSelection = computeAps(UNIVERSITY_MAP.spu, profile([
      ['english-fal', 100], ['afrikaans-fal', 100], ['isizulu-fal', 100],
      ['sesotho-fal', 100], ['sepedi-fal', 100], ['setswana-fal', 100],
      ['maths', 100], ['sepedi-hl', 100], ['life-orientation', 100],
    ]))
    assert.equal(spuBonusSelection.total, 56, 'SPU must include available Mathematics and Home Language bonuses when choosing its best six subjects')
    assert.equal(spuBonusSelection.max, 56, 'SPU maximum must reflect the bonuses available in the selected six-subject basket')
    assert.ok(spuBonusSelection.counted.some((item) => item.subject === 'maths'), 'SPU must retain Mathematics in the basket when its bonus lifts the score')
    assert.ok(spuBonusSelection.counted.some((item) => item.subject === 'sepedi-hl'), 'SPU must retain a Home Language in the basket when its bonus lifts the score')

    // A cross-university ceiling regression: give one realistic NSC profile
    // full marks in every entered subject and verify each configured general
    // calculator reaches the maximum allowed by that profile's subject mix.
    // This catches subject selection that accidentally drops a compulsory or
    // bonus-bearing component despite every mark being 100%.
    const universalPerfectProfile = {
      ...profile([
        ['english-hl', 100], ['sepedi-fal', 100], ['maths', 100],
        ['life-orientation', 100], ['physical-sciences', 100], ['life-sciences', 100],
        ['geography', 100], ['history', 100], ['accounting', 100],
        ['business-studies', 100], ['economics', 100], ['cat', 100], ['it', 100], ['egd', 100],
      ]),
      schoolQuintile: 'q1-q3',
    }
    for (const university of Object.values(UNIVERSITY_MAP)) {
      const ceiling = computeAps(university, universalPerfectProfile)
      assert.equal(
        ceiling.total,
        ceiling.max,
        `${university.short} must reach its displayed APS maximum when all entered eligible marks are 100% (counted: ${ceiling.counted.map((item) => item.subject).join(', ')})`,
      )
    }

    // SMU: 1–7 scale on 7 named subjects incl. LO vs BSc 6-subject excl. LO override.
    const smuSeven = computeAps(UNIVERSITY_MAP.smu, profile([
      ['english-hl', 70], ['maths', 70], ['physical-sciences', 70], ['life-sciences', 70], ['accounting', 60], ['geography', 50], ['life-orientation', 60],
    ]))
    assert.equal(smuSeven.total, 38, 'SMU MBChB published minimum subject points must sum to 38')
    assert.equal(smuSeven.max, 49)
    const smuBscCourse = COURSES.find((course) => course.id === 'smu-bsc-mathematical-sciences')
    const smuBscMatch = evaluateCourse(smuBscCourse, UNIVERSITY_MAP.smu, profile([
      ['english-hl', 50], ['maths', 60], ['physical-sciences', 50], ['life-sciences', 50], ['geography', 50], ['history', 50], ['life-orientation', 90],
    ]))
    assert.equal(smuBscMatch.aps.total, 25, 'SMU BSc six-subject basket (5+4+4+4+4+4) must total 25 and exclude LO')
    assert.equal(smuBscMatch.aps.max, 42)
    assert.ok(!smuBscMatch.aps.counted.some((item) => item.subject === 'life-orientation'))
    assert.equal(smuBscMatch.status, 'qualify')
    const smuNursingMatch = evaluateCourse(COURSES.find((course) => course.id === 'smu-nursing-midwifery'), UNIVERSITY_MAP.smu, profile([
      ['english-hl', 55], ['maths', 55], ['physical-sciences', 55], ['life-sciences', 55], ['accounting', 45], ['geography', 45], ['life-orientation', 45],
    ]))
    assert.equal(smuNursingMatch.status, 'review', 'Conflicting SMU Nursing source routes must stay in review')
    assert.ok(smuNursingMatch.aps.total > 0, 'SMU Nursing review card still shows an estimated score on its basket')

    // VUT: six non-LO subjects on 1–8 base scale; LO and unverified bonuses excluded; courses review-only.
    const vutAps = computeAps(UNIVERSITY_MAP.vut, profile([
      ['english-hl', 100], ['maths', 100], ['physical-sciences', 90], ['life-sciences', 80], ['accounting', 70], ['geography', 50], ['life-orientation', 100],
    ]))
    assert.equal(vutAps.total, 8 + 8 + 8 + 7 + 6 + 4, 'VUT base score must use 8/7/6/5/4/3/2/1 bands and exclude LO')
    assert.equal(vutAps.max, 48)
    const vutMatch = evaluateCourse(COURSES.find((course) => course.uni === 'vut'), UNIVERSITY_MAP.vut, profile([
      ['english-hl', 60], ['maths', 60], ['physical-sciences', 60], ['life-sciences', 60], ['accounting', 60], ['geography', 60], ['life-orientation', 90],
    ]))
    assert.equal(vutMatch.status, 'review')
    assert.equal(vutMatch.aps.total, 30)

    // UNIZULU: FED/FCAL 8-point 6-subject scale vs FSAE 1–7 six-subject basket and 80% boundary flag.
    const uzAps = computeAps(UNIVERSITY_MAP.uzulu, profile([
      ['english-hl', 90], ['maths', 80], ['physical-sciences', 70], ['life-sciences', 60], ['accounting', 50], ['geography', 30], ['life-orientation', 95],
    ]))
    assert.equal(uzAps.total, 8 + 7 + 6 + 5 + 4 + 2, 'UNIZULU 8-point scale must score 0–29%=1 and 90–100%=8, excluding LO')
    assert.equal(uzAps.max, 48)
    const fsaeCourse = COURSES.find((course) => course.id === 'uzulu-bsc-hydrology-physics')
    const fsaeMatch = evaluateCourse(fsaeCourse, UNIVERSITY_MAP.uzulu, profile([
      ['english-hl', 80], ['maths', 80], ['physical-sciences', 80], ['life-sciences', 80], ['geography', 50], ['accounting', 50], ['life-orientation', 90],
    ]))
    assert.equal(fsaeMatch.aps.max, 42, 'FSAE course cards must use the 1–7 six-subject maximum of 42')
    assert.equal(fsaeMatch.aps.total, 36, 'FSAE four 80% marks at 7 plus two 50% marks at 4 must total 36')
    assert.ok(fsaeMatch.aps.reviewNotes?.some((note) => note.includes('>80%')), 'FSAE exact 80% boundary must trigger a review note')

    // MUT: best five on published 8-point scale; below 40% provisional 0 with reviewNotes.
    const mutAps = computeAps(UNIVERSITY_MAP.mut, profile([
      ['english-hl', 90], ['maths', 90], ['accounting', 90], ['geography', 90], ['history', 90], ['economics', 80], ['life-orientation', 90],
    ]))
    assert.equal(mutAps.total, 40, 'MUT best five at 90% must total 40, not six subjects')
    assert.equal(mutAps.max, 40)
    const mutLow = computeAps(UNIVERSITY_MAP.mut, profile([
      ['english-hl', 90], ['maths', 80], ['accounting', 70], ['geography', 60], ['history', 35], ['life-orientation', 95],
    ]))
    assert.equal(mutLow.total, 8 + 7 + 6 + 5, 'MUT omitted below-40% band provisionally scores 0 on the selected 35% subject')
    assert.ok(mutLow.reviewNotes?.some((note) => note.includes('below 40%')), 'MUT below-40% omission must be review-flagged')

    // UMP's seven-subject basket is general, but half-LO weighting is explicitly
    // verified only for the Foundation Phase BEd route; general estimates stay under review.
    const umpMax = computeAps(UNIVERSITY_MAP.ump, profile([
      ['english-hl', 100], ['afrikaans-fal', 100], ['maths', 100], ['geography', 100], ['history', 100], ['accounting', 100], ['life-orientation', 100],
    ]))
    assert.equal(umpMax.total, 45.5, 'UMP reference calculation must show the seven-subject estimate with half LO points')
    assert.equal(umpMax.max, 45.5)
    assert.ok(umpMax.reviewNotes?.some((note) => note.includes('half-Life Orientation weighting is explicitly published on the Foundation Phase BEd page only')),
      'A general UMP APS estimate must be review-flagged because the half-LO rule is only verified on the Foundation Phase BEd page')
    const umpP = computeAps(UNIVERSITY_MAP.ump, profile([
      ['english-hl', 80], ['afrikaans-fal', 60], ['maths', 70], ['geography', 50], ['history', 50], ['accounting', 50], ['life-orientation', 70],
    ]))
    assert.equal(umpP.total, 33, 'UMP seven-subject estimate: 7+5+6 plus three electives 12 plus half LO (6/2=3) equals 33')
  }

  // SPU's 13 source-backed programme records scored on the verified 2027 SPU scale.
  const spu = UNIVERSITY_MAP.spu
  const spuCourses = COURSES.filter((course) => course.uni === 'spu')
  assert.equal(spu.method, 'spu')
  assert.equal(spu.max, 56)
  assert.ok(spu.methodNote.includes('SPU 2027') || spu.methodNote.includes('2027 Undergraduate Prospectus'), 'SPU method note must cite its official 2027 prospectus table')
  assert.equal(spuCourses.length, 13, 'SPU catalogue must retain all 13 verified programme records')
  assert.ok(spuCourses.some((course) => course.sourceYear === 2027), 'SPU 2027 prospectus cross-checks must set sourceYear 2027')
  const spuBcom = COURSES.find((course) => course.id === 'spu-bcom-accounting-2026')
  assert.equal(spuBcom?.minAps, 30)
  assert.equal(evaluateCourse(spuBcom, spu, profile([
    ['english-hl', 60], ['maths', 60], ['accounting', 60], ['geography', 60], ['history', 60], ['economics', 60], ['life-orientation', 70],
  ])).status, 'review', 'Compound Maths/Accounting alternative stays review-only')
  const spuBa = COURSES.find((course) => course.id === 'spu-bachelor-of-arts-2026')
  assert.ok(evaluateCourse(spuBa, spu, profile([
    ['english-hl', 60], ['maths', 40], ['geography', 60], ['history', 60], ['accounting', 60], ['economics', 60], ['life-orientation', 60],
  ])).status === 'qualify', 'Verified SPU BA route can reach qualify when APS and subject minima are met')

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

  // TUT 2027: Life Orientation and NSC Level 1 marks are excluded from APS.
  // The official guide does not state how to choose six when more than six
  // eligible subjects are entered, so the provisional top-six estimate must
  // remain review-only rather than becoming a confirmed admission result.
  const tutUniversity = UNIVERSITY_MAP.tut
  const tutSevenEligibleProfile = profile([
    ['english-hl', 85], ['sepedi-fal', 70], ['maths', 80],
    ['physical-sciences', 75], ['life-sciences', 65], ['geography', 60],
    ['business-studies', 90], ['life-orientation', 100],
  ])
  const tutSevenEligibleAps = computeAps(tutUniversity, tutSevenEligibleProfile)
  assert.equal(tutSevenEligibleAps.counted.length, 6,
    'TUT must provisionally calculate from six eligible subjects when more than six are entered')
  assert.equal(tutSevenEligibleAps.total, 38,
    'TUT must use NSC levels 1–7 for the provisional highest-six calculation')
  assert.ok(!tutSevenEligibleAps.counted.some((item) => item.subject === 'life-orientation'),
    'TUT must exclude Life Orientation even when its mark is the highest')
  assert.ok(tutSevenEligibleAps.reviewNotes?.some((note) =>
    note.includes('does not explicitly say how the six APS subjects are selected')),
    'TUT scores with more than six eligible subjects must disclose the unresolved selection rule')
  const tutTestCourse = {
    id: 'test-tut-selection-uncertainty',
    uni: 'tut',
    name: 'TUT subject-selection uncertainty test',
    faculty: 'Test',
    minAps: 30,
    requirements: [],
    careers: [],
  }
  assert.equal(evaluateCourse(tutTestCourse, tutUniversity, tutSevenEligibleProfile).status, 'review',
    'TUT must keep a provisional top-six score in Review while subject selection remains unpublished')

  const tutFiveEligibleProfile = profile([
    ['english-hl', 70], ['sepedi-fal', 60], ['maths', 60],
    ['physical-sciences', 60], ['life-sciences', 60], ['economics', 29],
    ['life-orientation', 85],
  ])
  const tutFiveEligibleAps = computeAps(tutUniversity, tutFiveEligibleProfile)
  assert.equal(tutFiveEligibleAps.counted.length, 5,
    'TUT must exclude a Level 1 (0–29%) subject rather than assigning it APS points')
  assert.ok(tutFiveEligibleAps.notes.some((note) => note.includes('Only 5 eligible subjects')),
    'TUT must disclose when fewer than six eligible APS subjects are available')
  const tutIncompleteCourse = {
    id: 'test-tut-incomplete-aps',
    uni: 'tut',
    name: 'TUT incomplete APS test',
    faculty: 'Test',
    minAps: 24,
    requirements: [],
    careers: [],
  }
  assert.equal(evaluateCourse(tutIncompleteCourse, tutUniversity, tutFiveEligibleProfile).status, 'review',
    'A partial TUT APS must never become a definite qualification or rejection')

  return { profile, uwc, wits }
}


