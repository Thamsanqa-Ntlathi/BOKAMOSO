import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import healthHandler from '../api/health.js'
import guideHandler from '../api/guide.js'
import apsHandler from '../api/v1/aps.js'
import universitiesHandler from '../api/v1/universities.js'
import programmesHandler from '../api/v1/programmes.js'
import tvetCollegesHandler from '../api/v1/tvet-colleges.js'
import tvetHandler from '../api/v1/tvet.js'
import careersHandler from '../api/v1/careers.js'

const handlers = new Map([
  ['/api/health', healthHandler],
  ['/api/guide', guideHandler],
  ['/api/v1/aps', apsHandler],
  ['/api/v1/universities', universitiesHandler],
  ['/api/v1/programmes', programmesHandler],
  ['/api/v1/tvet-colleges', tvetCollegesHandler],
  ['/api/v1/tvet', tvetHandler],
  ['/api/v1/careers', careersHandler],
])

const server = createServer((req, res) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname
  const handler = handlers.get(pathname)
  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Unknown API endpoint' }))
    return
  }
  handler(req, res)
})
const baseUrl = await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve('http://127.0.0.1:' + server.address().port)))

try {
  const health = await fetch(baseUrl + '/api/health')
  assert.equal(health.status, 200)
  const healthBody = await health.json()
  assert.equal(healthBody.ok, true)
  assert.ok(healthBody.dataRevision)

  const guide = await fetch(baseUrl + '/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Compare university and TVET pathways for electrical engineering.',
      consentToUseMarks: false,
    }),
  })
  assert.equal(guide.status, 200)
  const guideBody = await guide.json()
  assert.equal(guideBody.mode, 'retrieval-fallback')
  assert.ok(typeof guideBody.text === 'string' && guideBody.text.length > 40)
  assert.ok(Array.isArray(guideBody.sources))
  assert.ok(!JSON.stringify(guideBody).includes('AI_API_KEY'))

  for (const route of ['/api/v1/universities', '/api/v1/programmes', '/api/v1/tvet-colleges', '/api/v1/tvet', '/api/v1/careers']) {
    const response = await fetch(baseUrl + route + '?limit=2')
    assert.equal(response.status, 200, route + ' should resolve through its Vercel function')
    const body = await response.json()
    assert.ok(body.dataRevision)
    assert.equal(typeof body.total, 'number')
    assert.ok(Array.isArray(body.data))
    assert.ok(body.data.length <= 2)
  }

  const aps = await fetch(baseUrl + '/api/v1/aps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uniId: 'up', profile: { subjects: [{ subject: 'maths', mark: 80 }] } }),
  })
  assert.equal(aps.status, 200)
  const apsBody = await aps.json()
  assert.equal(apsBody.status, 'incomplete')

  console.log('Vercel API checks passed: health, Guide fallback, five nested catalogue endpoints, APS, query pagination and no secret exposure.')
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
}
