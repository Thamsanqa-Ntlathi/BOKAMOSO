// Admission test section 4 — invoked by scripts/test-admissions.mjs with shared engine modules.
export function runAdmissionsPart4(deps) {
  const { BASE_COURSES, COURSES, UNIVERSITY_MAP, assert, computeAps, cut, evaluateCourse, getReply, hasPublishedApsFloor, matchesForUniversity, profile, tut } = deps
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
  const ufhCourses = COURSES.filter((course) => course.uni === 'ufh')
  assert.equal(ufh.method, 'pending',
    'UFH must remain unscored until its 2027 conversion and subject-selection rules are confirmed')
  assert.equal(ufh.max, 0)
  assert.equal(ufhCourses.length, 43, 'UFH 2027 Study Guide programme records must all remain present')
  assert.ok(ufhCourses.every((course) => course.minAps > 0 && course.sourceYear === 2027),
    'All 43 UFH records must retain their published 2027 programme floors as reference data')
  const ufhSourceCourses = BASE_COURSES.filter((course) => course.uni === 'ufh')
  assert.equal(ufhSourceCourses.length, 43, 'UFH base programme data must retain all 43 source-backed records')
  const ufhReview = ufhSourceCourses[0]?.admissionReview ?? ''
  assert.match(ufhReview, /production calculator exposes seven input pairs but does not publish a percentage-to-points conversion/i,
    'UFH programme notes must not claim the production calculator publishes a points conversion')
  assert.match(ufhReview, /separate official-domain development-site calculator describes an NSC seven-point scale with different field labels/i,
    'UFH programme notes must distinguish the development-site scale description from production')
  assert.doesNotMatch(ufhReview, /live 2027 calculator confirms an NSC seven-point scale/i,
    'UFH programme notes must not attribute the development-site scale to the live production calculator')
  const ufhAcc = COURSES.find((course) => course.id === 'ufh-bcom-accounting')
  const ufhAccMatch = evaluateCourse(ufhAcc, ufh, profile([
    ['english-hl', 60], ['maths', 60], ['accounting', 60], ['economics', 60], ['geography', 50], ['history', 50], ['life-orientation', 50],
  ]))
  assert.equal(ufhAccMatch.aps.total, 0,
    'UFH programme thresholds must not be used to reverse-engineer an APS conversion')
  assert.equal(ufhAccMatch.aps.max, 0,
    'UFH programme cards must not display a numeric APS maximum while pending')
  assert.equal(ufhAccMatch.aps.counted.length, 0,
    'UFH pending programme cards must not claim any subjects were counted')
  assert.equal(ufhAccMatch.status, 'review',
    'A learner meeting a published UFH programme floor must still receive a review-only outcome')
  assert.equal(ufhAccMatch.apsShort, 0,
    'UFH pending programme cards must not display an APS shortfall')
  assert.ok(ufhAccMatch.gaps.some((gap) => gap.includes('No APS or eligibility decision is calculated')),
    'UFH programme cards must explain that published thresholds are reference information only')
  const ufhCompleteProfile = profile([
    ['english-hl', 80], ['english-fal', 75], ['maths', 70], ['life-orientation', 90],
    ['physical-sciences', 70], ['life-sciences', 65], ['geography', 60], ['history', 55],
  ])
  for (const course of ufhCourses) {
    const match = evaluateCourse(course, ufh, ufhCompleteProfile)
    assert.equal(match.status, 'review', `${course.id} must remain review-only while UFH's method is pending`)
    assert.equal(match.aps.total, 0, `${course.id} must not display a calculated UFH APS`)
    assert.equal(match.aps.max, 0, `${course.id} must not display a numeric UFH score maximum`)
    assert.equal(match.aps.counted.length, 0, `${course.id} must not claim any UFH subjects were counted`)
  }


  const smu = UNIVERSITY_MAP.smu
  const smuCourses = COURSES.filter((course) => course.uni === 'smu')
  assert.equal(smu.method, 'smu')
  assert.equal(smu.max, 49)
  assert.equal(smu.planningNotice?.sourceYear, 2027, 'SMU application dates must be scoped to the official 2027 application cycle')
  assert.equal(smuCourses.length, 20)
  assert.equal(smuCourses.filter((course) => course.apsMethod === 'smu-six-excl-lo').length, 7, 'Four BSc and three BSc-ECP records must use the six-subject excl.-LO method')
  for (const id of ['smu-mbchb-ecp', 'smu-nursing-midwifery', 'smu-oral-hygiene']) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course.admissionReview, `${id} must retain explicit source-conflict review notes`)
  }
  assert.equal(COURSES.find((item) => item.id === 'smu-mbchb')?.minAps, 38)
  assert.equal(COURSES.find((item) => item.id === 'smu-bpharm')?.minAps, 32)

  const mut = UNIVERSITY_MAP.mut
  const mutCourses = COURSES.filter((course) => course.uni === 'mut')
  assert.equal(mut.method, 'mut')
  assert.equal(mut.max, 40)
  assert.equal(mut.planningNotice?.sourceYear, 2027)
  assert.equal(mutCourses.length, 29)
  const mutFullMatch = evaluateCourse(COURSES.find((course) => course.id === 'mut-diploma-accounting'), mut, profile([
    ['english-hl', 60], ['maths', 50], ['accounting', 50], ['geography', 50], ['history', 50], ['economics', 50], ['life-orientation', 60],
  ]))
  assert.equal(mutFullMatch.status, 'review', 'MUT programme matches must stay review-only due to omitted below-40% bands and LO wording')
  assert.ok(mutFullMatch.aps.total > 0, 'MUT programme cards must show the estimated best-five score for reference')

  const vut = UNIVERSITY_MAP.vut
  const vutCourses = COURSES.filter((course) => course.uni === 'vut')
  assert.equal(vut.method, 'vut')
  assert.equal(vut.max, 48)
  assert.equal(vutCourses.length, 46)
  assert.ok(vutCourses.every((course) => Boolean(course.admissionReview)), 'VUT bonus/faculty selection caveats remain explicit on every VUT course')
  const vutFmsCourse = COURSES.find((course) => course.id === 'vut-dip-cost-and-management-accounting')
  const vutFmsMatch = evaluateCourse(vutFmsCourse, vut, profile([
    ['english-hl', 60], ['accounting', 60], ['maths', 50], ['geography', 50], ['history', 50], ['economics', 50], ['life-orientation', 80],
  ]))
  assert.equal(vutFmsMatch.status, 'review')
  assert.equal(vutFmsMatch.aps.total, 5 + 5 + 4 + 4 + 4 + 4, 'VUT FMS card must show base points excluding LO and excluding unverified bonuses')

  const unizulu = UNIVERSITY_MAP.uzulu
  assert.equal(unizulu.method, 'uzulu')
  assert.equal(unizulu.max, 48)
  const unizuluProgrammeRoutes = COURSES.filter((course) => course.uni === 'uzulu')
  assert.equal(unizuluProgrammeRoutes.length, 22)
  assert.equal(evaluateCourse(COURSES.find((course) => course.id === 'uzulu-bcom-accounting'), unizulu, profile([
    ['english-hl', 60], ['maths', 60], ['accounting', 60], ['geography', 60], ['history', 60], ['economics', 60], ['life-orientation', 90],
  ])).status, 'qualify', 'FCAL BCom Accounting on verified 8-point six-subject scale can qualify')
  for (const id of ['uzulu-bsc-computer-science-mathematics-current-page', 'uzulu-bsc-computer-science-physics-current-page', 'uzulu-bsc-computer-science-statistics-current-page']) {
    const course = COURSES.find((item) => item.id === id)
    assert.equal(course.minAps, 0, `${id} must not invent a numeric floor where sources conflict`)
    const match = evaluateCourse(course, unizulu, profile([
      ['english-hl', 60], ['maths', 70], ['physical-sciences', 60], ['life-sciences', 60], ['geography', 60], ['accounting', 60], ['life-orientation', 80],
    ]))
    assert.equal(match.status, 'review')
    assert.ok(match.aps.total > 0, 'CS review card still displays the FSAE score estimate for context')
  }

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
  const dutLibrary = dutCourses.find((course) => course.id === 'dut-diploma-library-information-studies')
  assert.ok(dutLibrary &&
    dutLibrary.minAps === 0 &&
    dutLibrary.programmeCode === 'DUDLS3' &&
    dutLibrary.saqaId === '111835' &&
    dutLibrary.sourceYear === 2027 &&
    dutLibrary.applicationDeadline === '2026-09-30' &&
    dutLibrary.campuses?.includes('Ritson Campus (Durban)') &&
    dutLibrary.programmeSourceUrl === 'https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf',
    'DUT Library and Information Studies must retain its official 2027 CAO code, SAQA ID, campus, source and published deadline')
  assert.ok(dutLibrary?.requirements.some((requirement) =>
    requirement.anyOf.includes('english-hl') &&
    requirement.minimumBySubject?.['english-hl'] === 40 &&
    requirement.minimumBySubject?.['english-fal'] === 50,
  ) && dutLibrary.requirements.some((requirement) =>
    requirement.minimumBySubject?.maths === 40 &&
    requirement.minimumBySubject?.['maths-lit'] === 50,
  ) && dutLibrary.requirements.some((requirement) =>
    requirement.minSubjects === 4 &&
    requirement.min === 40 &&
    requirement.distinctFromPrevious &&
    requirement.label.includes('not more than one language'),
  ), 'DUT Library and Information Studies must preserve the exact English, Mathematics/Maths Literacy and four-additional-subject NSC thresholds')
  assert.ok(dutLibrary?.thresholdDescription?.includes('no numeric APS minimum') &&
    dutLibrary.admissionReview?.includes('maximum-one-language restriction') &&
    dutLibrary.admissionReview.includes('English test') &&
    dutLibrary.admissionReview.includes('aptitude test') &&
    dutLibrary.admissionAlternatives?.some((alternative) =>
      alternative.label === 'NC(V) Level 4 entry' &&
      alternative.description.includes('50%') &&
      alternative.description.includes('60%') &&
      alternative.sourceUrl === dutLibrary.programmeSourceUrl,
    ), 'DUT Library and Information Studies must retain its non-numeric selection conditions and separate NC(V) route')
  const dutLibraryMatch = evaluateCourse(dutLibrary, dut, profile([
    ['english-fal', 50], ['maths', 40], ['sepedi-hl', 40], ['physical-sciences', 40],
    ['accounting', 40], ['geography', 40], ['life-orientation', 100],
  ]))
  assert.equal(dutLibraryMatch.aps.total, 19,
    'DUT Library and Information Studies must use the general top-six score, not include Life Orientation or invent a programme APS floor')
  assert.equal(dutLibraryMatch.aps.max, 42)
  assert.equal(dutLibraryMatch.status, 'review',
    'DUT Library and Information Studies must remain review-only because its one-language cap and non-mark tests need manual confirmation')
  assert.ok(!dutLibraryMatch.gaps.some((gap) =>
    gap.includes('English Home Language') || gap.includes('Mathematics Level 3') ||
    gap.includes('Four additional recognised 20-credit subjects'),
  ), 'A learner meeting the published subject minima must not receive a false subject-gap warning')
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
  assert.equal(dutLeads.length, 36, 'All 33 dated DUT routes and three undated departmental references must appear in the results workflow')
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

  console.log('Admission checks passed: 26 public universities represented, 25 configured APS/AP methods and UFH pending; verified MUT/SPU/SMU/VUT/UNIZULU/UMP scales, LO and bonus rules, faculty overrides and review flags; UCT 28 selection-review routes; TUT 47 routes; DUT 33 dated 2027 routes; UNISA six-subject APS; NMU Applicant Score; CPUT Method 1/2/3; CUT, WSU, UNIVEN and UL APS methods; Guide safety and matching regression checks.')
  return {}
}


