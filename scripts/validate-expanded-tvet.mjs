import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})

try {
  const data = await server.ssrLoadModule('/src/data/tvetExpanded.ts')
  const { ALL_TVET_OFFERINGS, TVET_COLLEGES, getTvetCatalogueSummary } = data
  const canonicalNames = new Set(TVET_COLLEGES.map((college) => college.name))
  const ids = new Set()
  const collegeNames = new Set(ALL_TVET_OFFERINGS.map((offering) => offering.college))

  for (const offering of ALL_TVET_OFFERINGS) {
    assert.ok(!ids.has(offering.id), `Duplicate combined TVET ID: ${offering.id}`)
    ids.add(offering.id)
    assert.ok(canonicalNames.has(offering.college), `Unknown TVET college: ${offering.college}`)
    assert.ok(offering.programme?.trim(), `Missing programme title on ${offering.id}`)
    assert.ok(['NC(V)', 'NATED / Report 191', 'Occupational qualification'].includes(offering.system), `Bad route system on ${offering.id}`)
    assert.ok(typeof offering.levelLabel === 'string' && offering.levelLabel.trim().length >= 6, `Missing level detail on ${offering.id}`)
    assert.ok(offering.sourceUrl?.startsWith('https://'), `Non-HTTPS source on ${offering.id}`)
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(offering.sourceCheckedAt), `Invalid source check date on ${offering.id}`)
    const checked = new Date(`${offering.sourceCheckedAt}T00:00:00Z`)
    assert.ok(!Number.isNaN(checked.getTime()) && checked.toISOString().startsWith(offering.sourceCheckedAt), `Impossible source date on ${offering.id}`)
    assert.ok(!offering.campus || offering.campus.trim().length > 0, `Blank campus on ${offering.id}`)
    assert.ok(Boolean(offering.statusNote) === Boolean(offering.statusSourceUrl), `Unpaired status note/source on ${offering.id}`)
    if (offering.statusNote) assert.ok(offering.statusNote.length >= 60 && offering.statusSourceUrl.startsWith('https://'))
    assert.ok(['officially-listed', 'historical-listing', 'discovery-lead'].includes(offering.listingStatus ?? 'officially-listed'), `Invalid listing status on ${offering.id}`)
    assert.ok(['not-confirmed', 'closed', 'open'].includes(offering.intakeStatus ?? 'not-confirmed'), `Invalid intake status on ${offering.id}`)
    if (offering.listingStatus === 'discovery-lead') {
      assert.ok(offering.discoverySourceUrl?.startsWith('https://'), `Discovery lead ${offering.id} must show its non-official discovery source transparently`)
      assert.ok(offering.discoverySourceLabel, `Discovery lead ${offering.id} must label its discovery source`)
    }
    if (offering.intakeStatus === 'open') {
      assert.ok(offering.sourceYear && offering.statusNote, `Open-intake claim on ${offering.id} requires dated corroboration`)
    }
  }

  assert.equal(TVET_COLLEGES.length, 50)
  assert.equal(collegeNames.size, 50, 'Every public TVET college must have programme-level records or clearly labelled discovery leads')
  assert.ok(ALL_TVET_OFFERINGS.length > 3000, `Expected national combined catalogue, found ${ALL_TVET_OFFERINGS.length}`)
  const summary = getTvetCatalogueSummary()
  console.log(`Expanded TVET checks passed: ${summary.total} unique source-linked rows; ${summary.collegesRepresented}/50 colleges represented; ${summary.officialListingColleges} with current official-source listings; ${summary.historicalListings} older/profile rows; ${summary.discoveryLeads} explicitly badged discovery leads.`)
} finally {
  await server.close()
}
