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
  assert.equal(ufhMissingLoPayload.status, 'pending-unverified')
  const ufhMissingLoView = core.mapServerApsResponse('ufh', ufhMissingLoPayload)
  assert.equal(ufhMissingLoView.numericScore, null, 'A pending UFH method never displays a partial numeric score on mobile')
  assert.equal(ufhMissingLoView.totalDisplay, '—')
  assert.equal(ufhMissingLoView.max, 0)
  assert.equal(ufhMissingLoView.counted.length, 0)
  assert.match(ufhMissingLoView.statusLabel, /Not verified/)
  const ufhCompletePayload = await postAps('ufh', [...converted.subjects, { subject: 'life-orientation', mark: 90 }])
  assert.equal(ufhCompletePayload.status, 'pending-unverified')
  const ufhCompleteView = core.mapServerApsResponse('ufh', ufhCompletePayload)
  assert.equal(ufhCompleteView.numericScore, null, 'Even a complete UFH profile must remain unscored while the 2027 method is pending')
  assert.equal(ufhCompleteView.totalDisplay, '—')
  assert.equal(ufhCompleteView.max, 0)
  assert.equal(ufhCompleteView.counted.length, 0)
  assert.match(ufhCompleteView.statusLabel, /Not verified/)

  const invalidPayload = await postAps('up', [{ subject: 'maths', mark: 101 }])
  assert.equal(invalidPayload.status, 'invalid')
  assert.equal(core.mapServerApsResponse('up', invalidPayload).numericScore, null)
  const unknownView = core.mapServerApsResponse('unknown-uni', { status: 'estimated', result: { total: 40, max: 42, counted: [{ subject: 'maths', mark: 80, points: 7 }] } })
  assert.equal(unknownView.numericScore, null, 'Unknown university ids must never display a server-provided estimate')
  assert.equal(unknownView.totalDisplay, '—')
  assert.equal(unknownView.max, 0)
  assert.equal(unknownView.counted.length, 0, 'Untrusted counted-subject details must be hidden with an unknown university result')
  for (const invalidResult of [{ total: -1, max: 42 }, { total: 43, max: 42 }, { total: 40, max: 0 }, { total: 40, max: Number.POSITIVE_INFINITY }]) {
    const invalidView = core.mapServerApsResponse('up', { status: 'estimated', result: invalidResult })
    assert.equal(invalidView.numericScore, null, `Impossible score range must fail closed: ${JSON.stringify(invalidResult)}`)
    assert.equal(invalidView.totalDisplay, '—')
  }

  // Guide mobile contract: consent off excludes marks from AI prompt; consent on includes only valid marks.
  const guideAsk = async (consentToUseMarks) => {
    const response = await fetch(`${baseUrl}/api/guide`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Explain my APS options and TVET alternatives',
        history: [{ role: 'user', text: 'Earlier question' }, { role: 'assistant', text: 'Earlier reply' }],
        consentToUseMarks,
        profile: { grade: '12', interests: ['IT & Computers'], subjects: consentToUseMarks ? [{ subject: 'maths', mark: 83.25 }] : [] },
      }),
    })
    assert.equal(response.status, 200)
    return core.mapServerGuideResponse(await response.json())
  }
  const noConsentReply = await guideAsk(false)
  assert.equal(noConsentReply.mode, 'ai-model')
  assert.ok(!globalThis.__lastModelPrompt.includes('83.25'), 'Mobile marks must not reach model prompt without consent')
  assert.ok(noConsentReply.sources.every((s) => s.url.startsWith('https://')))
  const withConsentReply = await guideAsk(true)
  assert.ok(globalThis.__lastModelPrompt.includes('83.25'), 'Mobile marks with explicit consent can ground the AI explanation')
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

  console.log('Mobile API contract checks passed: live /api/v1/aps complete/incomplete/invalid mapping, Guide consent boundary and source citations, TVET status filters, local reference/NSC/projection/comparison fail-closed rules.')
} finally {
  await new Promise((resolve) => server.close(resolve))
}
