import { useMemo, useState } from 'react'
import type { TvetCollegeOffering } from '@/types'
import { TVET_COLLEGES, TVET_SOURCE_URL, TVET_COLLEGE_DIRECTORY_SOURCE_URL, programmesForCollege } from '@/data/tvet'
import { allOfferingsForCollege, searchAllCollegeOfferings, getTvetCatalogueSummary } from '@/data/tvetExpanded'

function formatCollegeSourceDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

interface TvetSectionProps {
  savedOfferingIds?: string[]
  savedColleges?: string[]
  onToggleSaveOffering?: (offering: TvetCollegeOffering) => void
  onToggleSaveCollege?: (collegeName: string) => void
}

function offeringBadge(offering: TvetCollegeOffering) {
  const status = offering.listingStatus ?? 'officially-listed'
  if (status === 'discovery-lead') return { text: 'Unverified discovery lead', bg: 'rgba(220,228,240,0.9)', fg: 'var(--ok-coral)' }
  if (status === 'historical-listing') return { text: 'Older / profile source — confirm currency', bg: 'rgba(220,228,240,0.95)', fg: 'var(--ok-ink)' }
  return { text: 'Found on official source', bg: 'rgba(199,213,234,0.7)', fg: 'var(--ok-teal-deep)' }
}

function TvetOfferingCard({
  offering, saved, onToggleSave,
}: {
  offering: TvetCollegeOffering
  saved: boolean
  onToggleSave?: () => void
}) {
  const badge = offeringBadge(offering)
  return (
    <article className="rounded-xl border bg-white/85 p-4 text-xs" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-semibold text-sm">{offering.programme}</p>
        <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ background: badge.bg, color: badge.fg }}>{badge.text}</span>
      </div>
      <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>
        {offering.college} · {offering.system} · {offering.levelLabel}
        {offering.campus ? ` · ${offering.campus}` : ''}
      </p>
      <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>
        Intake: {offering.intakeStatus === 'closed' ? 'source explicitly states closed' : 'not confirmed by this listing'}
        {offering.sourceYear ? ` · Source edition ${offering.sourceYear}` : ''}
        {offering.durationLabel ? ` · Duration: ${offering.durationLabel}` : ''}
      </p>
      {offering.entryRequirements && (
        <p className="mt-2 leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>Entry information: {offering.entryRequirements}</p>
      )}
      {offering.statusNote && (
        <div role="note" className="mt-2 rounded-lg border p-2.5 leading-relaxed" style={{ borderColor: 'rgba(113,141,185,0.45)', background: 'rgba(220,228,240,0.9)' }}>
          <p className="font-semibold">Important transition / availability note</p>
          <p className="mt-1">{offering.statusNote}</p>
        </div>
      )}
      <p className="mt-2" style={{ color: 'var(--ok-ink-soft)' }}>Source checked: {formatCollegeSourceDate(offering.sourceCheckedAt)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
          {offering.sourceLabel ?? 'View college source'} ↗
        </a>
        {offering.statusSourceUrl && <a href={offering.statusSourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>Transition source ↗</a>}
        {offering.discoverySourceUrl && <a href={offering.discoverySourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ok-coral)' }}>{offering.discoverySourceLabel ?? 'Discovery source'} ↗</a>}
        {onToggleSave && (
          <button type="button" onClick={onToggleSave} className="rounded-full border px-2.5 py-1 font-semibold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>
            {saved ? 'Saved ✓' : 'Save route'}
          </button>
        )}
      </div>
    </article>
  )
}

export default function TvetSection({ savedOfferingIds = [], savedColleges = [], onToggleSaveOffering, onToggleSaveCollege }: TvetSectionProps) {
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('All provinces')
  const [collegeFilter, setCollegeFilter] = useState('All colleges')
  const [campusQuery, setCampusQuery] = useState('')
  const [system, setSystem] = useState<'All routes' | TvetCollegeOffering['system']>('All routes')
  const [listingStatus, setListingStatus] = useState<'all' | 'officially-listed' | 'historical-listing' | 'discovery-lead'>('all')
  const [includeDiscovery, setIncludeDiscovery] = useState(true)
  const [expandedCollege, setExpandedCollege] = useState<string | null>(null)
  const summary = useMemo(() => getTvetCatalogueSummary(), [])

  const filtered = useMemo(() => searchAllCollegeOfferings({
    query, province, college: collegeFilter, campus: campusQuery, system, listingStatus,
    includeDiscoveryLeads: includeDiscovery,
  }), [query, province, collegeFilter, campusQuery, system, listingStatus, includeDiscovery])

  const matchingCollegeNames = useMemo(() => new Set(filtered.map((offering) => offering.college)), [filtered])
  const visibleColleges = useMemo(() => TVET_COLLEGES.filter((college) => {
    if (province !== 'All provinces' && college.province !== province) return false
    if (collegeFilter !== 'All colleges' && college.name !== collegeFilter) return false
    const q = query.trim().toLowerCase()
    const hasProgramme = matchingCollegeNames.has(college.name)
    const matchesName = college.name.toLowerCase().includes(q) || (college.aliases ?? []).some((a) => a.toLowerCase().includes(q))
    return (!q || matchesName || hasProgramme) && (collegeFilter !== 'All colleges' || !query || hasProgramme || matchesName)
  }), [province, collegeFilter, query, matchingCollegeNames])

  const provinces = [...new Set(TVET_COLLEGES.map((college) => college.province))].sort()
  const filterActive = Boolean(query.trim() || province !== 'All provinces' || collegeFilter !== 'All colleges' || campusQuery.trim() || system !== 'All routes' || listingStatus !== 'all')

  return (
    <section id="tvet" className="section-tint-contact border-y">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <span className="rounded-full px-3 py-1 text-xs font-bold tracking-wide text-white" style={{ background: 'var(--ok-teal-deep)' }}>50 PUBLIC COLLEGES</span>
        <h2 className="font-display mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">Explore TVET college routes</h2>
        <p className="mt-4 max-w-3xl" style={{ color: 'var(--ok-ink-soft)' }}>
          Search source-linked programme listings by province, college, campus, programme name or qualification route. TVET does not use university APS. A programme appearing on a college page is not proof that a particular intake or campus place is open.
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl bg-white/70 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4" style={{ color: 'var(--ok-ink-soft)' }}>
          <p><strong className="block text-xl text-black">{summary.total.toLocaleString('en-ZA')}</strong>source-linked listings in combined catalogue</p>
          <p><strong className="block text-xl text-black">{summary.collegesRepresented} / 50</strong>colleges with programme records or leads</p>
          <p><strong className="block text-xl text-black">{summary.officialListingColleges}</strong>colleges with at least one current official-source listing</p>
          <p><strong className="block text-xl text-black">{summary.discoveryLeads}</strong>clearly badged discovery leads needing official confirmation</p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Programme, field, level or keyword…" aria-label="Search TVET programmes by name or field" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none" />
          <select value={province} onChange={(e) => setProvince(e.target.value)} aria-label="Filter TVET by province" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none">
            <option>All provinces</option>{provinces.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)} aria-label="Filter TVET by college" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none">
            <option>All colleges</option>{TVET_COLLEGES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
          <input value={campusQuery} onChange={(e) => setCampusQuery(e.target.value)} placeholder="Campus name (where published)…" aria-label="Search TVET by campus" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none" />
          <select value={system} onChange={(e) => setSystem(e.target.value as typeof system)} aria-label="Filter TVET qualification route" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none">
            <option>All routes</option><option>NC(V)</option><option>NATED / Report 191</option><option>Occupational qualification</option>
          </select>
          <select value={listingStatus} onChange={(e) => setListingStatus(e.target.value as typeof listingStatus)} aria-label="Filter TVET source verification status" className="rounded-xl border bg-white/90 px-4 py-3 text-sm outline-none">
            <option value="all">All source statuses</option><option value="officially-listed">Official-source listings</option><option value="historical-listing">Older / profile sources</option><option value="discovery-lead">Discovery leads only</option>
          </select>
        </div>
        <label className="mt-3 flex items-center gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
          <input type="checkbox" checked={includeDiscovery} onChange={(e) => setIncludeDiscovery(e.target.checked)} /> Include unverified discovery leads (clearly labelled, never counted as confirmed)
        </label>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
          <p>{filtered.length.toLocaleString('en-ZA')} matching listings across {matchingCollegeNames.size} colleges.</p>
          <a href="https://www.nsfas.org.za/" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>NSFAS applications &amp; TVET funding rules ↗</a>
        </div>

        {filterActive && (
          <div className="mt-4">
            <h3 className="font-display text-lg font-semibold">Matching programme listings {filtered.length > 30 ? '(showing first 30 — refine filters for more)' : ''}</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {filtered.slice(0, 30).map((offering) => (
                <TvetOfferingCard key={offering.id} offering={offering} saved={savedOfferingIds.includes(offering.id)} onToggleSave={onToggleSaveOffering ? () => onToggleSaveOffering(offering) : undefined} />
              ))}
            </div>
            {filtered.length === 0 && <p className="mt-3 rounded-xl bg-white/80 p-4 text-sm">No listings match these filters. Try clearing the campus or source-status filter; absence here is not proof that a college offers no related course.</p>}
          </div>
        )}

        <h3 className="font-display mt-10 text-xl font-semibold">College directory and admissions links ({visibleColleges.length})</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleColleges.map((college) => {
            const offerings = allOfferingsForCollege(college.name)
            const programmes = programmesForCollege(college.name)
            const expanded = expandedCollege === college.name
            const savedCollege = savedColleges.includes(college.name)
            return (
              <article key={college.name} className="rounded-2xl bg-white/80 p-4 shadow-sm">
                <h4 className="font-display text-lg font-semibold">{college.name}</h4>
                <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{college.province}</p>
                <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>{offerings.length} combined listing{offerings.length === 1 ? '' : 's'} · {programmes.length} DHET occupational/provider entr{programmes.length === 1 ? 'y' : 'ies'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {college.website && <a href={college.website} target="_blank" rel="noreferrer" className="rounded-full border px-3 py-2 text-xs font-semibold underline underline-offset-4" style={{ borderColor: 'var(--ok-border, #ddd6c6)', color: 'var(--ok-indigo)' }}>{college.websiteLabel ?? 'Official website / admissions ↗'}</a>}
                  <button type="button" onClick={() => setExpandedCollege(expanded ? null : college.name)} aria-expanded={expanded} className="rounded-full border px-3 py-2 text-xs font-semibold">{expanded ? 'Hide' : 'Browse programmes'}</button>
                  {onToggleSaveCollege && <button type="button" onClick={() => onToggleSaveCollege(college.name)} className="rounded-full border px-3 py-2 text-xs font-semibold">{savedCollege ? 'Shortlisted ✓' : '+ College'}</button>}
                </div>
                {expanded && (
                  <div className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
                    {offerings.length === 0 ? (
                      <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>No programme-level rows recorded yet. Check the official college website directly; this is not evidence that no courses are offered.</p>
                    ) : (
                      <>
                        {offerings.length > 30 && <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Showing the first 30 listings. Use the programme or campus search above to narrow these {offerings.length} results.</p>}
                        {offerings.slice(0, 30).map((offering) => <TvetOfferingCard key={offering.id} offering={offering} saved={savedOfferingIds.includes(offering.id)} onToggleSave={onToggleSaveOffering ? () => onToggleSaveOffering(offering) : undefined} />)}
                      </>
                    )}
                    {programmes.slice(0, 12).map((p) => (
                      <div key={p.id} className="rounded-lg bg-black/[0.03] p-2 text-xs">
                        <p className="font-semibold">{p.name}</p><p style={{ color: 'var(--ok-ink-soft)' }}>2026 DHET provider snapshot · SAQA {p.saqaId}{p.nqfLevel ? ` · NQF ${p.nqfLevel}` : ''}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            )
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/75 p-5"><h3 className="font-display text-lg font-semibold">NC(V)</h3><p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Levels 2–4 vocational programmes. Confirm campus and level intake directly with the college.</p></div>
          <div className="rounded-2xl bg-white/75 p-5"><h3 className="font-display text-lg font-semibold">NATED / Report 191</h3><p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>N-level routes are being phased out in parts of the sector. Check new-entrant versus repeater/teach-out rules.</p></div>
          <div className="rounded-2xl bg-white/75 p-5"><h3 className="font-display text-lg font-semibold">Occupational &amp; artisan routes</h3><p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>QCTO occupational qualifications and trade routes combine theory, practical learning and workplace components. Keep the 2026 DHET snapshot distinct from newer college pages.</p></div>
        </div>
        <p className="mt-6 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Reference frameworks: <a href={TVET_SOURCE_URL} target="_blank" rel="noreferrer" className="underline">DHET occupational/provider source</a> · <a href={TVET_COLLEGE_DIRECTORY_SOURCE_URL} target="_blank" rel="noreferrer" className="underline">Public TVET college directory source</a>. National NATED/NC(V) transition circulars are summarised in the curriculum source register.</p>
      </div>
    </section>
  )
}
