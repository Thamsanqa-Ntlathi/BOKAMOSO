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
for (const appDir of ['mobile/explorer', 'mobile/planner']) {
  const appPkg = JSON.parse(fs.readFileSync(`${appDir}/package.json`, 'utf8'))
  assert.ok(appPkg.dependencies['expo-print'] && appPkg.dependencies['expo-sharing'], `${appDir} must declare native print/share modules`)
  assert.ok(appPkg.dependencies['expo-secure-store'], `${appDir} must declare SecureStore`)
  const appCfg = JSON.parse(fs.readFileSync(`${appDir}/app.json`, 'utf8')).expo
  assert.ok(fs.existsSync(`${appDir}/${appCfg.icon}`), `Icon file must exist for ${appDir}`)
  assert.ok(fs.existsSync(`${appDir}/${appCfg.android.adaptiveIcon.foregroundImage}`), `Adaptive icon must exist for ${appDir}`)
  for (const iconRel of [appCfg.icon, appCfg.android.adaptiveIcon.foregroundImage]) {
    const img = fs.readFileSync(`${appDir}/${iconRel}`)
    assert.ok(img.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])), `Valid PNG signature for ${appDir}/${iconRel}`)
  }
  assert.equal(appCfg.ios.infoPlist.ITSAppUsesNonExemptEncryption, false)
}

const explorerConfig = JSON.parse(fs.readFileSync('mobile/explorer/app.json', 'utf8')).expo
const plannerConfig = JSON.parse(fs.readFileSync('mobile/planner/app.json', 'utf8')).expo
assert.notEqual(explorerConfig.ios.bundleIdentifier, plannerConfig.ios.bundleIdentifier)
assert.notEqual(explorerConfig.android.package, plannerConfig.android.package)
assert.notEqual(explorerConfig.scheme, plannerConfig.scheme)
assert.ok(explorerConfig.plugins.includes('expo-secure-store') && plannerConfig.plugins.includes('expo-secure-store'))
for (const file of ['mobile/shared/src/mobileApp.tsx', 'mobile/shared/src/core.ts', 'mobile/explorer/App.tsx', 'mobile/planner/App.tsx']) {
  const source = fs.readFileSync(file, 'utf8')
  assert.ok(!source.includes('AI_API_KEY') && !source.includes('Bearer '), `No AI secret belongs in client mobile code: ${file}`)
}

console.log('Mobile core checks passed: 0–100 marks, duplicate rejection, SecureStore profile parsing, 26-university fallback list, online cache write, offline/stale fallback with warning, malformed payload rejection, slow-network timeout recovery, distinct iOS/Android identities and zero embedded AI credentials.')
