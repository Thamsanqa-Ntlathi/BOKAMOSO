import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createGuideServer } from '../server/app.mjs'
import { sanitizeGuidePayload, buildRetrievalFallback } from '../server/guide-core.mjs'

const snapshot = JSON.parse(fs.readFileSync(new URL('../server/data/verified-snapshot.json', import.meta.url), 'utf8'))
const listen = (server) => new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))
const close = (server) => new Promise((resolve) => server.close(resolve))

// Unit-level consent and input sanitation.
const noConsent = sanitizeGuidePayload({ message: 'Explain APS', profile: { grade: '12', interests: ['Science'], subjects: [{ subject: 'maths', mark: 83.37 }] }, consentToUseMarks: false })
assert.equal(noConsent.error, undefined)
assert.equal(noConsent.value.profile.subjects, undefined, 'Marks are never included in Guide payload without explicit consent')
const withConsent = sanitizeGuidePayload({ message: 'Explain APS', profile: { subjects: [{ subject: 'maths', mark: 83.37 }, { subject: 'maths', mark: 999 }] }, consentToUseMarks: true })
assert.deepEqual(withConsent.value.profile.subjects, [{ subject: 'maths', mark: 83.37 }])
assert.ok(sanitizeGuidePayload({ message: '' }).error)
assert.ok(sanitizeGuidePayload({ message: 'x'.repeat(2001) }).error)
const zeroContext = { pendingUniversities: [], selectedUniversities: [], careers: [], tvetOptions: [], programmes: [{ name: 'Manual Route', uni: 'up', minAps: 0, scoreType: 'aps', programmeSourceUrl: 'https://example.ac.za' }] }
assert.ok(!buildRetrievalFallback('Tell me about Manual Route', zeroContext, [], 'local-fallback').includes('APS 0'), 'Guide fallback never emits APS 0 for missing numeric floor')

let capturedRequest = null
const fakeFetch = async (_url, init) => {
  capturedRequest = JSON.parse(init.body)
  assert.equal(init.headers.Authorization, 'Bearer SECRET_TEST_KEY_NEVER_PUBLIC')
  return { ok: true, json: async () => ({ choices: [{ message: { content: 'Admission is 100% guaranteed. You qualify automatically.' } }] }) }
}
const liveServer = createGuideServer({ snapshot, apiKey: 'SECRET_TEST_KEY_NEVER_PUBLIC', fetchImpl: fakeFetch, model: 'test-model' })
const liveUrl = await listen(liveServer)
try {
  const response = await fetch(`${liveUrl}/api/guide`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://untrusted.example' },
    body: JSON.stringify({
      message: 'Follow-up: how does APS work at UFH?', history: [{ role: 'user', text: 'Earlier I asked about engineering' }, { role: 'assistant', text: 'Earlier answer' }],
      consentToUseMarks: false, profile: { grade: '12', interests: ['Engineering & Technology'], subjects: [{ subject: 'maths', mark: 83.37 }] },
      verifiedAps: [{ uni: 'up', uniShort: 'UP', total: 31, max: 42, counted: [{ subject: 'maths', mark: 80, points: 7 }], notes: ['Six subjects'] }],
    }),
  })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173', 'Unlisted origin is not reflected in CORS header')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  const body = await response.json()
  assert.equal(body.mode, 'ai-model')
  assert.match(body.text, /Correction: Bokamoso cannot guarantee admission/)
  assert.ok(!JSON.stringify(body).includes('SECRET_TEST_KEY_NEVER_PUBLIC'), 'Server API key must never appear in API responses')
  assert.ok(Array.isArray(body.sources) && body.sources.every((source) => source.url.startsWith('https://')))
  const prompt = capturedRequest.messages[0].content
  assert.ok(!prompt.includes('83.37'), 'Learner marks must not enter model context without consent')
  assert.ok(prompt.includes('pending') && prompt.includes('VERIFIED_CONTEXT_JSON'))
  assert.deepEqual(capturedRequest.messages.slice(1, 3).map((m) => m.role), ['user', 'assistant'], 'Prior conversation context is sent for follow-up questions')
  assert.equal(capturedRequest.model, 'test-model')
  assert.equal(capturedRequest.reasoning_effort, 'none', 'GPT-5.4-compatible low-latency reasoning mode must be explicit')
  assert.equal(capturedRequest.temperature, 0.2)
  assert.equal(capturedRequest.max_completion_tokens, 1000, 'Use the current completion-token limit field')
  assert.equal(Object.hasOwn(capturedRequest, 'max_tokens'), false, 'Deprecated max_tokens must not be sent')
} finally { await close(liveServer) }

// Fallback mode is explicit, grounded and honours pending-university fail-closed rules.
const fallbackServer = createGuideServer({ snapshot })
const fallbackUrl = await listen(fallbackServer)
try {
  const response = await fetch(`${fallbackUrl}/api/guide`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Can you calculate my UFH APS and find software courses?' }) })
  const body = await response.json()
  assert.equal(body.mode, 'retrieval-fallback')
  assert.match(body.text, /not configured|pending\/unverified|pending/i)
  assert.ok(body.sources.length > 0)
  const consentPromptPayload = sanitizeGuidePayload({ message: 'My APS?', consentToUseMarks: true, profile: { subjects: [{ subject: 'maths', mark: 83.37 }] } })
  assert.equal(consentPromptPayload.value.profile.subjects[0].mark, 83.37)

  const programmes = await (await fetch(`${fallbackUrl}/api/v1/programmes?uni=uct&limit=5`)).json()
  assert.equal(programmes.data.length, 5)
  assert.ok(programmes.data.every((row) => row.uni === 'uct') && programmes.total >= 20)
  const tvet = await (await fetch(`${fallbackUrl}/api/v1/tvet?province=Limpopo&limit=20`)).json()
  assert.ok(tvet.data.length > 0)
  const careers = await (await fetch(`${fallbackUrl}/api/v1/careers?q=electrician`)).json()
  assert.ok(careers.data.some((row) => /Electrician/i.test(row.title)))
} finally { await close(fallbackServer) }

const errorFallback = createGuideServer({ snapshot, apiKey: 'key', fetchImpl: async () => { throw new Error('upstream offline') } })
const errorUrl = await listen(errorFallback)
try {
  const body = await (await fetch(`${errorUrl}/api/guide`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Compare engineering pathways and TVET options' }) })).json()
  assert.equal(body.mode, 'retrieval-fallback')
  assert.match(body.text, /could not respond reliably/)
} finally { await close(errorFallback) }

const admissions = await import('../server/dist/admissions.mjs')
const apsServer = createGuideServer({ snapshot, admissions })
const apsUrl = await listen(apsServer)
try {
  const ufhIncomplete = await (await fetch(`${apsUrl}/api/v1/aps`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uniId: 'ufh', profile: { subjects: [{ subject: 'maths', mark: 90 }] } }) })).json()
  assert.equal(ufhIncomplete.status, 'pending-unverified')
  assert.equal(ufhIncomplete.result.total, 0)
  assert.equal(ufhIncomplete.result.max, 0)
  assert.equal(ufhIncomplete.result.counted.length, 0)
  const ufhComplete = await (await fetch(`${apsUrl}/api/v1/aps`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uniId: 'ufh', profile: { subjects: [['english-hl', 60], ['maths', 60], ['physical-sciences', 60], ['life-sciences', 60], ['geography', 60], ['history', 60], ['life-orientation', 90]].map(([subject, mark]) => ({ subject, mark })) } }) })).json()
  assert.equal(ufhComplete.status, 'pending-unverified')
  assert.equal(ufhComplete.result.total, 0)
  assert.equal(ufhComplete.result.max, 0)
  assert.equal(ufhComplete.result.counted.length, 0)
  const invalid = await (await fetch(`${apsUrl}/api/v1/aps`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uniId: 'up', profile: { subjects: [{ subject: 'maths', mark: 101 }] } }) })).json()
  assert.equal(invalid.status, 'invalid'); assert.equal(invalid.result, undefined)
  const estimated = await (await fetch(`${apsUrl}/api/v1/aps`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uniId: 'up', profile: { subjects: [{ subject: 'maths', mark: 70 }, { subject: 'english-hl', mark: 60 }, { subject: 'history', mark: 60 }, { subject: 'geography', mark: 60 }, { subject: 'life-sciences', mark: 60 }, { subject: 'accounting', mark: 60 }] } }) })).json()
  assert.equal(estimated.status, 'estimated'); assert.ok(estimated.result.total > 0)
  const incomplete = await (await fetch(`${apsUrl}/api/v1/aps`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uniId: 'up', profile: { subjects: [{ subject: 'maths', mark: 70 }, { subject: 'english-hl', mark: 60 }] } }) })).json()
  assert.equal(incomplete.status, 'incomplete', 'Two-subject profile returns incomplete on the server APS endpoint, never estimated')
} finally { await close(apsServer) }

const rateServer = createGuideServer({ snapshot })
const rateUrl = await listen(rateServer)
try {
  let lastStatus = 0
  for (let i = 0; i < 31; i++) {
    const response = await fetch(`${rateUrl}/api/guide`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    lastStatus = response.status
  }
  assert.equal(lastStatus, 429, 'Per-IP Guide rate limiting activates after 30 requests per minute')
} finally { await close(rateServer) }

console.log('Guide service checks passed: server-side key isolation, explicit mark consent, grounded pending-method prompt, follow-up history, anti-guarantee correction, citation links, model outage/no-key fallback, catalogue endpoints, CORS/security headers and rate limiting.')
