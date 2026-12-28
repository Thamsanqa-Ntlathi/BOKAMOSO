// Admission test section 3 — invoked by scripts/test-admissions.mjs with shared engine modules.
export function runAdmissionsPart3(deps) {
  const { COURSES, UNIVERSITY_MAP, assert, band7, band8, computeAps, cut, cutNscOnlyCourse, cutRadiography, evaluateCourse, getApsCompletionWarning, matchesForUniversity, profile } = deps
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
  return { tut }
}


