import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getApsReadiness, validateProfile } from '../src/lib/profileValidation.ts'
import { computeAps } from '../src/lib/aps.ts'
import { calculateUpAps } from '../src/lib/upAps.ts'
import { calculateNwuAps } from '../src/lib/nwuAps.ts'
import { matricPassType } from '../src/lib/nscPass.ts'
import { UNIVERSITY_MAP } from '../src/data/universities.ts'
import { UNIVERSITIES } from '../src/data/universities.ts'
import { evaluateSubjectRequirement, evaluateSubjectCountRequirement } from '../src/lib/subjectRequirements.ts'
import { validateCourseCatalogue } from '../src/lib/catalogueValidation.ts'
import { restoreLearnerProfile, saveLearnerProfile } from '../src/lib/profileStorage.ts'
import { COURSES } from '../src/data/courses.ts'
import { evaluateCourse } from '../src/lib/matching.ts'
import { SUBJECTS } from '../src/data/subjects.ts'

const sevenSubjects = [
  { subject: 'english-hl', mark: 80 },
  { subject: 'maths', mark: 75 },
  { subject: 'physical-sciences', mark: 70 },
  { subject: 'life-sciences', mark: 65 },
  { subject: 'geography', mark: 60 },
  { subject: 'history', mark: 55 },
  { subject: 'life-orientation', mark: 85 },
]

const profile = (subjects = sevenSubjects) => ({
  name: '',
  grade: '12',
  admissionYear: '2027',
  province: '',
  interests: [],
  subjects,
})

const verified = (method = 'standard7') => ({
  id: 'test-university',
  name: 'Test University',
  short: 'Test',
  city: 'Test',
  province: 'Gauteng',
  method,
  methodNote: '',
  scaleLabel: 'out of 42',
  max: 42,
  website: 'https://example.edu',
  vibe: '',
  verificationStatus: 'verified',
  verificationYear: '2027',
  verificationSource: 'https://example.edu/official-2027-prospectus',
})

test('recognizes Sepedi and the expanded South African Home Language list', () => {
  const result = validateProfile(profile([{ subject: 'sepedi-hl', mark: 82 }]));
  assert.equal(result.valid, true);
  assert.deepEqual(result.completedSubjects, ['sepedi-hl']);
});

test('accepts 0% and 100% as valid boundary marks', () => {
  const result = validateProfile(profile([
    { subject: 'english-hl', mark: 0 },
    { subject: 'maths', mark: 100 },
  ]))
  assert.equal(result.valid, true)
  assert.equal(result.completedSubjects.length, 2)
})

for (const mark of [-1, 101, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
  test(`rejects invalid mark ${String(mark)}`, () => {
    const result = validateProfile(profile([
      { subject: 'english-hl', mark },
    ]))
    assert.equal(result.valid, false)
    assert.match(result.errors.join(' '), /0 to 100/)
  })
}

test('rejects unknown subject keys and duplicate subject entries', () => {
  const unknown = validateProfile(profile([{ subject: 'made-up-subject', mark: 70 }]))
  assert.equal(unknown.valid, false)
  assert.match(unknown.errors.join(' '), /not recognized/)

  const duplicate = validateProfile(profile([
    { subject: 'english-hl', mark: 70 },
    { subject: 'english-hl', mark: 80 },
  ]))
  assert.equal(duplicate.valid, false)
  assert.match(duplicate.errors.join(' '), /more than once/)
})

test('empty, one-mark and two-mark profiles remain incomplete', () => {
  const uni = verified('standard7')
  for (const subjects of [
    [],
    [{ subject: 'english-hl', mark: 80 }],
    [{ subject: 'english-hl', mark: 80 }, { subject: 'maths', mark: 70 }],
  ]) {
    assert.equal(getApsReadiness(uni, profile(subjects)).status, 'incomplete')
  }
})

test('a complete six-subject standard profile is ready only with dated source metadata', () => {
  const complete = sevenSubjects.filter((row) => row.subject !== 'life-orientation')
  const result = getApsReadiness(verified('standard7'), profile(complete))
  assert.equal(result.status, 'ready')

  const noSource = { ...verified('standard7'), verificationStatus: undefined }
  assert.equal(getApsReadiness(noSource, profile(complete)).status, 'review-required')
  const staleSource = { ...verified('standard7'), verificationYear: '2026' }
  assert.equal(getApsReadiness(staleSource, profile(complete)).status, 'review-required')
  const insecureSource = { ...verified('standard7'), verificationSource: 'http://example.edu/prospectus' }
  assert.equal(getApsReadiness(insecureSource, profile(complete)).status, 'review-required')
})

test('UP 2027 uses six marked non-LO subjects without reserving English or Maths APS slots', () => {
  const upSubjects = [
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'maths', mark: 75 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 65 },
    { subject: 'geography', mark: 60 },
    { subject: 'accounting', mark: 55 },
    { subject: 'life-orientation', mark: 90 },
  ]
  const result = getApsReadiness(verified('up'), profile(upSubjects))
  assert.equal(result.status, 'ready')
})

test('Wits requires seven entered subjects but stays blocked until programme-specific slots are supported', () => {
  const wits = verified('wits')
  assert.equal(getApsReadiness(wits, profile(sevenSubjects)).status, 'review-required')
  assert.equal(getApsReadiness(wits, profile(sevenSubjects.slice(0, 6))).status, 'incomplete')
  assert.equal(getApsReadiness(wits, profile([...sevenSubjects, { subject: 'accounting', mark: 70 }])).status, 'review-required')
})

test('UWC requires English, an additional language, Maths or Maths Literacy, LO and three other subjects', () => {
  const uwcSubjects = [
    { subject: 'english-hl', mark: 80 },
    { subject: 'sepedi-hl', mark: 75 },
    { subject: 'maths-lit', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
    { subject: 'life-orientation', mark: 80 },
  ]
  assert.equal(getApsReadiness(verified('uwc'), profile(uwcSubjects)).status, 'ready')
  assert.equal(getApsReadiness(verified('uwc'), profile(sevenSubjects)).status, 'incomplete')
})

test('NWU 2027 counts the six best subjects excluding Life Orientation', () => {
  const marks = [
    { subject: 'setswana-hl', mark: 72 },
    { subject: 'english-hl', mark: 69 },
    { subject: 'dramatic-arts', mark: 85 },
    { subject: 'maths', mark: 82 },
    { subject: 'accounting', mark: 69 },
    { subject: 'business-studies', mark: 76 },
    { subject: 'life-orientation', mark: 99 },
  ]
  const result = calculateNwuAps(marks)
  assert.equal(result.total, 36)
  assert.equal(result.counted.length, 6)
  assert.equal(result.excluded[0].subject, 'life-orientation')
})

test('NWU APS uses six best subjects and does not reserve English or Mathematics slots', () => {
  const marks = [
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 65 },
    { subject: 'geography', mark: 60 },
    { subject: 'history', mark: 55 },
    { subject: 'accounting', mark: 50 },
  ]
  assert.equal(getApsReadiness(verified('nwu'), profile(marks)).status, 'ready')
  assert.equal(calculateNwuAps(marks).counted.length, 6)
})

test('UP APS selects the six highest eligible subjects regardless of input order', () => {
  const result = calculateUpAps([
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'english-hl', mark: 70 },
    { subject: 'maths', mark: 60 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'life-sciences', mark: 40 },
    { subject: 'geography', mark: 30 },
    { subject: 'accounting', mark: 100 },
    { subject: 'life-orientation', mark: 100 },
    { subject: 'ap-mathematics', mark: 100 },
  ])
  assert.deepEqual(result.counted.map((row) => row.subject), [
    'accounting', 'sepedi-hl', 'english-hl', 'maths', 'physical-sciences', 'life-sciences',
  ])
  assert.equal(result.total, 32)
  assert.deepEqual(result.excluded.map((row) => row.subject).sort(), [
    'ap-mathematics', 'geography', 'life-orientation',
  ])
})

test('UP APS excludes Life Orientation and cannot exceed 42 points', () => {
  const result = calculateUpAps([
    ...Array.from({ length: 7 }, (_, index) => ({ subject: `subject-${index}`, mark: 100 })),
    { subject: 'life-orientation', mark: 100 },
  ])
  assert.equal(result.counted.length, 6)
  assert.equal(result.total, 42)
  assert.equal(result.excluded.some((row) => row.subject === 'life-orientation'), true)
})

test('UCT stays review-required until programme-specific slots and faculty FPS are implemented', () => {
  const result = getApsReadiness(verified('uct'), profile(sevenSubjects))
  assert.equal(result.status, 'review-required')
  assert.match(result.messages.join(' '), /programme-required subject/)
})

test('institutions with pending APS methods stay unverified', () => {
  assert.equal(getApsReadiness({ ...verified('pending'), verificationStatus: undefined }, profile()).status, 'unverified')
})

test('malformed profile containers are rejected', () => {
  assert.equal(validateProfile(null).valid, false)
  assert.equal(validateProfile({ ...profile(), subjects: null }).valid, false)
  assert.equal(validateProfile({ ...profile(), interests: 'not-an-array' }).valid, false)
})

test('NSC estimate does not assume English is the institution language of learning and teaching', () => {
  const marks = [
    { subject: 'english-fal', mark: 35 },
    { subject: 'sepedi-hl', mark: 60 },
    { subject: 'maths', mark: 55 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'life-sciences', mark: 45 },
    { subject: 'geography', mark: 40 },
    { subject: 'life-orientation', mark: 70 },
  ]
  const result = matricPassType(profile(marks))
  assert.equal(result.type, 'NSC pass pattern met')
  assert.equal(result.qualifies, true)
  assert.match(result.detail, /does not establish Higher Certificate, Diploma or Bachelor admission/)
  assert.doesNotMatch(result.detail, /English is used as the language-of-learning proxy/)
})

test('NSC estimate requires the national Home Language result and the seven-subject profile', () => {
  const missingHomeLanguage = matricPassType(profile([
    { subject: 'english-fal', mark: 80 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 60 },
    { subject: 'history', mark: 50 },
    { subject: 'life-orientation', mark: 80 },
  ]))
  assert.equal(missingHomeLanguage.qualifies, false)
  assert.match(missingHomeLanguage.detail, /Home Language/)
})

test('UKZN 2027 remains review-required because its prospectus point scale is internally inconsistent', () => {
    const ukzn = UNIVERSITY_MAP.ukzn
  assert.equal(ukzn.verificationStatus, 'review-required')
  assert.equal(ukzn.verificationYear, '2027')
  assert.equal(ukzn.max, 0)
  assert.match(ukzn.methodNote, /under review/)
  assert.equal(ukzn.verificationSource, 'https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf')
  const completeUkzn = profile([
    { subject: 'english-hl', mark: 80 },
    { subject: 'maths', mark: 75 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 65 },
    { subject: 'geography', mark: 60 },
    { subject: 'history', mark: 55 },
    { subject: 'life-orientation', mark: 85 },
  ])
  const result = getApsReadiness(ukzn, completeUkzn)
  assert.equal(result.status, 'review-required')
})

test('NSC estimate does not call the certificate pattern a Higher Certificate or Bachelor admission outcome', () => {
  const marks = [
    { subject: 'english-fal', mark: 35 },
    { subject: 'sepedi-hl', mark: 45 },
    { subject: 'maths', mark: 40 },
    { subject: 'physical-sciences', mark: 40 },
    { subject: 'life-sciences', mark: 33 },
    { subject: 'geography', mark: 32 },
    { subject: 'life-orientation', mark: 30 },
  ]
  const result = matricPassType(profile(marks))
  assert.equal(result.type, 'NSC pass pattern met')
  assert.equal(result.qualifies, true)
  assert.match(result.detail, /does not establish Higher Certificate, Diploma or Bachelor admission/)
})

test('NSC estimate pauses when a failed subject needs SBA evidence not collected by the app', () => {
  const marks = [
    { subject: 'english-fal', mark: 25 },
    { subject: 'sepedi-hl', mark: 60 },
    { subject: 'maths', mark: 55 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'life-sciences', mark: 45 },
    { subject: 'geography', mark: 40 },
    { subject: 'life-orientation', mark: 70 },
  ]
  const result = matricPassType(profile(marks))
  assert.equal(result.type, 'Review SBA evidence')
  assert.equal(result.qualifies, false)
  assert.match(result.detail, /SBA component to be submitted/)
})

test('NSC estimator does not use university APS rules or the six-subject APS subtotal as a pass decision', () => {
  const result = matricPassType(profile([
    { subject: 'english-hl', mark: 40 },
    { subject: 'sepedi-fal', mark: 40 },
    { subject: 'maths', mark: 40 },
    { subject: 'physical-sciences', mark: 30 },
    { subject: 'life-sciences', mark: 30 },
    { subject: 'geography', mark: 30 },
    { subject: 'life-orientation', mark: 30 },
  ]))
  assert.equal(result.type, 'NSC pass pattern met')
  assert.equal(result.qualifies, true)
  assert.match(result.detail, /30% in three other subjects/)
  assert.doesNotMatch(result.detail, /Bachelor's Degree access|Higher Certificate access/)
})

test('alternative subject thresholds use the correct minimum for each route', () => {
  const requirement = {
    anyOf: ['maths'],
    min: 40,
    label: 'Mathematics or Mathematical Literacy',
    alternatives: [{ anyOf: ['maths-lit'], min: 60 }],
  }
  assert.deepEqual(
    evaluateSubjectRequirement(requirement, [{ subject: 'maths', mark: 40 }]),
    { met: true },
  )
  assert.deepEqual(
    evaluateSubjectRequirement(requirement, [{ subject: 'maths-lit', mark: 60 }]),
    { met: true },
  )
  const failed = evaluateSubjectRequirement(requirement, [{ subject: 'maths-lit', mark: 59 }])
  assert.equal(failed.met, false)
  assert.match(failed.gap, /59% vs 60% needed/)
})

test('separate Home Language and First Additional Language requirements are both enforced', () => {
  const home = { anyOf: ['english-hl', 'sepedi-hl'], min: 60, label: 'Home Language' }
  const fal = { anyOf: ['english-fal', 'sepedi-fal'], min: 60, label: 'First Additional Language' }
  const onlyHome = [{ subject: 'sepedi-hl', mark: 65 }]
  assert.equal(evaluateSubjectRequirement(home, onlyHome).met, true)
  assert.equal(evaluateSubjectRequirement(fal, onlyHome).met, false)
  assert.match(evaluateSubjectRequirement(fal, onlyHome).gap, /First Additional Language/)
})

test('conditional subject thresholds depend on whether the learner took Accounting', () => {
  const requirement = {
    anyOf: ['maths'],
    min: 65,
    label: 'Mathematics',
    alternatives: [{
      anyOf: ['maths'],
      min: 60,
      when: { subject: 'accounting', present: true },
    }],
  }
  assert.equal(evaluateSubjectRequirement(requirement, [
    { subject: 'maths', mark: 60 },
    { subject: 'accounting', mark: '' },
  ]).met, true)
  const noAccounting = evaluateSubjectRequirement(requirement, [
    { subject: 'maths', mark: 60 },
  ])
  assert.equal(noAccounting.met, false)
  assert.match(noAccounting.gap, /60% vs 65% needed/)
  assert.equal(evaluateSubjectRequirement(requirement, [
    { subject: 'maths', mark: 65 },
  ]).met, true)
})

test('NWU 2027 BEng lists each engineering field with the official shared thresholds', () => {
  const fields = [
    ['nwu-beng-chemical', 'Chemical Engineering'],
    ['nwu-beng-electrical-electronic', 'Electrical and Electronic Engineering'],
    ['nwu-beng-computer-electronic', 'Computer and Electronic Engineering'],
    ['nwu-beng-mechanical', 'Mechanical Engineering'],
    ['nwu-beng-industrial', 'Industrial Engineering'],
    ['nwu-beng-mechatronic', 'Mechatronic Engineering'],
  ]
  for (const [id, field] of fields) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course, `missing NWU BEng field: ${field}`)
    assert.equal(course.name, `BEng — ${field}`)
    assert.equal(course.minAps, 34)
    assert.deepEqual(course.campuses, ['Potchefstroom'])
    assert.equal(course.verificationStatus, 'verified')
    assert.equal(course.verificationYear, '2027')
    assert.equal(course.verificationSource, 'https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf')
    assert.equal(course.requirements.find((item) => item.label === 'Mathematics')?.min, 70)
    assert.equal(course.requirements.find((item) => item.label === 'Physical Sciences')?.min, 70)
    assert.equal(course.requirements.find((item) => item.label === 'Afrikaans or English')?.min, 60)
    assert.equal(course.subjectCountRequirements[0].count, 4)
    assert.equal(course.subjectCountRequirements[0].minMark, 50)
  }
})

test('NWU 2027 LLB catalogue entry includes both languages and the Mathematics/Maths Literacy alternatives', () => {
  const course = COURSES.find((item) => item.id === 'nwu-llb')
  assert.ok(course)
  assert.equal(course.minAps, 34)
  assert.equal(course.requirements.find((item) => item.label === 'Home Language')?.min, 60)
  assert.equal(course.requirements.find((item) => item.label === 'First Additional Language')?.min, 60)
  const maths = course.requirements.find((item) => item.label === 'Mathematics or Mathematical Literacy')
  assert.equal(maths?.min, 40)
  assert.deepEqual(maths?.alternatives, [{ anyOf: ['maths-lit'], min: 60 }])
})

test('NWU records with campus-sensitive or mixed programme rules stay review-required', () => {
  for (const id of ['nwu-bcom-ca', 'nwu-bcom', 'nwu-bed', 'nwu-ba']) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course, `missing catalogue record ${id}`)
    assert.equal(course.verificationStatus, 'review-required')
    assert.equal(course.verificationYear, '2027')
    assert.equal(course.verificationSource, 'https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf')
  }
})

test('NWU bachelor admission counts four 50% subjects separately from APS and excludes LO', () => {
  const requirement = {
    minMark: 50,
    count: 4,
    label: 'NWU bachelor admission (four subjects at 50%)',
    exclude: ['life-orientation'],
  }
  const threeAt50 = [
    { subject: 'english-hl', mark: 60 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 55 },
    { subject: 'life-sciences', mark: 49 },
    { subject: 'geography', mark: 45 },
    { subject: 'history', mark: 40 },
    { subject: 'life-orientation', mark: 100 },
  ]
  const failed = evaluateSubjectCountRequirement(requirement, threeAt50)
  assert.equal(failed.met, false)
  assert.match(failed.gap, /3 of 4 subjects are at 50% or higher/)
  const fourAt50 = threeAt50.map((row) =>
    row.subject === 'life-sciences' ? { ...row, mark: 50 } : row,
  )
  assert.equal(evaluateSubjectCountRequirement(requirement, fourAt50).met, true)

  const duplicated = evaluateSubjectCountRequirement(requirement, [
    { subject: 'maths', mark: 100 },
    { subject: 'maths', mark: 100 },
    { subject: 'physical-sciences', mark: 100 },
    { subject: 'life-sciences', mark: 100 },
    { subject: 'geography', mark: 100 },
  ])
  assert.equal(duplicated.met, false)
  assert.match(duplicated.gap, /duplicate subject entries/)
})

test('NWU BSc Computer Science and Mathematics is split by campus language requirements', () => {
  const mahikeng = COURSES.find((item) => item.id === 'nwu-bsc-cs-maths-mahikeng')
  const vanderbijlpark = COURSES.find((item) => item.id === 'nwu-bsc-cs-maths-vanderbijlpark')
  const potchefstroom = COURSES.find((item) => item.id === 'nwu-bsc-cs-maths-potchefstroom')
  assert.ok(mahikeng && vanderbijlpark && potchefstroom)
  assert.deepEqual(mahikeng.campuses, ['Mahikeng'])
  assert.deepEqual(vanderbijlpark.campuses, ['Vanderbijlpark'])
  assert.deepEqual(potchefstroom.campuses, ['Potchefstroom'])
  assert.equal(mahikeng.verificationStatus, 'verified')
  assert.equal(vanderbijlpark.verificationStatus, 'verified')
  assert.equal(potchefstroom.verificationStatus, 'review-required')
  assert.equal(mahikeng.requirements.find((item) => item.label === 'English (language of instruction)')?.min, 50)
  assert.equal(vanderbijlpark.requirements.find((item) => item.label === 'English (language of instruction)')?.min, 50)
  assert.equal(potchefstroom.requirements.find((item) => item.label === 'Afrikaans (language of instruction)')?.min, 50)

  const marks = profile([
    { subject: 'english-hl', mark: 50 },
    { subject: 'maths', mark: 60 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'sepedi-hl', mark: 60 },
    { subject: 'geography', mark: 60 },
    { subject: 'history', mark: 60 },
    { subject: 'life-orientation', mark: 100 },
  ])
  for (const course of [mahikeng, vanderbijlpark]) {
    assert.equal(course.verificationYear, '2027')
    assert.equal(course.verificationStatus, 'verified')
    assert.ok(course.requirements.every((requirement) =>
      evaluateSubjectRequirement(requirement, marks.subjects).met,
    ))
    assert.equal(
      evaluateSubjectCountRequirement(course.subjectCountRequirements[0], marks.subjects).met,
      true,
    )
  }
  assert.equal(getApsReadiness(UNIVERSITY_MAP.nwu, marks).status, 'ready')
  assert.equal(calculateNwuAps(marks.subjects).total >= mahikeng.minAps, true)

  const potchefstroomProfile = profile([
    { subject: 'english-fal', mark: 40 },
    { subject: 'afrikaans-hl', mark: 60 },
    { subject: 'maths', mark: 60 },
    { subject: 'physical-sciences', mark: 50 },
    { subject: 'sepedi-hl', mark: 60 },
    { subject: 'geography', mark: 60 },
    { subject: 'life-orientation', mark: 100 },
  ])
  assert.equal(potchefstroom.verificationStatus, 'review-required')
  assert.equal(potchefstroom.verificationYear, '2027')
  assert.ok(potchefstroom.requirements.every((requirement) =>
    evaluateSubjectRequirement(requirement, potchefstroomProfile.subjects).met,
  ))
  assert.match(potchefstroom.note, /pauses eligibility confirmation pending clarification/)
})

test('every source-backed NWU bachelor programme has the general four-at-50 admission gate', () => {
  for (const id of ['nwu-beng-mechanical', 'nwu-llb', 'nwu-bcom-acc', 'nwu-bcom-ca', 'nwu-bsc-cs-maths-mahikeng', 'nwu-bsc-cs-maths-vanderbijlpark', 'nwu-bsc-cs-maths-potchefstroom', 'nwu-bed', 'nwu-ba']) {
    const course = COURSES.find((item) => item.id === id)
    assert.ok(course, `missing course ${id}`)
    assert.deepEqual(course.subjectCountRequirements, [{
      minMark: 50,
      count: 4,
      label: 'NWU bachelor admission (four subjects at 50%)',
      exclude: ['life-orientation'],
    }])
  }
})

test('complete course catalogue has unique ids, valid thresholds and secure provenance for verified records', () => {
  assert.deepEqual(validateCourseCatalogue(COURSES, UNIVERSITIES), [])
})

test('course catalogue validator catches duplicate ids, invalid marks and insecure verified sources', () => {
  const base = COURSES.find((item) => item.id === 'nwu-beng-mechanical')
  assert.ok(base)
  const broken = [
    { ...base, id: 'duplicate-id', minAps: -1, verificationSource: 'http://example.com/rules' },
    { ...base, id: 'duplicate-id' },
  ]
  const issues = validateCourseCatalogue(broken, UNIVERSITIES)
  assert.ok(issues.some((issue) => /duplicated/.test(issue.message)))
  assert.ok(issues.some((issue) => /non-negative/.test(issue.message)))
  assert.ok(issues.some((issue) => /HTTPS official source/.test(issue.message)))

  const missingInstitutionEvidence = UNIVERSITIES.map((uni) =>
    uni.id === 'nwu'
      ? { ...uni, verificationYear: undefined, verificationSource: undefined }
      : uni,
  )
  const parentIssues = validateCourseCatalogue([base], missingInstitutionEvidence)
  assert.ok(parentIssues.some((issue) => /institution APS method to have a four-digit verification year/.test(issue.message)))
  assert.ok(parentIssues.some((issue) => /institution APS method to have an HTTPS official source/.test(issue.message)))
})

test('UJ remains unverified because its live calculator does not publish the points conversion', () => {
  const uj = UNIVERSITY_MAP.uj
  assert.equal(uj.method, 'pending')
  assert.equal(uj.max, 0)
  assert.equal(uj.verificationStatus, 'review-required')
  assert.equal(uj.verificationSource, 'https://ulink.uj.ac.za/apscalc/index.html')
  assert.equal(getApsReadiness(uj, profile()).status, 'unverified')
})

test('UCT and Wits stay review-required with their official APS guidance linked', () => {
  const uct = UNIVERSITY_MAP.uct
  const wits = UNIVERSITY_MAP.wits
  assert.equal(uct.verificationYear, '2027')
  assert.equal(uct.verificationStatus, 'review-required')
  assert.equal(uct.verificationSource, 'https://diploma.uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf')
  assert.equal(getApsReadiness(uct, profile(sevenSubjects)).status, 'review-required')
  assert.equal(wits.verificationStatus, 'review-required')
  assert.equal(wits.verificationSource, 'https://www.wits.ac.za/undergraduate/entry-requirements/')
  assert.equal(getApsReadiness(wits, profile(sevenSubjects)).status, 'review-required')
})

test('UWC 2027 official points table and seven-subject profile produce a bounded APS', () => {
  const uwc = UNIVERSITY_MAP.uwc
  assert.equal(uwc.verificationStatus, 'verified')
  assert.equal(uwc.verificationYear, '2027')
  assert.equal(uwc.verificationSource, 'https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf')

  const fullProfile = profile([
    { subject: 'english-hl', mark: 90 },
    { subject: 'sepedi-fal', mark: 90 },
    { subject: 'maths', mark: 90 },
    { subject: 'physical-sciences', mark: 90 },
    { subject: 'life-sciences', mark: 90 },
    { subject: 'geography', mark: 90 },
    { subject: 'life-orientation', mark: 90 },
  ])
  assert.equal(getApsReadiness(uwc, fullProfile).status, 'ready')
  const result = computeAps(uwc, fullProfile)
  assert.equal(result.readiness, 'ready')
  assert.equal(result.total, 65)
  assert.equal(result.max, 65)

  const mathsLiteracyProfile = profile([
    { subject: 'english-hl', mark: 90 },
    { subject: 'sepedi-fal', mark: 90 },
    { subject: 'maths-lit', mark: 90 },
    { subject: 'physical-sciences', mark: 90 },
    { subject: 'life-sciences', mark: 90 },
    { subject: 'geography', mark: 90 },
    { subject: 'life-orientation', mark: 90 },
  ])
  const mathsLiteracyResult = computeAps(uwc, mathsLiteracyProfile)
  const mathsLitPoints = mathsLiteracyResult.counted.find((item) => item.subject === 'maths-lit')?.points
  assert.equal(mathsLitPoints, 8, 'Mathematical Literacy uses the other-subject column, not the Mathematics column')
  assert.equal(mathsLiteracyResult.total, 58)
})

test('Stellenbosch requires an English or Afrikaans LoLT mark and holds the 2027 average under review', () => {
  const maties = UNIVERSITY_MAP.maties
  assert.equal(maties.verificationStatus, 'review-required')
  assert.equal(maties.verificationYear, undefined)
  assert.equal(maties.max, 0)
  assert.equal(getApsReadiness(maties, profile([
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'setswana-fal', mark: 75 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
  ])).status, 'incomplete')
})

test('profile storage restores valid saved data without trusting its TypeScript shape', () => {
  const saved = {
    name: 'Learner',
    grade: '12',
    admissionYear: '2027',
    province: 'Gauteng',
    interests: ['Engineering & Technology', 42],
    subjects: [{ subject: 'maths', mark: 76 }],
  }
  const restored = restoreLearnerProfile(() => JSON.stringify(saved), profile(), '2027')
  assert.equal(restored.name, 'Learner')
  assert.deepEqual(restored.interests, ['Engineering & Technology'])
  assert.equal(restored.subjects[0].mark, 76)
  assert.equal(validateProfile(restored).valid, true)
})

test('malformed saved JSON becomes a visible invalid correction row', () => {
  const restored = restoreLearnerProfile(() => '{broken json', profile(), '2027')
  assert.equal(restored.subjects.length, 1)
  assert.equal(restored.subjects[0].subject, '')
  assert.equal(Number.isNaN(restored.subjects[0].mark), true)
  assert.equal(validateProfile(restored).valid, false)
})

test('out-of-range marks in saved JSON are preserved for correction and rejected by validation', () => {
  const saved = JSON.stringify({
    name: '',
    grade: '12',
    admissionYear: '2027',
    province: '',
    interests: [],
    subjects: [{ subject: 'maths', mark: 101 }],
  })
  const restored = restoreLearnerProfile(() => saved, profile(), '2027')
  assert.equal(restored.subjects[0].mark, 101)
  assert.equal(validateProfile(restored).valid, false)
})

test('unavailable local storage falls back to the in-memory empty profile', () => {
  const fallback = profile()
  const restored = restoreLearnerProfile(() => { throw new Error('storage blocked') }, fallback, '2027')
  assert.equal(restored, fallback)
})

test('profile save reports unavailable storage without breaking the learner session', () => {
  const sample = profile()
  let saved = ''
  assert.equal(saveLearnerProfile((value) => { saved = value }, sample), true)
  assert.deepEqual(JSON.parse(saved), sample)
  assert.equal(saveLearnerProfile(() => { throw new Error('quota exceeded') }, sample), false)
})

test('Stellenbosch LoLT slot accepts English or Afrikaans, not an unrelated Home Language', () => {
  const maties = UNIVERSITY_MAP.maties
  const noLoLT = profile([
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'setswana-fal', mark: 75 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
  ])
  const noLoLTState = getApsReadiness(maties, noLoLT)
  assert.equal(noLoLTState.status, 'incomplete')
  assert.match(noLoLTState.messages.join(' '), /English or Afrikaans/)

  const withLoLT = profile([
    { subject: 'english-fal', mark: 75 },
    { subject: 'sepedi-hl', mark: 80 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 65 },
    { subject: 'life-sciences', mark: 60 },
    { subject: 'geography', mark: 55 },
  ])
  assert.equal(getApsReadiness(maties, withLoLT).status, 'review-required')
})


test('shared APS vectors produce the same subject-point outcomes for native clients', () => {
  const fixture = JSON.parse(readFileSync(
    new URL('../contracts/aps/aps-test-vectors.json', import.meta.url),
    'utf8',
  ))
  assert.equal(fixture.schemaVersion, '1.0.0')
  assert.equal(fixture.vectors.length, 3)

  for (const vector of fixture.vectors) {
    const result = vector.institutionId === 'nwu'
      ? calculateNwuAps(vector.inputs)
      : vector.institutionId === 'up'
        ? calculateUpAps(vector.inputs)
        : vector.institutionId === 'uwc'
          ? computeAps(UNIVERSITY_MAP.uwc, profile(vector.inputs))
          : null

    assert.ok(result, `unsupported shared APS vector: ${vector.id}`)
    assert.equal(result.total, vector.expected.total, vector.id)
    assert.equal(result.max ?? vector.expected.maximum, vector.expected.maximum, vector.id)
    assert.deepEqual(
      Object.fromEntries(result.counted.map((row) => [row.subject, row.points])),
      vector.expected.countedPoints,
      vector.id,
    )
    assert.deepEqual(
      result.excluded.map((row) => row.subject).sort(),
      [...vector.expected.excludedSubjectKeys].sort(),
      vector.id,
    )
  }
})


test('recognizes the additional DBE FET subjects required for national subject coverage', () => {
  const additionalKeys = [
    'agricultural-management-practices',
    'agricultural-technology',
    'dance-studies',
    'design',
    'equine-studies',
    'hospitality-studies',
  ]
  for (const subject of additionalKeys) {
    assert.ok(SUBJECTS.some((item) => item.key === subject), `missing DBE subject key: ${subject}`)
    const result = validateProfile(profile([{ subject, mark: 50 }]))
    assert.equal(result.valid, true, `subject should be accepted by profile validation: ${subject}`)
  }
})


test('UP 2027 engineering and MBChB thresholds match the official programme table', () => {
  const mbchb = COURSES.find((item) => item.id === 'up-mbchb')
  const beng = COURSES.find((item) => item.id === 'up-beng')
  assert.ok(mbchb && beng)

  assert.equal(mbchb.minAps, 35)
  assert.equal(mbchb.requirements.find((item) => item.label === 'English')?.min, 60)
  assert.equal(mbchb.requirements.find((item) => item.label === 'Mathematics')?.min, 70)
  assert.deepEqual(mbchb.requirements.find((item) => item.label === 'Physical Sciences')?.anyOf, ['physical-sciences'])
  assert.equal(mbchb.requirements.find((item) => item.label === 'Physical Sciences')?.min, 60)

  assert.equal(beng.minAps, 35)
  assert.equal(beng.requirements.find((item) => item.label === 'English')?.min, 60)
  assert.equal(beng.requirements.find((item) => item.label === 'Mathematics')?.min, 70)
  assert.equal(beng.requirements.find((item) => item.label === 'Physical Sciences')?.min, 70)

  for (const course of [mbchb, beng]) {
    assert.equal(course.verificationStatus, 'verified')
    assert.equal(course.verificationYear, '2027')
    assert.match(course.verificationSource, /^https:\/\//)
  }
})

test('UP 2027 catalogue separates the foundation engineering route and degree variants', () => {
  const foundation = COURSES.find((item) => item.id === 'up-beng-foundation')
  const bcom = COURSES.find((item) => item.id === 'up-bcom')
  const bcomExtended = COURSES.find((item) => item.id === 'up-bcom-extended')
  const accountingSciences = COURSES.find((item) => item.id === 'up-bcom-accounting-sciences')
  const baLaw = COURSES.find((item) => item.id === 'up-balaw')
  const bed = COURSES.find((item) => item.id === 'up-bed')
  assert.ok(foundation && bcom && bcomExtended && accountingSciences && baLaw && bed)

  assert.equal(foundation.minAps, 33)
  assert.deepEqual(foundation.requirements.map((item) => item.min), [65, 65, 65])
  assert.equal(foundation.pathway, true)

  assert.equal(bcom.minAps, 30)
  assert.deepEqual(bcom.requirements.map((item) => item.min), [60, 50])
  assert.equal(bcomExtended.minAps, 26)
  assert.deepEqual(bcomExtended.requirements.map((item) => item.min), [50, 40])
  assert.equal(bcomExtended.pathway, true)

  assert.equal(accountingSciences.minAps, 34)
  assert.deepEqual(accountingSciences.requirements.map((item) => item.min), [60, 70])
  assert.equal(baLaw.minAps, 34)
  assert.equal(baLaw.verificationSource, 'https://drupalwebprod-files.up.ac.za/Public/2026-02/UP_Law%202027_infographic_How%20to%20choose_web.pdf?VersionId=_2hLza01KEwN_L9uT7e4eOyphwM0lLkp')
  assert.equal(bed.minAps, 28)
  assert.equal(bed.requirements.length, 1)
})

test('UP 2027 subject-specific health requirements do not substitute Life Sciences for Physical Sciences', () => {
  const nursing = COURSES.find((item) => item.id === 'up-bnurs')
  const physiotherapy = COURSES.find((item) => item.id === 'up-bphysio')
  assert.ok(nursing && physiotherapy)

  const nursingLifeScience = nursing.requirements.find((item) => item.label.includes('Life Sciences'))
  assert.deepEqual(nursingLifeScience?.anyOf, ['life-sciences'])
  assert.equal(nursingLifeScience?.min, 50)

  const physiotherapyScience = physiotherapy.requirements.find((item) => item.label === 'Physical Sciences')
  assert.deepEqual(physiotherapyScience?.anyOf, ['physical-sciences'])
  assert.equal(physiotherapyScience?.min, 50)

  const lifeSciencesOnly = [{ subject: 'life-sciences', mark: 80 }]
  assert.equal(evaluateSubjectRequirement(physiotherapyScience, lifeSciencesOnly).met, false)
  assert.equal(evaluateSubjectRequirement(nursingLifeScience, lifeSciencesOnly).met, true)
})

test('UP course records verified against the 2027 admissions table carry dated official evidence', () => {
  const selected = COURSES.filter((item) => item.uni === 'up' && item.verificationStatus === 'verified')
  assert.ok(selected.length >= 15)
  for (const course of selected) {
    assert.equal(course.verificationYear, '2027', course.id)
    assert.match(course.verificationSource, /^https:\/\//, course.id)
  }
  assert.deepEqual(validateCourseCatalogue(COURSES, UNIVERSITIES), [])
})


test('UP 2027 BEng requires all three published subject minimums before a confirmed match', () => {
  const beng = COURSES.find((item) => item.id === 'up-beng')
  assert.ok(beng)
  const strong = profile([
    { subject: 'english-hl', mark: 80 },
    { subject: 'maths', mark: 80 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'life-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'accounting', mark: 80 },
    { subject: 'life-orientation', mark: 100 },
  ])
  assert.equal(evaluateCourse(beng, UNIVERSITY_MAP.up, strong).status, 'qualify')

  const lowPhysicalSciences = profile([
    { subject: 'english-hl', mark: 90 },
    { subject: 'maths', mark: 90 },
    { subject: 'physical-sciences', mark: 69 },
    { subject: 'life-sciences', mark: 100 },
    { subject: 'geography', mark: 90 },
    { subject: 'accounting', mark: 90 },
    { subject: 'life-orientation', mark: 100 },
  ])
  const nearMiss = evaluateCourse(beng, UNIVERSITY_MAP.up, lowPhysicalSciences)
  assert.equal(nearMiss.status, 'close')
  assert.notEqual(nearMiss.status, 'qualify')
  assert.match(nearMiss.gaps.join(' '), /Physical Sciences 69% vs 70% needed/)

  const largerGap = profile(lowPhysicalSciences.subjects.map((row) =>
    row.subject === 'physical-sciences' ? { ...row, mark: 59 } : row,
  ))
  const notClose = evaluateCourse(beng, UNIVERSITY_MAP.up, largerGap)
  assert.equal(notClose.status, 'miss')
  assert.match(notClose.gaps.join(' '), /Physical Sciences 59% vs 70% needed/)
})


test('UWC 2027 programme catalogue is source-backed and no longer invents MBChB', () => {
  const uwcCourses = COURSES.filter((item) => item.uni === 'uwc')
  assert.equal(uwcCourses.length, 32)
  assert.equal(uwcCourses.some((item) => item.id === 'uwc-mbchb'), false)
  assert.ok(uwcCourses.some((item) => item.id === 'uwc-bds'))
  assert.ok(uwcCourses.some((item) => item.id === 'uwc-bpharm'))
  for (const course of uwcCourses) {
    assert.equal(course.verificationYear, '2027', course.id)
    assert.equal(course.verificationSource, UNIVERSITY_MAP.uwc.verificationSource, course.id)
    assert.equal(
      course.verificationStatus,
      course.id === 'uwc-bed-foundation-phase' ? 'review-required' : 'verified',
      course.id,
    )
  }
  assert.deepEqual(validateCourseCatalogue(COURSES, UNIVERSITIES), [])
})

test('UWC 2027 Social Work accepts English FAL 60%, another language 50%, and Maths Literacy 50%', () => {
  const course = COURSES.find((item) => item.id === 'uwc-social-work')
  assert.ok(course)
  const eligible = profile([
    { subject: 'english-fal', mark: 60 },
    { subject: 'sepedi-hl', mark: 50 },
    { subject: 'maths-lit', mark: 50 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'life-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'life-orientation', mark: 90 },
  ])
  const match = evaluateCourse(course, UNIVERSITY_MAP.uwc, eligible)
  assert.equal(match.status, 'qualify')
  const belowMathsLiteracyMinimum = profile(eligible.subjects.map((row) =>
    row.subject === 'maths-lit' ? { ...row, mark: 49 } : row,
  ))
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, belowMathsLiteracyMinimum).status, 'close')

  const farBelowMathsLiteracyMinimum = profile(eligible.subjects.map((row) =>
    row.subject === 'maths-lit' ? { ...row, mark: 30 } : row,
  ))
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, farBelowMathsLiteracyMinimum).status, 'miss')
})

test('UWC 2027 BCom Accounting applies the Mathematics 60% exception to the Accounting 60% rule', () => {
  const course = COURSES.find((item) => item.id === 'uwc-bcom-accounting-three-year')
  assert.ok(course)
  const base = [
    { subject: 'english-hl', mark: 80 },
    { subject: 'sepedi-hl', mark: 70 },
    { subject: 'maths', mark: 50 },
    { subject: 'accounting', mark: 60 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'life-orientation', mark: 90 },
  ]
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, profile(base)).status, 'qualify')

  const mathsException = base.map((row) =>
    row.subject === 'maths' ? { ...row, mark: 60 } :
      row.subject === 'accounting' ? { ...row, mark: 40 } : row,
  )
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, profile(mathsException)).status, 'qualify')

  const neitherThreshold = base.map((row) =>
    row.subject === 'accounting' ? { ...row, mark: 59 } : row,
  )
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, profile(neitherThreshold)).status, 'close')
})

test('UWC 2027 Physiotherapy requires both Life Sciences and Physical Sciences', () => {
  const course = COURSES.find((item) => item.id === 'uwc-bsc-physiotherapy')
  assert.ok(course)
  const marks = profile([
    { subject: 'english-hl', mark: 80 },
    { subject: 'sepedi-hl', mark: 70 },
    { subject: 'maths', mark: 70 },
    { subject: 'life-sciences', mark: 70 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'geography', mark: 80 },
    { subject: 'life-orientation', mark: 90 },
  ])
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, marks).status, 'qualify')

  const missingPhysical = profile(marks.subjects.map((row) =>
    row.subject === 'physical-sciences' ? { ...row, mark: 49 } : row,
  ))
  const result = evaluateCourse(course, UNIVERSITY_MAP.uwc, missingPhysical)
  assert.equal(result.status, 'close')
  assert.match(result.gaps.join(' '), /Physical Sciences 49% vs 50% needed/)
})


test('UWC 2027 four-year BCom Accounting honours the conditional Mathematics exception', () => {
  const course = COURSES.find((item) => item.id === 'uwc-bcom-accounting-four-year')
  assert.ok(course)
  const profileWithAccounting = profile([
    { subject: 'english-hl', mark: 40 },
    { subject: 'sepedi-hl', mark: 40 },
    { subject: 'maths', mark: 40 },
    { subject: 'accounting', mark: 50 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'life-orientation', mark: 80 },
  ])
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, profileWithAccounting).status, 'qualify')

  const mathsException = profile(profileWithAccounting.subjects.map((row) =>
    row.subject === 'maths' ? { ...row, mark: 50 } :
      row.subject === 'accounting' ? { ...row, mark: 30 } : row,
  ))
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, mathsException).status, 'qualify')
})

test('UWC 2027 Arts and Humanities and BLIS retain the additional NSC-subject requirement', () => {
  const arts = COURSES.find((item) => item.id === 'uwc-ba-bth')
  const blis = COURSES.find((item) => item.id === 'uwc-blis')
  assert.ok(arts && blis)
  const profileWithMarks = profile([
    { subject: 'english-hl', mark: 70 },
    { subject: 'sepedi-hl', mark: 60 },
    { subject: 'maths', mark: 50 },
    { subject: 'history', mark: 50 },
    { subject: 'physical-sciences', mark: 80 },
    { subject: 'geography', mark: 80 },
    { subject: 'life-orientation', mark: 80 },
  ])
  assert.equal(evaluateCourse(arts, UNIVERSITY_MAP.uwc, profileWithMarks).status, 'qualify')
  assert.equal(evaluateCourse(blis, UNIVERSITY_MAP.uwc, profileWithMarks).status, 'qualify')
})

test('UWC Foundation Phase BEd remains review-required where the source subject notation is ambiguous', () => {
  const course = COURSES.find((item) => item.id === 'uwc-bed-foundation-phase')
  assert.ok(course)
  assert.equal(course.verificationStatus, 'review-required')
  assert.equal(course.verificationYear, '2027')
  const completeUwcProfile = profile([
    { subject: 'english-hl', mark: 80 },
    { subject: 'sepedi-fal', mark: 70 },
    { subject: 'maths', mark: 70 },
    { subject: 'physical-sciences', mark: 70 },
    { subject: 'life-sciences', mark: 70 },
    { subject: 'geography', mark: 70 },
    { subject: 'life-orientation', mark: 80 },
  ])
  assert.equal(getApsReadiness(UNIVERSITY_MAP.uwc, completeUwcProfile).status, 'ready')
  assert.equal(evaluateCourse(course, UNIVERSITY_MAP.uwc, completeUwcProfile).status, 'review-required')
})
