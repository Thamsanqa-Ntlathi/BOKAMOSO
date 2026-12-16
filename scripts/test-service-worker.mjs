import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
const scope = 'https://example.test/BOKAMOSO/'
const indexUrl = new URL('index.html', scope).toString()
const entries = new Map()
const listeners = new Map()

const keyOf = (key) => typeof key === 'string' ? new URL(key, scope).toString() : key.url
const cache = {
  async addAll(keys) {
    for (const key of keys) entries.set(keyOf(key), new Response('static asset'))
  },
  async put(key, response) {
    entries.set(keyOf(key), response.clone())
  },
  async match(key) {
    return entries.get(keyOf(key))?.clone()
  },
}

const caches = {
  async open() { return cache },
  async keys() { return ['bokamoso-static-v2'] },
  async delete(key) { return entries.delete(key) },
  async match(key) { return cache.match(key) },
}

const self = {
  registration: { scope },
  clients: { async claim() {} },
  async skipWaiting() {},
  addEventListener(name, listener) { listeners.set(name, listener) },
}

let fetchImpl = async () => new Response('network')
vm.runInNewContext(source, {
  self,
  caches,
  fetch: (request) => fetchImpl(request),
  URL,
  Promise,
})

async function dispatchFetch(request) {
  const waiters = []
  let responsePromise
  const listener = listeners.get('fetch')
  assert.equal(typeof listener, 'function', 'Service worker must register a fetch handler')
  listener({
    request,
    respondWith(value) { responsePromise = Promise.resolve(value) },
    waitUntil(value) { waiters.push(Promise.resolve(value)) },
  })
  assert.ok(responsePromise, 'GET fetch event should be handled')
  const response = await responsePromise
  await Promise.all(waiters)
  return response
}

const installWaiters = []
listeners.get('install')({
  waitUntil(value) { installWaiters.push(Promise.resolve(value)) },
})
await Promise.all(installWaiters)
assert.ok(entries.has(new URL('manifest.webmanifest', scope).toString()),
  'Install should cache the web app manifest and static icons')

fetchImpl = async () => new Response('<main>latest online app shell</main>', { status: 200 })
const online = await dispatchFetch({
  method: 'GET',
  mode: 'navigate',
  url: scope,
})
assert.equal(await online.text(), '<main>latest online app shell</main>')
assert.ok(entries.has(indexUrl), 'A successful navigation must cache the last known good app shell')

fetchImpl = async () => { throw new Error('offline') }
const offline = await dispatchFetch({
  method: 'GET',
  mode: 'navigate',
  url: new URL('results', scope).toString(),
})
assert.equal(await offline.text(), '<main>latest online app shell</main>',
  'An offline navigation must fall back to the cached app shell')

fetchImpl = async () => new Response('compiled application asset', { status: 200 })
const assetUrl = new URL('assets/app.js', scope).toString()
const assetResponse = await dispatchFetch({
  method: 'GET',
  mode: 'cors',
  url: assetUrl,
})
assert.equal(await assetResponse.text(), 'compiled application asset')
assert.ok(entries.has(assetUrl), 'Successful static requests should be cached for offline use')

fetchImpl = async () => new Response('temporary server error', { status: 503 })
await dispatchFetch({
  method: 'GET',
  mode: 'navigate',
  url: scope,
})
const preserved = await cache.match(indexUrl)
assert.equal(await preserved.text(), '<main>latest online app shell</main>',
  'A non-success response must not overwrite the cached working app shell')

console.log('Service worker checks passed: install assets, network-first navigation, offline app-shell fallback, static asset caching and preservation of the last successful HTML.')
