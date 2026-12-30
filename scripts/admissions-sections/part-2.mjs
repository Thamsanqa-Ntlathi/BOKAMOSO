// Admission test section 2 — invoked by scripts/test-admissions.mjs with shared engine modules.
export function runAdmissionsPart2(deps) {
  const { COURSES, UNIVERSITY_MAP, assert, computeAps, evaluateCourse, getProfileInputIssue, getReply, matchesForUniversity, profile, uwc, wits } = deps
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
  assert.equal(ump.method, 'ump')
  assert.equal(ump.max, 45.5)
  const umpCourses = COURSES.filter((course) => course.uni === 'ump')
  assert.equal(umpCourses.length, 7)
  const umpFp = COURSES.find((course) => course.id === 'ump-bed-foundation-phase')
  assert.equal(umpFp?.minApsBySubject?.['maths-lit'], 27)
  assert.equal(umpFp?.apsMethod, 'ump-foundation-phase-half-lo',
    'Only the UMP Foundation Phase BEd route explicitly verifies half-weighted Life Orientation')
  const umpProfile = profile([
    ['english-hl', 100], ['afrikaans-fal', 100], ['maths', 100], ['geography', 100],
    ['history', 100], ['accounting', 100], ['life-orientation', 100],
  ])
  const umpFpMatch = evaluateCourse(umpFp, ump, umpProfile)
  assert.equal(umpFpMatch.aps.reviewNotes?.length ?? 0, 0,
    'The official Foundation Phase BEd route should use its verified half-LO formula without an APS-method review flag')
  const umpOtherRoute = evaluateCourse({
    id: 'test-ump-unverified-general-route', uni: 'ump', name: 'UMP unverified general route',
    faculty: 'Test', minAps: 1, requirements: [], careers: [],
  }, ump, umpProfile)
  assert.equal(umpOtherRoute.status, 'review',
    'Other UMP programme routes must remain review-only until the general LO weighting is confirmed')
  assert.ok(umpOtherRoute.aps.reviewNotes?.some((note) => note.includes('half-Life Orientation weighting is explicitly published')),
    'Other UMP programmes must explain why the seven-subject score remains an estimate')
  assert.ok(umpOtherRoute.gaps.some((gap) => gap.includes('not published the half-Life Orientation weighting')),
    'Non-Foundation Phase UMP matches must display the unresolved weighting in their learner-facing review gaps')
  const umpLowEstimate = evaluateCourse({
    id: 'test-ump-unverified-low-route', uni: 'ump', name: 'UMP unverified low-score route',
    faculty: 'Test', minAps: 42, requirements: [], careers: [],
  }, ump, profile([
    ['english-hl', 10], ['afrikaans-fal', 10], ['maths', 10], ['geography', 10],
    ['history', 10], ['accounting', 10], ['life-orientation', 10],
  ]))
  assert.equal(umpLowEstimate.status, 'review',
    'An unverified UMP APS method must not be presented as a firm miss below a programme floor')
  const umpHcert = COURSES.find((course) => course.id === 'ump-higher-certificate-ict-user-support')
  assert.equal(evaluateCourse(umpHcert, ump, profile([
    ['english-hl', 60], ['maths', 60], ['afrikaans-fal', 50], ['geography', 50], ['history', 50], ['accounting', 50], ['life-orientation', 60],
  ])).status, 'review', 'UMP Higher Certificate alternative basket remains review-only')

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
  assert.equal(cutBelowThirty.counted.find((item) => item.subject === 'geography')?.points, 0,
    'CUT provisionally assigns zero to a selected 29% mark while current documents omit that band')
  const cutAtThirty = computeAps(cut, profile([
    ['english-hl',70], ['maths',80], ['physical-sciences',70],
    ['life-sciences',60], ['accounting',60], ['geography',30],
    ['life-orientation',50],
  ]))
  assert.equal(cutAtThirty.counted.find((item) => item.subject === 'geography')?.points, 2,
    'CUT’s published 30–39% band includes exactly 30% and awards two points')
  assert.equal(cutAtThirty.reviewNotes?.some((note) => note.includes('does not state the points')), false,
    'Exactly 30% is inside CUT’s current published 30–39% band and does not trigger the below-30 gap')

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

  // UKZN's 2027 prospectus requires English and Mathematics/Maths Literacy
  // in the six-subject APS basket when more than seven subjects were taken.
  // A high provisional top-six total must not conceal either missing core mark.
  const ukznUniversity = UNIVERSITY_MAP.ukzn
  const ukznMissingCoreProfile = profile([
    ['afrikaans-hl', 88], ['sepedi-fal', 87], ['geography', 86],
    ['history', 85], ['accounting', 84], ['business-studies', 83],
    ['economics', 82], ['life-sciences', 81],
  ])
  const ukznMissingCoreAps = computeAps(ukznUniversity, ukznMissingCoreProfile)
  assert.equal(ukznMissingCoreAps.counted.length, 6,
    'UKZN may display a provisional six-subject estimate while the core marks are absent')
  assert.ok(ukznMissingCoreAps.notes.some((note) => note.includes('UKZN requires English')),
    'UKZN must explain when English is missing from a more-than-seven-subject basket')
  assert.ok(ukznMissingCoreAps.notes.some((note) => note.includes('UKZN requires Mathematics')),
    'UKZN must explain when Mathematics or Mathematical Literacy is missing from a more-than-seven-subject basket')
  const ukznCoreTestCourse = {
    id: 'test-ukzn-missing-core-basket',
    uni: 'ukzn',
    name: 'UKZN missing core APS basket test',
    faculty: 'Test',
    minAps: 30,
    requirements: [],
    careers: [],
  }
  const ukznMissingCoreMatch = evaluateCourse(ukznCoreTestCourse, ukznUniversity, ukznMissingCoreProfile)
  assert.equal(ukznMissingCoreMatch.aps.total, 42,
    'The deliberately partial UKZN basket should expose why an apparently strong provisional total needs review')
  assert.equal(ukznMissingCoreMatch.status, 'review',
    'UKZN must not show a confirmed qualification when its compulsory six-subject core basket is incomplete')
  assert.ok(ukznMissingCoreMatch.gaps.some((gap) => gap.includes('UKZN’s 2027 rule requires English and Mathematics')),
    'UKZN results must explain which compulsory APS basket rule is still incomplete')

  return { cut, cutNscOnlyCourse, cutRadiography }
}


