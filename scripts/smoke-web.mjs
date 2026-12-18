import assert from 'node:assert/strict'

const origin = process.env.BOKAMOSO_PREVIEW_URL ?? 'http://127.0.0.1:4173'
const timeoutMs = 2_500
const attempts = 40

async function get(path) {
  const url = new URL(path, origin)
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
  assert.equal(response.status, 200, `Expected HTTP 200 for ${url.pathname}, received ${response.status}`)
  return response
}

async function waitForPreview() {
  let lastError
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(1_000) })
      if (response.ok) return response
      lastError = new Error(`Preview returned HTTP ${response.status}`)
    } catch (error) {
      lastError = error
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`Production preview did not start at ${origin}: ${String(lastError)}`)
}

const htmlResponse = await waitForPreview()
const html = await htmlResponse.text()
assert.match(html, /<title>Bokamoso — Plan Your Future After Matric<\/title>/)
assert.match(html, /<div id="root"><\/div>/)

const moduleScripts = [...html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)].map((match) => match[1])
const stylesheets = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((match) => match[1])
const manifestPath = html.match(/<link[^>]+rel="manifest"[^>]+href="([^"]+)"/)?.[1]

assert.ok(moduleScripts.length > 0, 'Production HTML must reference a bundled JavaScript entry point')
assert.ok(stylesheets.length > 0, 'Production HTML must reference a bundled stylesheet')
assert.ok(manifestPath, 'Production HTML must reference the PWA manifest')

for (const assetPath of [...moduleScripts, ...stylesheets]) {
  const response = await get(assetPath)
  const body = await response.text()
  assert.ok(body.length > 0, `Asset ${assetPath} must not be empty`)
}

const manifestUrl = new URL(manifestPath, origin)
const manifestResponse = await get(manifestUrl.href)
const manifest = await manifestResponse.json()
assert.equal(manifest.short_name, 'Bokamoso')
assert.equal(manifest.display, 'standalone')
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'Manifest must define app icons')

for (const icon of manifest.icons) {
  await get(new URL(icon.src, manifestUrl).href)
}

const serviceWorker = await get('/sw.js')
const serviceWorkerText = await serviceWorker.text()
assert.match(serviceWorkerText, /addEventListener\('fetch'/, 'Service worker must include its fetch handler')

console.log(`Production HTTP smoke test passed: HTML, ${moduleScripts.length} JS entry point(s), ${stylesheets.length} stylesheet(s), manifest, ${manifest.icons.length} icon(s), and service worker.`)
