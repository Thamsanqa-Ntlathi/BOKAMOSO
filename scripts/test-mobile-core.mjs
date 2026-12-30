import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { build } from 'esbuild'

const bundled = await build({ entryPoints: ['mobile/shared/src/core.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const code = bundled.outputFiles[0].text
const core = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)

assert.equal(core.validateMarkText('0').mark, 0)
assert.equal(core.validateMarkText('100').mark, 100)
for (const bad of ['-1', '101', 'abc', 'NaN', 'Infinity', '10%']) assert.equal(core.validateMarkText(bad).valid, false, `Reject ${bad}`)
assert.equal(core.learnerForAps({ grade: '12', subjects: [{ subject: 'maths', mark: '0' }] }).subjects[0].mark, 0)
assert.ok('error' in core.learnerForAps({ grade: '12', subjects: [{ subject: 'maths', mark: '80' }, { subject: 'maths', mark: '40' }] }))
assert.ok('error' in core.learnerForAps({ grade: '12', subjects: [{ subject: 'maths', mark: '101' }] }))
assert.equal(core.profileFingerprint({ grade: '12', subjects: [{ subject: 'maths', mark: '80' }] }), core.profileFingerprint({ grade: '12', subjects: [{ subject: 'maths', mark: '80' }] }))
assert.notEqual(core.profileFingerprint({ grade: '12', subjects: [{ subject: 'maths', mark: '80' }] }), core.profileFingerprint({ grade: '12', subjects: [{ subject: 'maths', mark: '81' }] }))
assert.equal(core.UNIVERSITY_FALLBACK.length, 26)

const memory = new Map()
const cache = { getItem: async (key) => memory.get(key) ?? null, setItem: async (key, value) => { memory.set(key, value) } }
const onlineFetch = async () => ({ ok: true, status: 200, json: async () => ({ data: [{ id: 'x' }] }) })
const first = await core.cachedPublicGet({ fetchImpl: onlineFetch, cache, key: 'k', url: 'https://api.example/test', validate: (v) => Array.isArray(v?.data) })
assert.equal(first.fromCache, false)
const offlineFetch = async () => { throw new Error('network down') }
const second = await core.cachedPublicGet({ fetchImpl: offlineFetch, cache, key: 'k', url: 'https://api.example/test', validate: (v) => Array.isArray(v?.data) })
assert.equal(second.fromCache, true)
assert.match(second.warning, /previously cached/)
const malformedFetch = async () => ({ ok: true, status: 200, json: async () => ({ wrong: true }) })
const third = await core.cachedPublicGet({ fetchImpl: malformedFetch, cache, key: 'k', url: 'https://api.example/test', validate: (v) => Array.isArray(v?.data) })
assert.equal(third.fromCache, true)
await assert.rejects(() => core.cachedPublicGet({ fetchImpl: offlineFetch, cache, key: 'missing', url: 'https://api.example/test', validate: () => true }), /Could not reach Bokamoso server/)

// Slow network timeout triggers abort and falls back cleanly when cached data exists.
const slowFetch = (_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))))
const timed = await core.cachedPublicGet({ fetchImpl: slowFetch, cache, key: 'k', url: 'https://api.example/test', validate: (v) => Array.isArray(v?.data), timeoutMs: 20 })
assert.equal(timed.fromCache, true)


assert.equal(typeof core.computeMobileAps, 'function')
assert.equal(typeof core.buildNscProjection, 'function')
assert.equal(typeof core.compareOffers, 'function')
assert.equal(typeof core.mapServerApsResponse, 'function')
assert.equal(core.SUBJECT_OPTIONS.length >= 48, true)
// Two distinct Expo applications, sharing the tested catalogue/planner core.
const mobileWorkspace = JSON.parse(fs.readFileSync('mobile/package.json', 'utf8'))
assert.deepEqual(mobileWorkspace.workspaces, ['shared', 'explorer', 'planner'])
const appDefinitions = [
  { mode: 'explorer', dir: 'mobile/explorer', id: 'com.bokamoso.explorer', name: 'BOKAMOSO Explorer', scheme: 'bokamoso-explorer', background: '#287C70' },
  { mode: 'planner', dir: 'mobile/planner', id: 'com.bokamoso.planner', name: 'BOKAMOSO Planner', scheme: 'bokamoso-planner', background: '#32163F' },
]
const appConfigs = {}
for (const definition of appDefinitions) {
  const appPkg = JSON.parse(fs.readFileSync(`${definition.dir}/package.json`, 'utf8'))
  assert.equal(appPkg.name, `@bokamoso/${definition.mode}`)
  for (const dependency of ['expo-print', 'expo-sharing', 'expo-secure-store']) assert.ok(appPkg.dependencies[dependency], `${definition.dir} must declare ${dependency}`)
  const appCfg = JSON.parse(fs.readFileSync(`${definition.dir}/app.json`, 'utf8')).expo
  appConfigs[definition.mode] = appCfg
  assert.equal(appCfg.name, definition.name)
  assert.equal(appCfg.slug, `bokamoso-${definition.mode}`)
  assert.equal(appCfg.scheme, definition.scheme)
  assert.equal(appCfg.ios.bundleIdentifier, definition.id)
  assert.equal(appCfg.android.package, definition.id)
  assert.ok(appCfg.plugins.includes('expo-secure-store'))
  assert.equal(appCfg.ios.infoPlist.ITSAppUsesNonExemptEncryption, false)
  assert.equal(appCfg.backgroundColor, definition.background)
  assert.equal(appCfg.android.adaptiveIcon.backgroundColor, definition.background)
  for (const iconRel of [appCfg.icon, appCfg.android.adaptiveIcon.foregroundImage, appCfg.splash.image]) {
    const img = fs.readFileSync(`${definition.dir}/${iconRel}`)
    assert.ok(img.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])), `Valid PNG signature for ${definition.dir}/${iconRel}`)
  }
}
assert.notEqual(appConfigs.explorer.ios.bundleIdentifier, appConfigs.planner.ios.bundleIdentifier)
assert.notEqual(
  crypto.createHash('sha256').update(fs.readFileSync('mobile/explorer/assets/icon.png')).digest('hex'),
  crypto.createHash('sha256').update(fs.readFileSync('mobile/planner/assets/icon.png')).digest('hex'),
  'Explorer and Planner have distinct icon artwork',
)
const iconGenerator = fs.readFileSync('scripts/generate-mobile-icons.mjs', 'utf8')
for (const brandColor of ['#287C70', '#32163F', '#FFF7EA', '#F4E9D7', '#E5B34C']) assert.ok(iconGenerator.includes(brandColor), `Native icon artwork includes brand color ${brandColor}`)
assert.deepEqual(core.EXPLORER_TABS.map((t) => t.id), ['explore', 'saved', 'guide', 'profile'])
assert.deepEqual(core.EXPLORER_TABS.map((t) => t.label), ['Explore', 'Saved ideas', 'Guide', 'Profile'])
assert.deepEqual(core.PLANNER_TABS.map((t) => t.id), ['home', 'explore', 'plan', 'guide', 'profile'])
assert.deepEqual(core.PLANNER_TABS.map((t) => t.label), ['Home', 'Explore', 'My Plan', 'Guide', 'Profile'])
for (const file of ['mobile/shared/src/unifiedApp.tsx', 'mobile/shared/src/core.ts', 'mobile/shared/src/plannerCore.ts', 'mobile/explorer/App.tsx', 'mobile/planner/App.tsx']) {
  const source = fs.readFileSync(file, 'utf8')
  assert.ok(!source.includes('AI_API_KEY') && !source.includes('Bearer '), `No AI secret belongs in client mobile code: ${file}`)
}
const uiSource = fs.readFileSync('mobile/shared/src/unifiedApp.tsx', 'utf8')
const nativeStyleBlock = uiSource.slice(uiSource.indexOf('const styles = StyleSheet.create'))
for (const brandColor of ['#FFF7EA', '#32163F', '#287C70', '#E5B34C']) assert.ok(nativeStyleBlock.includes(brandColor), `Native UI uses brand color ${brandColor}`)
assert.ok(uiSource.includes("mode === 'explorer'"), 'Shared shell supports distinct Explorer and Planner modes')
assert.ok(uiSource.includes("explorerHeader: { backgroundColor: '#287C70' }"), 'Explorer gets a jade header distinct from Planner plum')
assert.ok(uiSource.includes("tab === 'saved' && isExplorer"), 'Explorer exposes Saved ideas without the Planner tab')
assert.ok(uiSource.includes("!isExplorer ? <Pressable") || uiSource.includes("!isExplorer && item.kind === 'course'"), 'Marks-based APS actions remain in Planner')
assert.ok(uiSource.includes('hardwareBackPress'), 'Both apps handle Android hardware back navigation')
assert.ok(!fs.existsSync('mobile/app/App.tsx'), 'The superseded unified mobile app entry point is retired')
assert.ok(!fs.existsSync('mobile/shared/src/mobileApp.tsx'), 'Old two-variant MobileExperience wrapper removed')

// Grade-adaptive guidance never locks features and marks Grade 11 provisional.
assert.match(core.getGradeGuidance('9').stageLabel, /Grades 8–9/)
assert.equal(core.getGradeGuidance('11').provisionalMarks, true)
assert.equal(core.getGradeGuidance('12').provisionalMarks, false)
assert.match(core.getGradeGuidance('matriculated').stageLabel, /Matriculant/)
assert.equal(core.validateMobileLearner({ grade: '9', province: 'Limpopo' }).grade, '9')
assert.equal(core.validateMobileLearner({ grade: '9', province: 'Limpopo' }).province, 'Limpopo')
assert.equal(core.validateMobileLearner({ grade: '13' }).grade, '12')

// Explicit 7-subject NSC package (never silently assumed by default when explicit list given).
const eightRows = [
  { subject: 'english-hl', mark: '75' }, { subject: 'maths', mark: '80' }, { subject: 'physical-sciences', mark: '70' },
  { subject: 'life-sciences', mark: '65' }, { subject: 'geography', mark: '60' }, { subject: 'history', mark: '62' },
  { subject: 'accounting', mark: '58' }, { subject: 'business-studies', mark: '66' },
]
const chosenSeven = ['english-hl', 'maths', 'physical-sciences', 'geography', 'history', 'accounting', 'business-studies']
const nscExplicit = core.buildNscProjection(eightRows, 'english-hl', chosenSeven)
assert.equal(nscExplicit.validation, 'valid')
assert.ok(nscExplicit.packageUsed.includes('business-studies') && !nscExplicit.packageUsed.includes('life-sciences'))
assert.equal(core.buildNscProjection(eightRows, 'english-hl', []).validation, 'incomplete', 'Empty explicit package must ask learner to select 7')
assert.equal(core.buildNscProjection(eightRows, 'english-hl', chosenSeven.slice(0, 6)).validation, 'incomplete')
assert.equal(core.buildNscProjection(eightRows, 'isizulu-hl', chosenSeven).validation, 'review-required')

// Application tracker stages and max-4 comparison rules.
assert.equal(core.APPLICATION_STAGES.length, 7)
const baseOption = (id) => ({ id, kind: 'course', title: `Course ${id}`, subtitle: 'Test University', institution: 'Test University', url: 'https://example.ac.za', stage: 'interested' })
const listA = core.toggleSavedOption([], baseOption('a'))
assert.equal(listA.length, 1)
assert.equal(core.toggleSavedOption(listA, baseOption('a')).length, 0)
const staged = core.setSavedOptionStage(listA, 'a', 'submitted')
assert.equal(staged[0].stage, 'submitted')
assert.equal(core.setSavedOptionStage(staged, 'a', 'bogus-stage')[0].stage, 'interested')
assert.equal(core.toggleCompareSelection(['1', '2', '3', '4'], '5').ids.length, 4)
assert.match(core.toggleCompareSelection(['1', '2', '3', '4'], '5').notice, /up to 4/)

// Deadline verification: old prospectus dates and past dates never become current confirmed deadlines.
const fixedNow = new Date('2027-02-01T00:00:00Z')
assert.equal(core.classifyDeadline('2026-10-31', 2026, fixedNow).kind, 'past')
assert.equal(core.classifyDeadline('2027-06-30', 2025, fixedNow).kind, 'historical-unconfirmed')
const pubInfo = core.classifyDeadline('2027-06-30', 2027, fixedNow)
assert.equal(pubInfo.kind, 'published-date')
assert.match(pubInfo.statusLabel, /confirm on the official/)
const ms = core.collectMilestones([
  { ...baseOption('p'), deadline: '2026-10-31', sourceYear: 2026 },
  { ...baseOption('h'), deadline: '2027-06-30', sourceYear: 2025 },
  { ...baseOption('u'), deadline: '2027-05-15', sourceYear: 2027 },
], [{ id: 'e1', title: 'Personal target', date: '2027-04-01' }], fixedNow)
assert.deepEqual(ms.upcoming.map((m) => m.id), ['event-e1', 'u-pub'])
assert.equal(ms.review.length, 2)

// Eight-field qualification comparison matrix caps at four options and flags missing data.
const matrixItems = ['1', '2', '3', '4', '5'].map((id) => ({ ...baseOption(id), campus: 'Main Campus' }))
const matrix = core.buildComparisonMatrix(matrixItems)
assert.deepEqual(matrix.map((row) => row.field), ['Institution', 'Qualification', 'Admission score', 'Subjects', 'Campus', 'Duration', 'Application dates', 'Alternative route'])
assert.equal(matrix[0].values.length, 4)
assert.match(matrix[5].values[0], /Not stated/)
assert.match(matrix[6].values[0], /No verified current closing date/)

// Career matching explains why from interests and subjects.
const matches = core.matchCareersWithReasons([
  { id: 'swe', title: 'Software Developer', interests: ['IT & Computers'], subjects: ['maths', 'it'] },
  { id: 'nurse', title: 'Nurse', interests: ['Medicine & Health'], subjects: ['life-sciences'] },
], { interests: ['IT & Computers'], subjects: [{ subject: 'maths', mark: '80' }] })
assert.equal(matches[0].career.id, 'swe')
assert.ok(matches[0].score > 0 && matches[0].reasons.length >= 2 && matches[0].reasons.every((r) => r.length > 20))

// Offline Guide fallback uses verified context, cites official sources and invents no formulas.
const offNsc = core.buildOfflineGuideReply('What is the difference between NSC and APS?', { universities: core.UNIVERSITY_FALLBACK, profile: core.validateMobileLearner(core.EMPTY_PROFILE) })
assert.match(offNsc.text, /NOT the same as a university APS/)
assert.ok(offNsc.sources.some((s) => s.url.includes('dbe.gov.za')))
const offUni = core.buildOfflineGuideReply('How does UCT APS work?', { universities: [{ id: 'uct', short: 'UCT', name: 'University of Cape Town', method: 'cput', scaleLabel: '6-point scale', website: 'https://uct.ac.za' }], profile: core.validateMobileLearner(core.EMPTY_PROFILE) })
assert.match(offUni.text, /University of Cape Town/)
assert.ok(offUni.sources.some((s) => s.url === 'https://uct.ac.za'))
assert.equal(core.mapServerApsResponse('up', { status: 'estimated', result: { total: 30, max: 42, counted: [] } }).uniId, 'up')

console.log('Mobile core checks passed: distinct Explorer/Planner app identities and navigation, shared tested domain core, retired unified app entry point, 0–100 marks, offline cache/timeout safety, grade-adaptive guidance, explicit 7-subject NSC package, 7-stage tracker, max-4 comparison matrix, verified deadline classification, reasoned career matching, offline Guide fallback and zero embedded AI secrets.')
