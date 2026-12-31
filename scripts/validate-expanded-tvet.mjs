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

  const umgungundlovu = ALL_TVET_OFFERINGS.filter((offering) =>
    offering.college === 'Umgungundlovu TVET College' && offering.listingStatus === 'officially-listed',
  )
  assert.equal(umgungundlovu.length, 36,
    'uMgungundlovu must expose the 36 programme rows currently listed on its official homepage and campus directory')
  assert.equal(umgungundlovu.filter((offering) => offering.system === 'NC(V)').length, 7,
    'uMgungundlovu must retain the seven campus-listed NC(V) routes')
  assert.equal(umgungundlovu.filter((offering) => offering.system === 'Occupational qualification').length, 29,
    'uMgungundlovu must retain the 29 occupational programme listings separately from NC(V)')
  assert.ok(umgungundlovu.every((offering) =>
    offering.sourceUrl === 'https://www.utvet.co.za/' &&
    offering.sourceCheckedAt === '2026-12-31' &&
    offering.sourceYear === undefined &&
    offering.intakeStatus !== 'open',
  ), 'uMgungundlovu records must use the current official source, preserve the check date, avoid an inferred source year, and make no open-intake claim')
  assert.ok(umgungundlovu.some((offering) =>
    offering.programme === 'Civil Engineering' && offering.campus === 'Edendale Campus' &&
    offering.levelLabel === 'NQF Level 2' && offering.entryRequirements?.includes('Grade 9'),
  ), 'uMgungundlovu Edendale Civil Engineering must retain its campus, level and published Grade 9 entry')
  assert.ok(umgungundlovu.some((offering) =>
    offering.programme === 'Civil Engineering' && offering.campus === 'Greytown Campus',
  ), 'uMgungundlovu Greytown Civil Engineering must remain a separate campus route')
  assert.ok(umgungundlovu.some((offering) =>
    offering.programme === 'Mechatronics' && offering.campus === 'Msinga Campus',
  ), 'uMgungundlovu Mechatronics must retain its Msinga campus')
  const umgungundlovuHealthSafety = umgungundlovu.find((offering) =>
    offering.programme === 'Occupational Certificate: Health & Safety',
  )
  assert.equal(umgungundlovuHealthSafety?.intakeStatus, 'closed',
    'The expired November 2026 Health and Safety application notice must not appear open')
  assert.ok(umgungundlovuHealthSafety?.statusNote?.includes('12–20 November 2026'),
    'The expired Health and Safety notice must retain its published dates')
  const umgungundlovuElectrician = umgungundlovu.find((offering) =>
    offering.programme === 'Occupational Certificate: Electrician',
  )
  assert.ok(umgungundlovuElectrician?.levelLabel.includes('NQF Level 5') &&
    umgungundlovuElectrician.statusNote?.includes('NQF Level 4'),
    'The conflicting generic and campus-specific Electrician levels must remain visible for confirmation')
  const umgungundlovuNatedLeads = ALL_TVET_OFFERINGS.filter((offering) =>
    offering.college === 'Umgungundlovu TVET College' &&
    offering.system === 'NATED / Report 191' &&
    offering.listingStatus === 'discovery-lead',
  )
  assert.equal(umgungundlovuNatedLeads.length, 6,
    'The six older uMgungundlovu NATED routes must remain discovery leads, not current official listings')
  assert.ok(umgungundlovuNatedLeads.every((offering) =>
    offering.intakeStatus === 'closed' &&
    offering.statusNote?.includes('No New Intakes for 2027') &&
    offering.statusSourceUrl === 'https://www.utvet.co.za/',
  ), 'The official no-new-NATED-intakes notice must be attached to all six older NATED leads')

  const summary = getTvetCatalogueSummary()
  assert.equal(summary.total, 3138, 'The combined TVET catalogue must include the 32 newly added uMgungundlovu rows')
  assert.equal(summary.officialListingColleges, 46, 'Current official programme listings must now cover 46 public colleges')
  assert.equal(summary.discoveryLeads, 22, 'Four uMgungundlovu discovery leads have been promoted to official campus listings')
  console.log(`Expanded TVET checks passed: ${summary.total} unique source-linked rows; ${summary.collegesRepresented}/50 colleges represented; ${summary.officialListingColleges} with current official-source listings; ${summary.historicalListings} older/profile rows; ${summary.discoveryLeads} explicitly badged discovery leads.`)
} finally {
  await server.close()
}
