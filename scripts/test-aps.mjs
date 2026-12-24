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
  const apsSource = readFileSync(new URL('../src/lib/aps.ts', import.meta.url), 'utf8')
  writeFileSync(join(scratch, 'data/subjects.mjs'), 'export const subjectLabel = (key) => key')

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
  writeFileSync(join(scratch, 'data/subjects.mjs'), 'export const subjectLabel = (key) => key')
  writeFileSync(join(scratch, 'lib/aps-stub.mjs'), 'export const computeAps = () => { throw new Error("Unexpected computeAps call in explicit-result test") }')
  const matchingSource = readFileSync(new URL('../src/lib/matching.ts', import.meta.url), 'utf8')
  const matchingModule = transpile(matchingSource)
    .replace("from '@/data/courses'", "from '../data/courses.mjs'")
    .replace("from '@/data/subjects'", "from '../data/subjects.mjs'")
    .replace("from './aps'", "from './aps-stub.mjs'")
  if (matchingModule.includes("@/")) {
    throw new Error('Matching test loader found an unresolved path alias.')
  }
  writeFileSync(join(scratch, 'lib/matching.mjs'), matchingModule)

  const { band7, band8, computeAps } = await import(
    pathToFileURL(join(scratch, 'lib/aps.mjs')).href
  )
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

  const ujIncomplete = computeAps(uj, {
    ...ujProfile,
    subjects: ujProfile.subjects.filter((mark) =>
      !['life-orientation', 'ap-mathematics'].includes(mark.subject),
    ).slice(0, 5),
  })
  assert.equal(ujIncomplete.complete, false, 'UJ must not report a complete APS with only five eligible subjects')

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

  console.log('APS regression checks passed: UJ 2027, NWU policy and language rules, UKZN provisional estimate, matching statuses, incomplete input and point-band boundaries.')
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
