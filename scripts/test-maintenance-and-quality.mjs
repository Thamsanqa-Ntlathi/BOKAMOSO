import assert from 'node:assert/strict'
import fs from 'node:fs'
import { compareSnapshots, promoteVerifiedBaseline, runMonitor } from './monitor-sources.mjs'

const first = await runMonitor({
  entries: [{ id: 'a', institution: 'Example University', url: 'https://example.ac.za/prospectus' }],
  baseline: {},
  fetcher: async () => ({ institution: 'Example University', kind: 'university-aps-evidence', status: 200, sha256: 'hash-one', checkedAt: '2026-12-27T00:00:00.000Z' }),
})
assert.equal(first.results[0].state, 'new-source-unreviewed')
const promoted = promoteVerifiedBaseline({}, first, ['https://example.ac.za/prospectus'], '2026-12-27T01:00:00.000Z')
assert.equal(promoted['https://example.ac.za/prospectus'].sha256, 'hash-one')
assert.equal(promoted['https://example.ac.za/prospectus'].institution, 'Example University', 'Approved snapshots retain institution identity for later removal audits')
const removed = compareSnapshots(promoted, {})
assert.equal(removed[0].state, 'removed-from-registry-needs-review')
assert.equal(removed[0].institution, 'Example University')
assert.equal(removed[0].priorHash, 'hash-one')
const removedReport = await runMonitor({ entries: [], baseline: promoted })
assert.equal(removedReport.summary['removed-from-registry-needs-review'], 1, 'A source removed from the registry must remain visible in the monitor report')

const unchanged = compareSnapshots(promoted, { 'https://example.ac.za/prospectus': { sha256: 'hash-one', status: 200 } })
assert.equal(unchanged[0].state, 'unchanged')
const changed = compareSnapshots(promoted, { 'https://example.ac.za/prospectus': { sha256: 'hash-two', status: 200 } })
assert.equal(changed[0].state, 'changed-needs-human-review')
const failed = compareSnapshots(promoted, { 'https://example.ac.za/prospectus': { error: 'timeout' } })
assert.equal(failed[0].state, 'fetch-error-needs-review')
const afterErrorPromotion = promoteVerifiedBaseline(promoted, { results: failed, records: { 'https://example.ac.za/prospectus': { error: 'timeout' } } }, ['https://example.ac.za/prospectus'])
assert.equal(afterErrorPromotion['https://example.ac.za/prospectus'].sha256, 'hash-one', 'Fetch failures never overwrite an approved baseline')
const promotedTwo = promoteVerifiedBaseline(promoted, { results: changed, records: { 'https://example.ac.za/prospectus': { sha256: 'hash-two', status: 200, checkedAt: '2026-12-28T00:00:00.000Z' } } }, ['https://example.ac.za/prospectus'])
assert.equal(promotedTwo['https://example.ac.za/prospectus'].history[0].sha256, 'hash-one', 'Manual promotion preserves historical hashes')

const registry = JSON.parse(fs.readFileSync('docs/research/source-registry.json', 'utf8'))
assert.ok(registry.entries.length >= 400)
assert.ok(registry.entries.every((entry) => entry.url.startsWith('https://')))
assert.equal(new Set(registry.entries.map((entry) => entry.url)).size, registry.entries.length)

const pendingApsSources = registry.entries.filter((entry) => entry.kind === 'university-aps-evidence')
const pendingInstitutions = new Set(pendingApsSources.map((entry) => entry.institution))
assert.deepEqual([...pendingInstitutions].sort(), ['MUT', 'SMU', 'SPU', 'UFH', 'UMP', 'UNIZULU', 'VUT'])
assert.ok(pendingApsSources.some((entry) => entry.institution === 'MUT' && entry.evidenceStatus === 'historical-prospectus' && entry.sourceYear === 2026))
assert.ok(pendingApsSources.some((entry) => entry.institution === 'VUT' && entry.evidenceStatus === '2027-senate-approved-faculty-prospectus' && entry.intakeYear === 2027))
assert.ok(pendingApsSources.some((entry) => entry.institution === 'UFH' && entry.evidenceStatus === '2027-development-calculator-copy'))
assert.ok(pendingApsSources.every((entry) => entry.methodStatus === 'pending' && entry.evidenceStatus), 'Each APS evidence URL must retain institution and source-scope metadata')
assert.ok(pendingApsSources.some((entry) => entry.id === 'unizulu-education-undergraduate-current' && entry.evidenceStatus === 'live-undated-faculty-aps-rule' && entry.intakeYear === undefined))
assert.ok(pendingApsSources.some((entry) => entry.id === 'unizulu-education-degrees-offered-current' && entry.sourceYear === undefined))
const mutGeneral = pendingApsSources.find((entry) => entry.id === 'mut-admissions-requirements')
const umpBed = pendingApsSources.find((entry) => entry.id === 'ump-bed-foundation-phase')
const spuIndex = pendingApsSources.find((entry) => entry.id === 'spu-prospectus-index-latest-link')
const smuProspectusHub = pendingApsSources.find((entry) => entry.id === 'smu-undergraduate-hub-2026-2027')
assert.equal(mutGeneral.intakeYear, undefined, 'An undated live MUT page must not be labelled as 2027')
assert.equal(umpBed.intakeYear, undefined, 'An undated programme-specific UMP page must not be labelled as 2027')
assert.equal(spuIndex.intakeYear, undefined, 'A page titled Prospectus 2026 with an inaccessible latest-link target must not be labelled as a verified 2027 prospectus')
assert.equal(smuProspectusHub.intakeYear, 2027, 'The SMU official prospectus index explicitly labels the 2026/2027 prospectus')

console.log('Research monitoring checks passed: new/unchanged/changed/error states, failure protection, explicit-only baseline promotion and historical snapshot retention across a 400+ official URL registry.')
