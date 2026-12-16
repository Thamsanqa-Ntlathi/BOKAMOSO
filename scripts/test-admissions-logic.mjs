import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, extname, resolve } from 'node:path'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const root = process.cwd()
const moduleCache = new Map()

function resolveTypeScriptModule(request, parentDirectory) {
  const base = request.startsWith('@/') ? resolve(root, 'src', request.slice(2)) : resolve(parentDirectory, request)
  const candidates = extname(base) ? [base] : [`${base}.ts`, `${base}.tsx`, resolve(base, 'index.ts')]
  for (const candidate of candidates) {
    try {
      require('node:fs').accessSync(candidate)
      return candidate
    } catch {
      // Try the next TypeScript module candidate.
    }
  }
  throw new Error(`Unable to resolve TypeScript import "${request}" from ${parentDirectory}`)
}

function loadTypeScriptModule(filePath) {
  const absolutePath = resolve(filePath)
  if (moduleCache.has(absolutePath)) return moduleCache.get(absolutePath).exports

  const source = require('node:fs').readFileSync(absolutePath, 'utf8')
  const compiled = ts.transpileModule(source, {
    fileName: absolutePath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  })
  const diagnostics = (compiled.diagnostics ?? []).filter((item) => item.category === ts.DiagnosticCategory.Error)
  assert.equal(diagnostics.length, 0, `TypeScript transpile errors in ${absolutePath}`)

  const module = { exports: {} }
  moduleCache.set(absolutePath, module)
  const localRequire = (request) => {
    if (request.startsWith('.') || request.startsWith('@/')) {
      return loadTypeScriptModule(resolveTypeScriptModule(request, dirname(absolutePath)))
    }
    return require(request)
  }
  const factory = new Function('exports', 'require', 'module', '__filename', '__dirname', compiled.outputText)
  factory(module.exports, localRequire, module, absolutePath, dirname(absolutePath))
  return module.exports
}

const { computeAps, band7, band8, matricPassType } = loadTypeScriptModule(resolve(root, 'src/lib/aps.ts'))
const { evaluateCourse } = loadTypeScriptModule(resolve(root, 'src/lib/matching.ts'))
const { coursesFor } = loadTypeScriptModule(resolve(root, 'src/data/courses.ts'))

function profile(values) {
  return {
    name: 'Test Learner',
    grade: '12',
    province: 'Limpopo',
    interests: [],
    subjects: Object.entries(values).map(([subject, mark]) => ({ subject, mark })),
  }
}

function university(id, method, max, short = id.toUpperCase()) {
  return { id, method, max, short, scaleLabel: `out of ${max}` }
}

function course(overrides = {}) {
  return {
    id: 'test-course',
    uni: 'ul',
    name: 'Test course',
    faculty: 'Test faculty',
    minAps: 0,
    requirements: [],
    careers: [],
    ...overrides,
  }
}

assert.deepEqual([29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80].map(band7), [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7])
assert.equal(band8(89), 7)
assert.equal(band8(90), 8)

// Rhodes: percentages are divided by ten; English and programme-required subjects stay in the six.
{
  const uni = university('ru', 'rhodes', 60, 'Rhodes')
  const learner = profile({
    'english-fal': 70,
    'afrikaans-hl': 65,
    maths: 60,
    'physical-sciences': 40,
    'life-sciences': 80,
    history: 55,
    geography: 45,
    accounting: 95,
    'life-orientation': 55,
    'business-studies': 39,
  })
  const result = computeAps(uni, learner, ['maths', 'physical-sciences'])
  assert.equal(result.max, 60)
  assert.equal(result.counted.length, 6)
  assert.equal(result.total, 41)
  assert(result.counted.some((item) => item.subject === 'maths'))
  assert(result.counted.some((item) => item.subject === 'physical-sciences'))
  assert(!result.counted.some((item) => item.subject === 'life-orientation' || item.subject === 'business-studies'))
}

// Rhodes requires 50% in Life Orientation for acceptance even though it is worth zero APS points.
{
  const uni = university('ru', 'rhodes', 60, 'Rhodes')
  const learner = profile({
    'english-fal': 70, 'afrikaans-hl': 65, maths: 60,
    'physical-sciences': 60, 'life-sciences': 70, history: 55,
    accounting: 55, 'life-orientation': 49,
  })
  const match = evaluateCourse(course({
    minAps: 0,
    requirements: [{ anyOf: ['life-orientation'], min: 50, label: 'Life Orientation (50%)' }],
  }), uni, learner)
  assert.equal(match.aps.counted.some((item) => item.subject === 'life-orientation'), false)
  assert.equal(match.status, 'close')
  assert(match.gaps.some((gap) => gap.includes('Life Orientation')))
}

// UCT's 2027 NSC APS explicitly includes English and any programme-required subjects in the six.
{
  const uni = university('uct', 'uct', 600, 'UCT')
  const learner = profile({
    'english-fal': 80, maths: 45, 'physical-sciences': 45,
    history: 99, geography: 98, accounting: 97, economics: 96,
    'business-studies': 95, 'life-orientation': 100,
  })
  const result = computeAps(uni, learner, ['maths', 'physical-sciences'])
  assert.equal(result.counted.length, 6)
  assert(result.counted.some((item) => item.subject === 'maths'))
  assert(result.counted.some((item) => item.subject === 'physical-sciences'))
  assert(result.counted.some((item) => item.subject === 'english-fal'))
  assert(!result.counted.some((item) => item.subject === 'life-orientation'))
  assert.equal(result.total, 464)
}

// Stellenbosch uses English or Afrikaans as the language-of-learning result, not any other language.
{
  const uni = university('maties', 'maties', 100, 'SU')
  const learner = profile({
    'english-fal': 30, 'afrikaans-fal': 60, 'sepedi-hl': 99,
    maths: 70, history: 75, geography: 68, 'business-studies': 65,
    'life-sciences': 64, 'life-orientation': 100,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.counted.length, 6)
  assert(result.counted.some((item) => item.subject === 'afrikaans-fal'))
  assert(!result.counted.some((item) => item.subject === 'english-fal'))
  assert.equal(result.total, 72.8)
}

// CUT: best six academic subjects on its current 8-point scale plus one LO point.
{
  const uni = university('cut', 'cut', 49, 'CUT')
  const learner = profile({
    'english-fal': 50,
    maths: 70,
    'physical-sciences': 60,
    geography: 80,
    history: 40,
    accounting: 30,
    economics: 90,
    'life-orientation': 0,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.max, 49)
  assert.equal(result.counted.length, 7)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation')?.points, 1)
  assert(!result.counted.some((item) => item.subject === 'accounting'))
  assert.equal(result.total, 34)
}

// CUT course results stay incomplete until all six academic marks and Life Orientation are entered.
{
  const uni = university('cut', 'cut', 49, 'CUT')
  const learner = profile({
    'english-fal': 70, maths: 70, 'physical-sciences': 60,
    geography: 60, history: 50, accounting: 50,
  })
  const match = evaluateCourse(course({ minAps: 0 }), uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('APS estimate incomplete')))
}

// UMP Foundation Phase BEd: four prescribed subjects plus three best electives; LO is halved.
{
  const uni = university('ump', 'ump', 45.5, 'UMP')
  const learner = profile({
    'english-fal': 60,
    'sepedi-hl': 50,
    maths: 45,
    'life-orientation': 50,
    accounting: 50,
    geography: 60,
    history: 70,
    'physical-sciences': 90,
  })
  const result = computeAps(uni, learner, [
    'english-fal', 'sepedi-hl', 'maths',
    'accounting', 'geography', 'history', 'life-orientation',
  ])
  assert.equal(result.max, 45.5)
  assert.equal(result.counted.length, 7)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation')?.points, 2)
  assert.equal(result.total, 29)
}

// UMP top-level APS always includes English, a second language, Mathematics/Maths Literacy and half-weight LO.
{
  const uni = university('ump', 'ump', 45.5, 'UMP')
  const learner = profile({
    'english-fal': 60,
    'sepedi-hl': 50,
    maths: 45,
    'life-orientation': 50,
    accounting: 50,
    geography: 60,
    history: 70,
    'physical-sciences': 90,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.counted.length, 7)
  assert(result.counted.some((item) => item.subject === 'english-fal'))
  assert(result.counted.some((item) => item.subject === 'sepedi-hl'))
  assert(result.counted.some((item) => item.subject === 'maths'))
  assert(result.counted.some((item) => item.subject === 'life-orientation' && item.points === 2))
  assert(!result.counted.some((item) => item.subject === 'accounting'))
  assert.equal(result.total, 32)
}

// UMP's Mathematical Literacy route uses the separate APS threshold and 50% subject gate.
{
  const uni = university('ump', 'ump', 45.5, 'UMP')
  const learner = profile({
    'english-fal': 60,
    'sepedi-hl': 50,
    'maths-lit': 50,
    'life-orientation': 50,
    accounting: 50,
    geography: 50,
    history: 50,
  })
  const bEd = coursesFor('ump').find((item) => item.id === 'ump-bed-foundation-phase')
  assert(bEd)
  const match = evaluateCourse(bEd, uni, learner)
  assert.equal(match.apsRequired, 27)
  assert.equal(match.aps.total, 27)
  assert.equal(match.status, 'review')
}

// UNIVEN: seven highest marks at 40% or above, continuous decimal points; LO excluded.
{
  const uni = university('univen', 'univen', 70, 'UNIVEN')
  const learner = profile({
    'english-fal': 80,
    maths: 79,
    'physical-sciences': 70,
    'life-sciences': 69,
    geography: 60,
    accounting: 59,
    history: 45,
    economics: 90,
    tourism: 39,
    'life-orientation': 100,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.max, 70)
  assert.equal(result.counted.length, 7)
  assert.equal(result.total, 50.7)
  assert(!result.counted.some((item) => item.subject === 'life-orientation' || item.subject === 'tourism' || item.subject === 'history'))
  assert(result.notes.some((note) => note.includes('seven highest subjects')))
}

// UNIVEN course matching must not qualify while fewer than seven eligible subjects are entered.
{
  const uni = university('univen', 'univen', 70, 'UNIVEN')
  const learner = profile({
    'english-fal': 80, maths: 79, 'physical-sciences': 70,
    'life-sciences': 69, geography: 60, accounting: 59,
    'life-orientation': 100, tourism: 38,
  })
  const match = evaluateCourse(course({ minAps: 0 }), uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('APS estimate incomplete')))
}

// Duplicate subject rows must never inflate an APS or occupy multiple slots.
{
  const uni = university('ul', 'top6Standard7', 42, 'UL')
  const learner = profile({
    'english-fal': 75,
    maths: 50,
    'physical-sciences': 60,
    geography: 70,
    history: 65,
    accounting: 55,
    'life-orientation': 99,
  })
  learner.subjects.push({ subject: 'maths', mark: 100 })
  const result = computeAps(uni, learner)
  assert.equal(result.counted.length, 6)
  assert.equal(result.counted.filter((item) => item.subject === 'maths').length, 1)
  assert.equal(result.counted.find((item) => item.subject === 'maths')?.mark, 100)
}

// Advanced Programme marks cannot replace one of the seven NSC subjects in a national pass estimate.
{
  const learner = profile({
    'sepedi-hl': 50,
    'english-fal': 60,
    maths: 55,
    geography: 55,
    history: 55,
    accounting: 35,
    'ap-physics': 100,
  })
  const pass = matricPassType(learner)
  assert.equal(pass.type, '7 subjects needed')
  assert.equal(pass.qualifies, false)
}

// UL/Unisa: compulsory programme subjects must be included in the six.
{
  const uni = university('ul', 'top6Standard7', 42, 'UL')
  const learner = profile({
    'english-fal': 75, maths: 51, 'physical-sciences': 52, geography: 95,
    accounting: 90, 'life-sciences': 85, history: 80, 'life-orientation': 99,
  })
  const result = computeAps(uni, learner, ['maths', 'physical-sciences'])
  assert.equal(result.counted.length, 6)
  assert(result.counted.some((item) => item.subject === 'maths'))
  assert(result.counted.some((item) => item.subject === 'physical-sciences'))
  assert(!result.counted.some((item) => item.subject === 'life-orientation'))
  assert.equal(result.total, result.counted.reduce((sum, item) => sum + band7(item.mark), 0))
}

// UFS: LO is a separate one-point addition; an academic subject below 30% scores zero.
{
  const uni = university('ufs', 'ufs', 49, 'UFS')
  const learner = profile({
    'english-fal': 75, maths: 90, 'physical-sciences': 85, geography: 75,
    accounting: 60, 'life-sciences': 28, 'life-orientation': 70,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.max, 49)
  assert.equal(result.counted.find((item) => item.subject === 'life-sciences')?.points, 0)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation')?.points, 1)
  assert.equal(result.total, 33)
}

// TUT: LO and Level 1 results are excluded from this provisional six-subject estimate.
{
  const uni = university('tut', 'tut', 42, 'TUT')
  const learner = profile({
    'english-fal': 90, maths: 80, 'physical-sciences': 70, geography: 60,
    accounting: 50, history: 40, economics: 29, 'life-orientation': 99,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.counted.length, 6)
  assert(!result.counted.some((item) => item.subject === 'economics' || item.subject === 'life-orientation'))
  assert.equal(result.total, 32)
}

// WSU: English + another language, then four remaining subjects; required subjects are prioritised.
{
  const uni = university('wsu', 'wsu', 48, 'WSU')
  const learner = profile({
    'english-fal': 80, 'sepedi-hl': 70, maths: 90, 'physical-sciences': 80,
    geography: 70, history: 60, accounting: 95, economics: 50,
  })
  const result = computeAps(uni, learner, ['geography'])
  assert.equal(result.counted.length, 6)
  assert(result.counted.some((item) => item.subject === 'geography'))
  assert(!result.counted.some((item) => item.subject === 'history' || item.subject === 'economics'))
  assert.equal(result.total, 42)
}

// CPUT Method 2: required subjects override the next-highest free elective.
{
  const uni = university('cput', 'cputBest6', 60, 'CPUT')
  const learner = profile({
    'english-fal': 70, maths: 80, 'physical-sciences': 70,
    accounting: 90, geography: 60, history: 50,
  })
  const result = computeAps(uni, learner, ['history'], 'cputMathScience')
  assert.equal(result.max, 60)
  assert(result.counted.some((item) => item.subject === 'history'))
  assert(!result.counted.some((item) => item.subject === 'accounting'))
  assert.equal(result.total, 42)
  assert(!result.notes.some((note) => note.startsWith('APS estimate incomplete')))
}

// CPUT Method 3: Mathematics and Accounting are the two weighted subjects.
{
  const uni = university('cput', 'cputBest6', 60, 'CPUT')
  const learner = profile({
    'english-fal': 70, maths: 80, accounting: 90,
    geography: 60, history: 50, 'life-sciences': 40,
  })
  const result = computeAps(uni, learner, [], 'cputMathAccounting')
  assert.equal(result.max, 80)
  assert.equal(result.counted.length, 6)
  assert.equal(result.total, 56)
}

// Subject-specific alternate minimums and course APS thresholds are evaluated from the selected route.
{
  const uni = university('ul', 'top6Standard7', 42, 'UL')
  const learner = profile({
    'english-fal': 80, 'maths-lit': 65, 'physical-sciences': 70,
    geography: 70, history: 60, economics: 60, accounting: 50,
  })
  const match = evaluateCourse(course({
    minAps: 35,
    minApsBySubject: { 'maths-lit': 32 },
    requirements: [{
      anyOf: ['maths', 'maths-lit'],
      min: 50,
      minBySubject: { maths: 50, 'maths-lit': 60 },
      label: 'Mathematics 50% or Mathematical Literacy 60%',
    }],
  }), uni, learner)
  assert.equal(match.apsRequired, 32)
  assert.equal(match.status, 'qualify')
}

// Incomplete university-wide formulas cannot create a false qualification.
{
  const learner = profile({
    maths: 80, 'physical-sciences': 80, geography: 90,
    history: 90, accounting: 90, economics: 90,
  })
  const uct = evaluateCourse(course({ minAps: 0 }), university('uct', 'uct', 600, 'UCT'), learner)
  assert.equal(uct.status, 'miss')
  assert(uct.gaps.some((gap) => gap.includes('APS estimate incomplete')))

  const up = evaluateCourse(course({ minAps: 0 }), university('up', 'standard7', 42, 'UP'), learner)
  assert.equal(up.status, 'miss')
  assert(up.gaps.some((gap) => gap.includes('APS estimate incomplete')))

  const maties = evaluateCourse(course({ minAps: 0 }), university('maties', 'maties', 100, 'SU'), profile({
    'sepedi-hl': 90, maths: 80, 'physical-sciences': 80,
    geography: 90, history: 90, accounting: 90,
  }))
  assert.equal(maties.status, 'miss')
  assert(maties.gaps.some((gap) => gap.includes('APS estimate incomplete')))

  const wits = evaluateCourse(course({ minAps: 0 }), university('wits', 'wits', 54, 'Wits'), profile({
    'english-fal': 90, maths: 90, 'physical-sciences': 90,
    geography: 90, history: 90, accounting: 90,
  }))
  assert.equal(wits.status, 'miss')
  assert(wits.gaps.some((gap) => gap.includes('APS estimate incomplete')))
}

// Wits and UWC use the seven NSC results, not any Advanced Programme result.
{
  const learner = profile({
    'english-fal': 75,
    maths: 70,
    'life-orientation': 80,
    'physical-sciences': 60,
    geography: 65,
    history: 55,
    accounting: 50,
    'ap-physics': 100,
  })
  const wits = computeAps(university('wits', 'wits', 54, 'Wits'), learner)
  const uwc = computeAps(university('uwc', 'uwc', 60, 'UWC'), learner)
  for (const result of [wits, uwc]) {
    assert.equal(result.counted.length, 7)
    assert(!result.counted.some((item) => item.subject === 'ap-physics'))
    assert(result.excluded.some((item) => item.subject === 'ap-physics'))
  }
}

// Wits and UWC cannot report a complete score when more than seven NSC results are entered.
{
  const learner = profile({
    'english-fal': 75,
    maths: 70,
    'life-orientation': 80,
    'physical-sciences': 60,
    geography: 65,
    history: 55,
    accounting: 50,
    economics: 55,
  })
  const wits = evaluateCourse(course({ minAps: 0 }), university('wits', 'wits', 54, 'Wits'), learner)
  const uwc = evaluateCourse(course({ minAps: 0 }), university('uwc', 'uwc', 60, 'UWC'), learner)
  for (const match of [wits, uwc]) {
    assert.equal(match.status, 'miss')
    assert(match.gaps.some((gap) => gap.includes('APS estimate incomplete')))
  }
}

// An explicit manual condition must never be represented as a guaranteed qualification.
{
  const uni = university('ul', 'top6Standard7', 42, 'UL')
  const learner = profile({
    'english-fal': 80, maths: 80, 'physical-sciences': 70,
    geography: 70, history: 60, economics: 60, accounting: 50,
  })
  const match = evaluateCourse(course({
    minAps: 30,
    requirements: [{ anyOf: ['maths'], min: 60, label: 'Mathematics' }],
    manualVerificationRequired: ['Confirm an interview and portfolio requirement.'],
  }), uni, learner)
  assert.equal(match.status, 'review')
  assert(match.gaps.some((gap) => gap.startsWith('Manual check:')))
}

// Additional-subject rules can exclude language marks so they cannot satisfy a non-language requirement.
{
  const uni = university('ul', 'top6Standard7', 42, 'UL')
  const learner = profile({
    'english-fal': 80, maths: 80, 'sepedi-hl': 99,
    'physical-sciences': 39, geography: 35, history: 30, accounting: 30,
  })
  const match = evaluateCourse(course({
    minAps: 0,
    requirements: [{ anyOf: ['maths'], min: 60, label: 'Mathematics' }],
    additionalSubjectRequirements: [{
      count: 1,
      min: 50,
      excludeSubjects: ['english-fal', 'sepedi-hl'],
      label: 'One non-language subject',
    }],
  }), uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('One non-language subject')))
}

// Unisa 2027 programmes use the general APS plus qualification-specific gates.
// The app returns a review state when the numerical conditions pass but endorsement still needs checking.
{
  const uni = university('unisa', 'top6Standard7', 42, 'UNISA')
  const learner = profile({
    'english-fal': 80, maths: 80, 'physical-sciences': 70,
    'sepedi-hl': 70, geography: 65, history: 60, accounting: 55,
  })
  const chemical = coursesFor('unisa').find((item) => item.id === 'unisa-diploma-chemical-engineering')
  assert(chemical, 'Unisa Chemical Engineering record should exist')
  const match = evaluateCourse(chemical, uni, learner)
  assert.equal(match.apsRequired, 18)
  assert.equal(match.status, 'review')
}

// Unisa engineering NSC routes do not accept Mathematical Literacy instead of Mathematics.
{
  const uni = university('unisa', 'top6Standard7', 42, 'UNISA')
  const learner = profile({
    'english-fal': 80, 'maths-lit': 80, 'physical-sciences': 70,
    'sepedi-hl': 70, geography: 65, history: 60, accounting: 55,
  })
  const chemical = coursesFor('unisa').find((item) => item.id === 'unisa-diploma-chemical-engineering')
  assert(chemical)
  const match = evaluateCourse(chemical, uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('Mathematics or Technical Mathematics')))
}

// Unisa's Accounting diploma explicitly accepts Mathematical Literacy at its higher 50% threshold.
{
  const uni = university('unisa', 'top6Standard7', 42, 'UNISA')
  const learner = profile({
    'english-fal': 60, 'maths-lit': 55, accounting: 80,
    'sepedi-hl': 70, geography: 65, history: 60, economics: 55,
  })
  const accounting = coursesFor('unisa').find((item) => item.id === 'unisa-diploma-accounting-sciences')
  assert(accounting)
  const match = evaluateCourse(accounting, uni, learner)
  assert.equal(match.status, 'review')
  assert.equal(match.apsRequired, 18)
}

// NMU: six Applicant Score subjects include Home Language, FAL, Maths route and programme requirements.
{
  const uni = university('nmu', 'nmu', 600, 'NMU')
  const learner = profile({
    'english-hl': 80,
    'sepedi-fal': 70,
    maths: 60,
    'physical-sciences': 90,
    geography: 50,
    history: 40,
    accounting: 99,
    'life-orientation': 100,
    'ap-physics': 100,
  })
  const result = computeAps(uni, learner, ['maths', 'physical-sciences'])
  assert.equal(result.max, 600)
  assert.equal(result.counted.length, 6)
  assert(result.counted.some((item) => item.subject === 'english-hl'))
  assert(result.counted.some((item) => item.subject === 'sepedi-fal'))
  assert(result.counted.some((item) => item.subject === 'maths'))
  assert(result.counted.some((item) => item.subject === 'physical-sciences'))
  assert(result.counted.some((item) => item.subject === 'accounting'))
  assert(!result.counted.some((item) => item.subject === 'life-orientation' || item.subject === 'ap-physics'))
  assert.equal(result.total, 449)
  assert(result.notes.some((note) => note.includes('quintile 1–3')))
}

// NMU course matching cannot qualify unless all three compulsory subject groups are present.
{
  const uni = university('nmu', 'nmu', 600, 'NMU')
  const learner = profile({
    'english-hl': 80,
    maths: 70,
    'physical-sciences': 70,
    geography: 80,
    history: 75,
    accounting: 70,
    'life-orientation': 80,
  })
  const match = evaluateCourse(course({ minAps: 0 }), uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('APS estimate incomplete')))
}

// UFH: all seven NSC subjects count; the Life Orientation contribution is capped at four.
{
  const uni = university('ufh', 'ufh', 52, 'UFH')
  const learner = profile({
    'english-fal': 50,
    maths: 80,
    'physical-sciences': 90,
    'life-sciences': 70,
    geography: 60,
    history: 40,
    'life-orientation': 90,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.max, 52)
  assert.equal(result.counted.length, 7)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation')?.points, 4)
  assert.equal(result.total, 37)
}

// UFH gives zero APS points below 30%; Life Orientation under 30% also scores zero.
{
  const uni = university('ufh', 'ufh', 52, 'UFH')
  const learner = profile({
    'english-fal': 50,
    maths: 80,
    'physical-sciences': 90,
    'life-sciences': 70,
    geography: 29,
    history: 40,
    'life-orientation': 29,
  })
  const result = computeAps(uni, learner)
  assert.equal(result.counted.find((item) => item.subject === 'geography')?.points, 0)
  assert.equal(result.counted.find((item) => item.subject === 'life-orientation')?.points, 0)
  assert.equal(result.total, 28)
}

// UFH match results stay incomplete when more than six academic subject marks make the seven certificate subjects ambiguous.
{
  const uni = university('ufh', 'ufh', 52, 'UFH')
  const learner = profile({
    'english-fal': 70, maths: 70, 'physical-sciences': 60,
    'life-sciences': 60, geography: 60, history: 60,
    accounting: 60, economics: 60, 'life-orientation': 70,
  })
  const match = evaluateCourse(course({ minAps: 0 }), uni, learner)
  assert.equal(match.status, 'miss')
  assert(match.gaps.some((gap) => gap.includes('APS estimate incomplete')))
}

// National NSC pass estimates are deliberately kept separate from university APS.
{
  const learner = profile({
    'sepedi-hl': 45, 'english-fal': 60, maths: 55,
    geography: 55, history: 55, accounting: 35, 'life-orientation': 80,
  })
  const pass = matricPassType(learner)
  assert.equal(pass.type, 'Bachelor\'s Degree access')
  assert(pass.qualifies)
}

console.log('Admissions logic tests passed: APS bands, CUT, UFH, NMU, UL, UFS, TUT, WSU, UMP, UNIVEN, Rhodes, CPUT, Unisa, alternate routes, duplicate subject handling, AP exclusion from legacy APS formulas, review states and NSC access.')
