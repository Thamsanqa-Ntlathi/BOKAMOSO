import { readFileSync } from 'node:fs'

const universitiesText = readFileSync('src/data/universities.ts', 'utf8')
const coursesText = readFileSync('src/data/courses.ts', 'utf8')
const tvetText = readFileSync('src/data/tvet.ts', 'utf8')
const readmeText = readFileSync('README.md', 'utf8')

function blocksById(source) {
  const starts = [...source.matchAll(/^\s*id: '([^']+)',/gm)]
  return starts.map((match, index) => {
    const start = match.index
    const end = starts[index + 1]?.index ?? source.length
    return { id: match[1], body: source.slice(start, end) }
  })
}

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exitCode = 1
  }
}

const universityBlocks = blocksById(universitiesText)
const courseBlocks = blocksById(coursesText)
const universityIds = new Set(universityBlocks.map(({ id }) => id))
const universityIdsDuplicates = universityBlocks
  .map(({ id }) => id)
  .filter((id, index, all) => all.indexOf(id) !== index)
const courseIdsDuplicates = courseBlocks
  .map(({ id }) => id)
  .filter((id, index, all) => all.indexOf(id) !== index)

assert(universityBlocks.length === 26, `expected 26 public-university records; found ${universityBlocks.length}`)
const enabledMethodCount = universityBlocks.filter(({ body }) => !/method: 'pending'/.test(body)).length
const pendingMethodCount = universityBlocks.length - enabledMethodCount
assert(enabledMethodCount === 18, `expected 18 verified university scoring methods; found ${enabledMethodCount}`)
assert(pendingMethodCount === 8, `expected 8 deliberately pending university scoring methods; found ${pendingMethodCount}`)
const advertisedApsCounts = readmeText.match(/\*\*(\d+) university admission-scoring methods\*\* are enabled; \*\*(\d+) remain pending/)
assert(Number(advertisedApsCounts?.[1]) === enabledMethodCount, 'README enabled APS-method count must match the university directory')
assert(Number(advertisedApsCounts?.[2]) === pendingMethodCount, 'README pending APS-method count must match the university directory')
assert(universityIdsDuplicates.length === 0, `duplicate university IDs: ${universityIdsDuplicates.join(', ')}`)
assert(courseIdsDuplicates.length === 0, `duplicate course IDs: ${courseIdsDuplicates.join(', ')}`)

const tvetEntries = [...tvetText.matchAll(/name: "([^"]+)", province: "([^"]+)"/g)]
const tvetNames = tvetEntries.map(([, name]) => name)
const tvetDuplicates = tvetNames.filter((name, index, all) => all.indexOf(name) !== index)
const validProvinces = new Set(['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'])
assert(tvetEntries.length === 50, 'expected 50 public TVET college records; found ' + tvetEntries.length)
assert(tvetDuplicates.length === 0, 'duplicate TVET college names: ' + tvetDuplicates.join(', '))
for (const [, name, province] of tvetEntries) {
  assert(Boolean(name.trim()), 'TVET college name must not be blank')
  assert(validProvinces.has(province), 'TVET college "' + name + '" has an invalid province: ' + province)
}
for (const province of validProvinces) {
  assert(tvetEntries.some(([, , entryProvince]) => entryProvince === province), 'TVET directory must include at least one college in ' + province)
}

const courseCounts = new Map()
for (const course of courseBlocks) {
  const institution = course.body.match(/\buni: '([^']+)'/)?.[1]
  const minimumText = course.body.match(/\bminAps: (\d+)/)?.[1]
  const hasPublishedMinimum = minimumText !== undefined
  const minimum = hasPublishedMinimum ? Number(minimumText) : undefined
  assert(Boolean(institution), `${course.id} has no university ID`)
  assert(universityIds.has(institution), `${course.id} refers to unknown university ${institution}`)
  if (hasPublishedMinimum) {
    assert(Number.isInteger(minimum) && minimum > 0, `${course.id} has invalid minimum APS/AP`)
  } else {
    assert(/selectionNote: '[^']+'/.test(course.body), `${course.id} has no numeric minimum and must explain the published selection basis`)
    const hasDirectSource = course.body.includes("sourceUrl: 'https://") || course.body.includes("sourceUrl: 'http://")
    const hasVutSharedSource = /sourceUrl: VUT_2027_REQUIREMENTS|sourceUrl: VUT_FMS_2027/.test(course.body)
    assert(hasDirectSource || hasVutSharedSource, `${course.id} has no numeric minimum and must link to an official source`)
  }
  if (institution) courseCounts.set(institution, (courseCounts.get(institution) ?? 0) + 1)
}

const requiredMethods = {
  unisa: { method: 'unisa', max: 42 },
  ul: { method: 'ul', max: 42 },
  ufs: { method: 'ufs', max: 49 },
  wsu: { method: 'wsu', max: 48 },
  ru: { method: 'rhodes', max: 60 },
  univen: { method: 'univen', max: 70 },
  dut: { method: 'dut', max: 42 },
}
for (const [id, expected] of Object.entries(requiredMethods)) {
  const record = universityBlocks.find((block) => block.id === id)
  assert(Boolean(record), `missing university record ${id}`)
  if (!record) continue
  assert(record.body.includes(`method: '${expected.method}'`), `${id} has not been configured with its dedicated scoring method`)
  assert(record.body.includes(`max: ${expected.max}`), `${id} has an unexpected score maximum`)
  assert(record.body.includes('website:'), `${id} has no official university website`)
}

const generatedUnivenBachelorRoutes = (coursesText.match(/\bunivenBachelor\(/g) ?? []).length
const generatedUnivenDiplomaRoutes = (coursesText.match(/\bunivenDiploma\(/g) ?? []).length
const generatedUnivenRouteCount = generatedUnivenBachelorRoutes + generatedUnivenDiplomaRoutes
courseCounts.set(
  'univen',
  (courseCounts.get('univen') ?? 0) + generatedUnivenRouteCount,
)

const sharedUnivenSource = coursesText.match(/const UNIVEN_2027_PROSPECTUS\s*=\s*'(https?:[^']+)'/)?.[1]
assert(
  sharedUnivenSource === 'https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf',
  'UNIVEN shared source constant must point to the official 2027 prospectus',
)

const sharedUfhSource = coursesText.match(/const UFH_2027_STUDY_GUIDE = '(https?:[^']+)'/)?.[1]
assert(sharedUfhSource === 'https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf', 'UFH shared source must point to the official 2027 Study Guide')

const generatedVutEngineeringRoutes = (coursesText.match(/\['(?:chemical|civil|industrial|mechanical|metallurgical|electronic|power|process-control|computer-systems)',/g) ?? []).length
assert(generatedVutEngineeringRoutes === 18, 'expected 18 generated VUT mainstream and extended Engineering records; found ' + generatedVutEngineeringRoutes)
courseCounts.set('vut', (courseCounts.get('vut') ?? 0) + generatedVutEngineeringRoutes)
const totalProgrammeCount = courseBlocks.length + generatedUnivenRouteCount + generatedVutEngineeringRoutes
const advertisedProgrammeCount = Number(readmeText.match(/\*\*(\d+) selected university programme records\*\*/)?.[1])
assert(advertisedProgrammeCount === totalProgrammeCount, 'README programme count must match the validated catalogue (' + totalProgrammeCount + '); found ' + (advertisedProgrammeCount || 'no count'))
const sharedVutRequirements = coursesText.match(/const VUT_2027_REQUIREMENTS = '(https?:[^']+)'/)?.[1]
const sharedVutFms = coursesText.match(/const VUT_FMS_2027 = '(https?:[^']+)'/)?.[1]
assert(sharedVutRequirements === 'https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf', 'VUT shared undergraduate source must point to the official 2027 leaflet')
assert(sharedVutFms === 'https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf', 'VUT shared FMS source must point to the approved 2027 prospectus')
const minimumCourseCounts = { ul: 48, ufs: 61, unisa: 2, wsu: 64, tut: 4, univen: 48, vut: 46, ufh: 64 }
for (const [id, minimum] of Object.entries(minimumCourseCounts)) {
  const actual = courseCounts.get(id) ?? 0
  assert(actual >= minimum, `${id} catalogue regressed below ${minimum} selected records (found ${actual})`)
}

const sharedWsuSource = coursesText.match(/const WSU_2027_PROSPECTUS = '(https?:[^']+)'/)?.[1]
assert(
  sharedWsuSource === 'https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf',
  'WSU shared source constant must point to the official 2027 admission brochure',
)

for (const course of courseBlocks.filter(({ body }) => /uni: '(ul|ufs|unisa|wsu|univen|vut|ufh)'/.test(body))) {
  const literalSource = course.body.match(/sourceUrl: '(https?:[^']+)'/)?.[1]
  const sharedSource = /sourceUrl: WSU_2027_PROSPECTUS/.test(course.body) ? sharedWsuSource : /sourceUrl: UNIVEN_2027_PROSPECTUS/.test(course.body) ? sharedUnivenSource : /sourceUrl: VUT_2027_REQUIREMENTS/.test(course.body) ? sharedVutRequirements : /sourceUrl: VUT_FMS_2027/.test(course.body) ? sharedVutFms : /sourceUrl: UFH_2027_STUDY_GUIDE/.test(course.body) ? sharedUfhSource : undefined
  assert(Boolean(literalSource || sharedSource), `${course.id} has no direct official source URL`)
}

for (const id of ['unisa-llb', 'unisa-bsc-computing']) {
  const course = courseBlocks.find((block) => block.id === id)
  assert(Boolean(course?.body.includes("requiredNscPassLevel: 'bachelor'")), `${id} must check the NSC Bachelor endorsement`)
}

const wsuCourses = courseBlocks.filter(({ body }) => /uni: 'wsu'/.test(body))
const wsuWithLoInAps = wsuCourses.filter(({ body }) => /includeLifeOrientationInAps: true/.test(body))
assert(wsuWithLoInAps.length === 1, `expected exactly one WSU programme to add LO as an APS subject; found ${wsuWithLoInAps.length}`)
assert(wsuWithLoInAps[0]?.body.includes("apsScaleLabel: 'out of 56 (includes LO)'"), 'WSU Foundation Phase route must disclose its 7-subject score scale')


if (process.exitCode) {
  console.error('Admissions catalogue validation failed.')
} else {
  const selected = ['ul', 'ufs', 'unisa', 'wsu', 'tut', 'univen', 'vut', 'ufh']
    .map((id) => `${id.toUpperCase()}: ${courseCounts.get(id) ?? 0}`)
    .join(' | ')
  console.log(`Admissions catalogue validation passed. ${universityBlocks.length} universities; ${enabledMethodCount} scoring methods enabled; ${pendingMethodCount} pending; ${tvetEntries.length} TVET colleges; ${totalProgrammeCount} programmes; ${selected}.`)
}
