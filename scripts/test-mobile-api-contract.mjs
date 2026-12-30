import assert from 'node:assert/strict'
import fs from 'node:fs'
import { build } from 'esbuild'
import { createGuideServer } from '../server/app.mjs'

const snapshot = JSON.parse(fs.readFileSync(new URL('../server/data/verified-snapshot.json', import.meta.url), 'utf8'))
const admissions = await import('../server/dist/admissions.mjs')
const server = createGuideServer({ snapshot, admissions, apiKey: 'MOBILE_CONTRACT_SECRET', fetchImpl: async (url, init) => {
  assert.ok(url.endsWith('/responses'), 'Mobile Guide contract must exercise the Responses API')
  const body = JSON.parse(init.body)
  globalThis.__lastModelPrompt = body.instructions + '\n' + JSON.stringify(body.input)
  return { ok: true, json: async () => ({ output_text: 'Here is a grounded explanation based on the supplied verified context.' }) }
} })
const baseUrl = await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))

try {
  const bundled = await build({ entryPoints: ['mobile/shared/src/core.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
  const core = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`)

  const postAps = async (uniId, rows) => {
    const response = await fetch(`${baseUrl}/api/v1/aps`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uniId, profile: { grade: '12', subjects: rows } }),
    })
    assert.equal(response.status, 200)
    return response.json()
  }

  // Mobile client marks -> server engine round-trip for complete, incomplete and invalid profiles.
  const completeLearner = { grade: '12', targetUniversity: 'up', interests: [], subjects: [
    { subject: 'english-hl', mark: '70' }, { subject: 'maths', mark: '70' }, { subject: 'history', mark: '60' },
    { subject: 'geography', mark: '60' }, { subject: 'life-sciences', mark: '60' }, { subject: 'accounting', mark: '60' },
  ] }
  const converted = core.learnerForAps(completeLearner)
  assert.ok(!('error' in converted))
  const goodPayload = await postAps(completeLearner.targetUniversity, converted.subjects)
  assert.equal(goodPayload.status, 'estimated')
  const goodView = core.mapServerApsResponse('up', goodPayload)
  assert.equal(goodView.numericScore, goodPayload.result.total)
  assert.ok(goodView.max > 0 && goodView.counted.length === 6)

  const partialPayload = await postAps('up', [{ subject: 'maths', mark: 80 }, { subject: 'english-hl', mark: 80 }])
  assert.equal(partialPayload.status, 'incomplete')
  const partialView = core.mapServerApsResponse('up', partialPayload)
  assert.equal(partialView.numericScore, null, 'Partial server profile never displays an institutional APS number on mobile')
  assert.equal(partialView.totalDisplay, '—')
  assert.match(partialView.statusLabel, /Incomplete/)

  const ufhMissingLoPayload = await postAps('ufh', converted.subjects)
  assert.equal(ufhMissingLoPayload.status, 'incomplete')
  const ufhMissingLoView = core.mapServerApsResponse('ufh', ufhMissingLoPayload)
  assert.equal(ufhMissingLoView.numericScore, null, 'Incomplete UFH profile without Life Orientation never displays numeric score on mobile')
  const ufhCompletePayload = await postAps('ufh', [...converted.subjects, { subject: 'life-orientation', mark: 90 }])
  assert.equal(ufhCompletePayload.status, 'estimated')
  const ufhCompleteView = core.mapServerApsResponse('ufh', ufhCompletePayload)
  assert.equal(ufhCompleteView.numericScore, 36, 'UFH 32 non-LO points plus LO capped at 4 must display as 36 on mobile')
  assert.equal(ufhCompleteView.max, 52)

  const invalidPayload = await postAps('up', [{ subject: 'maths', mark: 101 }])
  assert.equal(invalidPayload.status, 'invalid')
  assert.equal(core.mapServerApsResponse('up', invalidPayload).numericScore, null)
  const unknownView = core.mapServerApsResponse('unknown-uni', { status: 'estimated', result: { total: 40, max: 42 } })
  assert.ok(unknownView.numericScore !== null || unknownView.status === 'estimated')

  // Guide mobile contract: consent off excludes marks from AI prompt; consent on includes only valid marks.
  const guideAsk = async (consentToUseMarks) => {
    const response = await fetch(`${baseUrl}/api/guide`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Explain my APS options and TVET alternatives',
        history: [{ role: 'user', text: 'Earlier I entered 83.25% in Mathematics' }, { role: 'assistant', text: 'Earlier reply' }],
        consentToUseMarks,
        profile: { grade: '12', interests: ['IT & Computers'], subjects: consentToUseMarks ? [{ subject: 'maths', mark: 83.25 }] : [] },
        selectedUniversityIds: consentToUseMarks ? ['up'] : [],
        verifiedAps: consentToUseMarks ? [{ uni: 'up', total: 999, max: 999, counted: [] }] : [],
      }),
    })
    assert.equal(response.status, 200)
    return core.mapServerGuideResponse(await response.json())
  }
  const noConsentReply = await guideAsk(false)
  assert.equal(noConsentReply.mode, 'ai-model')
  assert.ok(!globalThis.__lastModelPrompt.includes('83.25'), 'Mobile marks must not reach model prompt without consent')
  assert.ok(!globalThis.__lastModelPrompt.includes('"grade":"12"'), 'Mobile saved grade must not reach model prompt without consent')
  assert.ok(noConsentReply.sources.every((s) => s.url.startsWith('https://')))
  const withConsentReply = await guideAsk(true)
  assert.ok(globalThis.__lastModelPrompt.includes('83.25'), 'Mobile marks with explicit consent can ground the AI explanation')
  assert.ok(!globalThis.__lastModelPrompt.includes('"total":999'), 'Mobile client APS totals are never trusted')
  assert.match(withConsentReply.text, /grounded explanation/)

  // TVET status filtering contract used by mobile filters.
  const nonDiscovery = await (await fetch(`${baseUrl}/api/v1/tvet?status=non-discovery&limit=100`)).json()
  assert.ok(nonDiscovery.data.length > 0 && nonDiscovery.data.every((row) => row.listingStatus !== 'discovery-lead'))
  const leads = await (await fetch(`${baseUrl}/api/v1/tvet?status=discovery-lead&limit=100`)).json()
  assert.ok(leads.data.every((row) => row.listingStatus === 'discovery-lead'))
  const historical = await (await fetch(`${baseUrl}/api/v1/tvet?status=historical-listing&limit=50`)).json()
  assert.ok(historical.data.every((row) => row.listingStatus === 'historical-listing'))

  // Pure mobile helpers and privacy defaults.
  const local = core.computeMobileAps([
    { subject: 'maths', mark: '100' }, { subject: 'life-orientation', mark: '100' },
    { subject: 'english-hl', mark: '0' }, { subject: 'history', mark: '50' },
    { subject: 'accounting', mark: '50' }, { subject: 'geography', mark: '50' },
  ])
  assert.equal(local.max, 42)
  assert.ok(!local.counted.some((row) => row.subject === 'life-orientation'))
  const sevenRows = [...completeLearner.subjects, { subject: 'business-studies', mark: '65' }]
  const nscNoLoit = core.buildNscProjection(sevenRows, '')
  assert.equal(nscNoLoit.validation, 'review-required')
  const nscWithLoit = core.buildNscProjection(sevenRows, 'english-hl')
  assert.equal(nscWithLoit.validation, 'valid')
  const compared = core.compareOffers([{ id: 'a', name: 'Route A', minAps: 0 }, { id: 'b', name: 'Route B', scoreType: 'not-calculated' }])
  assert.ok(compared.every((row) => !row.thresholdLabel.includes('APS 0')), 'Mobile comparison never displays APS 0')
  assert.match(core.mapServerGuideResponse({}).text, /no text/i)

  // Unified mobile directory and programme filter endpoints.
  const collegesRes = await fetch(`${baseUrl}/api/v1/tvet-colleges?province=Gauteng&limit=100`)
  assert.equal(collegesRes.status, 200)
  const collegesBody = await collegesRes.json()
  assert.ok(Array.isArray(collegesBody.data) && collegesBody.data.length > 0, 'TVET colleges directory returns province-filtered rows')
  assert.ok(collegesBody.data.every((row) => row.province === 'Gauteng' && typeof row.name === 'string'), 'Every returned college belongs to the requested province')

  const gpProgRes = await fetch(`${baseUrl}/api/v1/programmes?province=Gauteng&limit=100`)
  assert.equal(gpProgRes.status, 200)
  const gpProgBody = await gpProgRes.json()
  assert.ok(Array.isArray(gpProgBody.data) && gpProgBody.data.length > 0, 'Programme province filter returns Gauteng courses')
  const gpUniIds = new Set(snapshot.universities.filter((u) => u.province === 'Gauteng').map((u) => u.id))
  assert.ok(gpProgBody.data.every((row) => gpUniIds.has(row.uni)), 'Programme province filter resolves university provinces correctly')

  console.log('Mobile API contract checks passed: TVET college directory and programme province filters, live /api/v1/aps complete/incomplete/invalid mapping, Guide consent boundary and source citations, TVET status filters, local reference/NSC/projection/comparison fail-closed rules.')
} finally {
  await new Promise((resolve) => server.close(resolve))
}
