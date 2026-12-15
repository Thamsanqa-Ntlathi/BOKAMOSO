import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'

const tsApi = ts.default ?? ts

function compileModule(path, replacements = []) {
  const source = readFileSync(resolve(process.cwd(), path), 'utf8')
  let javascript = tsApi.transpileModule(source, {
    compilerOptions: {
      module: tsApi.ModuleKind.ESNext,
      target: tsApi.ScriptTarget.ES2022,
      jsx: tsApi.JsxEmit.ReactJSX,
    },
    fileName: path,
  }).outputText

  for (const [specifier, replacement] of replacements) {
    javascript = javascript
      .replaceAll(`from '${specifier}'`, `from '${replacement}'`)
      .replaceAll(`from "${specifier}"`, `from "${replacement}"`)
  }

  return `data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`
}

const subjectsModule = compileModule('src/data/subjects.ts')
const coursesModule = compileModule('src/data/courses.ts', [
  ['./subjects', subjectsModule],
])
const apsModule = compileModule('src/lib/aps.ts', [
  ['@/data/subjects', subjectsModule],
])
const matchingModule = compileModule('src/lib/matching.ts', [
  ['@/data/courses', coursesModule],
  ['@/data/subjects', subjectsModule],
  ['./aps', apsModule],
])

const [subjects, aps, matching] = await Promise.all([
  import(subjectsModule),
  import(apsModule),
  import(matchingModule),
])

const { band7, band8, computeAps, matricPassType } = aps
const { evaluateCourse } = matching

let assertions = 0
function check(condition, message) {
  assert.ok(condition, message)
  assertions += 1
}

function same(actual, expected, message) {
  assert.equal(actual, expected, message)
  assertions += 1
}

function profile(markEntries, grade = '12') {
  return {
    name: 'Test learner',
    grade,
    province: 'Limpopo',
    interests: [],
    subjects: Object.entries(markEntries).map(([subject, mark]) => ({ subject, mark })),
  }
}

function university(id, method, max, extra = {}) {
  return {
    id,
    name: id.toUpperCase(),
    short: id.toUpperCase(),
    city: '',
    province: '',
    method,
    methodNote: 'Test fixture',
    scaleLabel: `out of ${max}`,
    max,
    website: 'https://example.org',
    vibe: 'Test fixture',
    ...extra,
  }
}

function course(uni, overrides = {}) {
  return {
    id: 'test-course',
    uni: uni.id,
    name: 'Test programme',
    faculty: 'Test faculty',
    minAps: 1,
    requirements: [],
    careers: [],
    ...overrides,
  }
}

same(band7(0), 1, 'The NSC 1–7 band maps 0–29% to one point')
same(band7(80), 7, 'The NSC 1–7 band maps 80–100% to seven points')
same(band8(90), 8, 'The extended band maps 90–100% to eight points')

const ufs = university('ufs', 'ufs', 49, { scoreLabel: 'AP' })
const ufsMarks = {
  'english-hl': 90,
  maths: 80,
  'physical-sciences': 70,
  'life-sciences': 60,
  geography: 50,
  accounting: 25,
  'life-orientation': 59,
}
const ufsResult = computeAps(ufs, profile(ufsMarks))
same(ufsResult.total, 30, 'UFS gives zero for an academic mark below 30% and no LO point below 60%')
same(ufsResult.complete, true, 'UFS score is complete with six academic subjects and LO')
same(ufsResult.counted.find((item) => item.subject === 'accounting')?.points, 0, 'UFS sub-30 academic mark contributes zero')
same(ufsResult.counted.find((item) => item.subject === 'life-orientation')?.points, 0, 'UFS LO at 59% contributes zero')
const ufsLo60 = computeAps(ufs, profile({ ...ufsMarks, 'life-orientation': 60 }))
same(ufsLo60.total, 31, 'UFS adds one AP point for LO at 60%')
const ufsNoLo = computeAps(ufs, profile(Object.fromEntries(Object.entries(ufsMarks).filter(([key]) => key !== 'life-orientation'))))
same(ufsNoLo.complete, false, 'UFS score remains incomplete without the LO result')

const unisa = university('unisa', 'unisa', 42)
const unisaResult = computeAps(unisa, profile({
  'english-hl': 95,
  maths: 85,
  'physical-sciences': 75,
  'life-sciences': 65,
  geography: 55,
  accounting: 25,
  'life-orientation': 99,
}))
same(unisaResult.total, 30, 'UNISA uses six NSC 1–7 subject bands')
same(unisaResult.counted.length, 6, 'UNISA counts exactly six academic subjects')
check(!unisaResult.counted.some((item) => item.subject === 'life-orientation'), 'UNISA excludes Life Orientation even when its mark is high')
same(unisaResult.complete, true, 'UNISA score is complete with six eligible subjects')

const ul = university('ul', 'ul', 42, {
  generalRequirements: [{ anyOf: ['life-orientation'], min: 40, label: 'Life Orientation' }],
  minimumSubjectsAtLevel: { count: 4, min: 50, label: 'Four subjects at 50%' },
})
const ulMarks = {
  'english-hl': 80,
  maths: 75,
  'physical-sciences': 70,
  'life-sciences': 65,
  geography: 60,
  accounting: 55,
  'life-orientation': 45,
}
const ulResult = computeAps(ul, profile(ulMarks), [
  subjects.ENGLISH,
  ['maths'],
  ['physical-sciences'],
])
same(ulResult.complete, true, 'UL programme APS is complete when the required faculty subjects are in the six')
check(ulResult.counted.some((item) => item.subject === 'maths'), 'UL keeps required Mathematics in the six-subject basket')
check(ulResult.counted.some((item) => item.subject === 'physical-sciences'), 'UL keeps required Physical Sciences in the six-subject basket')
const ulCourse = course(ul, {
  id: 'ul-test-programme',
  minAps: 24,
  apsSubjectGroups: [subjects.ENGLISH, ['maths'], ['physical-sciences']],
  requirements: [
    { anyOf: subjects.ENGLISH, min: 50, label: 'English' },
    { anyOf: ['maths'], min: 60, label: 'Mathematics' },
  ],
})
same(evaluateCourse(ulCourse, ul, profile(ulMarks)).status, 'qualify', 'UL match passes when APS and general/programme gates are met')
same(evaluateCourse(ulCourse, ul, profile({ ...ulMarks, 'life-orientation': 35 })).status, 'close', 'UL match cannot be labelled as meeting minimums when its general Life Orientation gate is missed by five points')
const ulWithoutMaths = computeAps(ul, profile(Object.fromEntries(Object.entries(ulMarks).filter(([key]) => key !== 'maths'))), [
  subjects.ENGLISH,
  ['maths'],
  ['physical-sciences'],
])
same(ulWithoutMaths.complete, false, 'UL programme APS is incomplete when a required subject is absent')

const rhodes = university('ru', 'rhodes', 60)
const rhodesResult = computeAps(rhodes, profile({
  'english-hl': 78,
  'afrikaans-fal': 73,
  maths: 69,
  'life-sciences': 70,
  'dramatic-arts': 89,
  accounting: 73,
  'life-orientation': 90,
}), [subjects.ENGLISH])
same(rhodesResult.total, 45.2, 'Rhodes converts percentages to one-decimal points by dividing by ten')
same(rhodesResult.complete, true, 'Rhodes APS includes English and six eligible subjects')
check(!rhodesResult.counted.some((item) => item.subject === 'life-orientation'), 'Rhodes excludes Life Orientation')

const wsu = university('wsu', 'wsu', 48)
const wsuMarks = {
  'sepedi-hl': 80,
  'english-fal': 75,
  maths: 70,
  'physical-sciences': 65,
  'life-sciences': 60,
  geography: 55,
  'life-orientation': 90,
}
const wsuResult = computeAps(wsu, profile(wsuMarks), [['maths'], ['physical-sciences']])
same(wsuResult.total, 33, 'WSU standard APS uses the two language categories and four other subjects')
same(wsuResult.complete, true, 'WSU standard APS is complete with both languages and four other subjects')
check(!wsuResult.counted.some((item) => item.subject === 'life-orientation'), 'WSU excludes LO from the standard six-subject APS')
const wsuFoundation = computeAps(wsu, profile(wsuMarks), [['maths'], ['physical-sciences']], true)
same(wsuFoundation.total, 41, 'WSU Foundation Phase exception adds Life Orientation as a seventh subject')
same(wsuFoundation.max, 56, 'WSU Foundation Phase exception uses a 56-point maximum')
same(wsuFoundation.complete, true, 'WSU Foundation Phase exception requires and accepts the LO mark')

const incompleteUfs = evaluateCourse(
  course(ufs, { id: 'ufs-incomplete-test', minAps: 1 }),
  ufs,
  profile({
    'english-hl': 90,
    maths: 80,
    'physical-sciences': 70,
    'life-sciences': 60,
    geography: 50,
    'life-orientation': 60,
  }),
)
same(incompleteUfs.status, 'miss', 'An incomplete institutional score cannot be labelled as meeting minimums')

const bachelorPass = matricPassType(profile({
  'sepedi-hl': 40,
  'english-fal': 30,
  maths: 50,
  accounting: 50,
  'physical-sciences': 50,
  geography: 50,
  'life-orientation': 20,
}))
same(bachelorPass.type, "Bachelor's Degree access", 'NSC Bachelor endorsement is checked against the published six-of-seven pattern')

const diplomaPass = matricPassType(profile({
  'sepedi-hl': 40,
  'english-fal': 30,
  maths: 40,
  accounting: 40,
  'physical-sciences': 40,
  geography: 30,
  'life-orientation': 20,
}))
same(diplomaPass.type, 'Diploma access', 'NSC Diploma endorsement recognises the three-subject 40% pattern')

console.log(`Admissions logic checks passed: ${assertions} assertions across UFS, UNISA, UL, Rhodes, WSU and NSC pass-level matching.`)
