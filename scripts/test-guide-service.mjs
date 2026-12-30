import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createGuideServer } from '../server/app.mjs'
import { sanitizeGuidePayload, buildRetrievalFallback, executeGuideTool } from '../server/guide-core.mjs'

const snapshot = JSON.parse(fs.readFileSync(new URL('../server/data/verified-snapshot.json', import.meta.url), 'utf8'))

// The static GitHub Pages app loads public runtime URL configuration before React.
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const runtimeConfig = fs.readFileSync(new URL('../public/guide-config.js', import.meta.url), 'utf8')
const guideClient = fs.readFileSync(new URL('../src/lib/guideService.ts', import.meta.url), 'utf8')
assert.ok(html.indexOf('guide-config.js') >= 0 && html.indexOf('guide-config.js') < html.indexOf('type="module"'), 'Runtime API config must load before the React client')
assert.match(runtimeConfig, /guideApiUrl/)
assert.doesNotMatch(runtimeConfig, /(?:AI_API_KEY|OPENAI_API_KEY)\s*[:=]\s*['"][^'"]+['"]|Authorization\s*:\s*['"]Bearer\s+/i, 'Public runtime config must never contain credentials')
assert.match(guideClient, /BOKAMOSO_CONFIG/, 'Guide client must support runtime API configuration')
assert.match(guideClient, /VITE_GUIDE_API_URL/, 'Guide client must retain build-time configuration support')
const listen = (server) => new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))
const close = (server) => new Promise((resolve) => server.close(resolve))

// Unit-level consent and input sanitation.
const noConsent = sanitizeGuidePayload({ message: 'Explain APS', profile: { grade: '12', interests: ['Science'], subjects: [{ subject: 'maths', mark: 83.37 }] }, consentToUseMarks: false })
assert.equal(noConsent.error, undefined)
assert.equal(noConsent.value.profile.subjects, undefined, 'Marks are never included in Guide payload without explicit consent')
const withConsent = sanitizeGuidePayload({ message: 'Explain APS', profile: { subjects: [{ subject: 'maths', mark: 83.37 }, { subject: 'maths', mark: 999 }] }, consentToUseMarks: true })
assert.deepEqual(withConsent.value.profile.subjects, [{ subject: 'maths', mark: 83.37 }])
assert.deepEqual(noConsent.value.profile.interests, [], 'Stored interests must be stripped without explicit consent')
assert.deepEqual(noConsent.value.verifiedAps, [], 'Precomputed APS results must be stripped without explicit consent')
const consentedContext = sanitizeGuidePayload({ message: 'Guide me', consentToUseMarks: true, profile: { interests: ['Engineering & Technology'] }, verifiedAps: [{ uni: 'up', total: 20, max: 42, counted: [] }] })
assert.deepEqual(consentedContext.value.profile.interests, ['Engineering & Technology'])
assert.equal(consentedContext.value.verifiedAps.length, 1)
assert.ok(sanitizeGuidePayload({ message: '' }).error)
assert.ok(sanitizeGuidePayload({ message: 'x'.repeat(2001) }).error)
const zeroContext = { pendingUniversities: [], selectedUniversities: [], careers: [], tvetOptions: [], programmes: [{ name: 'Manual Route', uni: 'up', minAps: 0, scoreType: 'aps', programmeSourceUrl: 'https://example.ac.za' }] }
assert.ok(!buildRetrievalFallback('Tell me about Manual Route', zeroContext, [], 'local-fallback').includes('APS 0'), 'Guide fallback never emits APS 0 for missing numeric floor')


let capturedRequests = []
const fakeFetch = async (url, init) => {
  assert.ok(url.endsWith('/responses'), 'Guide must use the OpenAI Responses API')
  assert.equal(init.headers.Authorization, 'Bearer SECRET_TEST_KEY_NEVER_PUBLIC')
  const payload = JSON.parse(init.body)
  capturedRequests.push(payload)
  if (capturedRequests.length === 1) {
    return {
      ok: true,
      json: async () => ({
        id: 'resp_tool_request',
        output: [
          { type: 'function_call', call_id: 'call_programmes', name: 'search_university_programmes', arguments: JSON.stringify({ query: 'electrical engineering', university: '', limit: 3 }) },
          { type: 'function_call', call_id: 'call_ufh', name: 'get_university_admission_method', arguments: JSON.stringify({ university: 'UFH' }) },
        ],
      }),
    }
  }
  const toolOutputs = payload.input.filter((item) => item.type === 'function_call_output')
  assert.equal(toolOutputs.length, 2, 'The model must receive outputs from both read-only retrieval tools')
  assert.ok(toolOutputs.some((item) => item.call_id === 'call_ufh' && /pending\/unverified/.test(item.output)), 'UFH tool output must preserve its pending/unscored state')
  assert.ok(toolOutputs.some((item) => item.call_id === 'call_programmes' && /electrical/i.test(item.output)), 'Programme tool output must include matching source-backed routes')
  return {
    ok: true,
    json: async () => ({
      id: 'resp_final',
      output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Admission is 100% guaranteed. You qualify automatically.' }] }],
    }),
  }
}
const liveServer = createGuideServer({ snapshot, apiKey: 'SECRET_TEST_KEY_NEVER_PUBLIC', fetchImpl: fakeFetch, model: 'test-model' })
const liveUrl = await listen(liveServer)
try {
  const response = await fetch(liveUrl + '/api/guide', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://untrusted.example' },
    body: JSON.stringify({
      message: 'Compare electrical engineering and explain UFH APS.', history: [{ role: 'user', text: 'Earlier I asked about engineering' }, { role: 'assistant', text: 'Earlier answer' }],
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
  assert.equal(body.model, 'test-model')
  assert.equal(body.toolsUsed, 2)
  assert.ok(!JSON.stringify(body).includes('SECRET_TEST_KEY_NEVER_PUBLIC'), 'Server API key must never appear in API responses')
  assert.ok(Array.isArray(body.sources) && body.sources.every((source) => source.url.startsWith('https://')))
  assert.equal(capturedRequests.length, 2, 'Responses tool calling must complete a tool round and a final-answer round')
  const firstRequest = capturedRequests[0]
  assert.ok(firstRequest.instructions.includes('pending') && firstRequest.instructions.includes('VERIFIED_CONTEXT_JSON'))
  assert.ok(!JSON.stringify(firstRequest).includes('83.37'), 'Marks, interests and precomputed APS must not enter model context without consent')
  assert.deepEqual(firstRequest.input.slice(0, 2).map((row) => row.role), ['user', 'assistant'], 'Prior conversation context is preserved for follow-up questions')
  assert.equal(firstRequest.model, 'test-model')
  assert.equal(firstRequest.reasoning.effort, 'low')
  assert.equal(firstRequest.max_output_tokens, 1000)
  assert.equal(firstRequest.store, false, 'Responses API storage is disabled for Guide requests')
  assert.equal(Object.hasOwn(firstRequest, 'messages'), false, 'Responses requests use input items, not Chat Completions messages')
  assert.deepEqual(firstRequest.tools.map((tool) => tool.name), ['search_university_programmes', 'search_tvet_routes', 'search_careers', 'get_university_admission_method'])
  assert.ok(firstRequest.tools.every((tool) => tool.strict && tool.parameters.additionalProperties === false), 'Every Guide function uses a strict, closed JSON schema')
  assert.ok(body.sources.some((source) => /\.ac\.za/.test(source.url)), 'Tool-discovered official sources are returned with the model answer')
} finally { await close(liveServer) }

// Read-only tool boundaries and catalogue status are covered without a live model.
const pendingMethod = executeGuideTool('get_university_admission_method', { university: 'UFH' }, snapshot)
assert.match(pendingMethod.result.methodStatus, /pending\/unverified/)
assert.equal(pendingMethod.result.maximum, 0)
const tvetLookup = executeGuideTool('search_tvet_routes', { query: 'electrical', province: '', system: '', limit: 4 }, snapshot)
assert.ok(tvetLookup.result.results.every((row) => row.listingStatus !== 'discovery-lead'), 'TVET tool must never promote discovery-only records')
const careerLookup = executeGuideTool('search_careers', { query: 'electrician', limit: 4 }, snapshot)
assert.ok(careerLookup.result.results.length > 0, 'Career search tool should retrieve a related career profile')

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
