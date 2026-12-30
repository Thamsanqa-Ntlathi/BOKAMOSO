import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import guideHandler from '../api/[...path].js'

const server = createServer(guideHandler)
const baseUrl = await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))

try {
  const health = await fetch(`${baseUrl}/api/health`)
  assert.equal(health.status, 200)
  const healthBody = await health.json()
  assert.equal(healthBody.ok, true)
  assert.ok(healthBody.dataRevision)

  const guide = await fetch(`${baseUrl}/api/guide`, {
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

  const aps = await fetch(`${baseUrl}/api/v1/aps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uniId: 'up', profile: { subjects: [{ subject: 'maths', mark: 80 }] } }),
  })
  assert.equal(aps.status, 200)
  const apsBody = await aps.json()
  assert.equal(apsBody.status, 'incomplete')

  console.log('Vercel API adapter checks passed: health route, POST Guide fallback, source payload, no secret exposure and shared APS endpoint.')
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
}
