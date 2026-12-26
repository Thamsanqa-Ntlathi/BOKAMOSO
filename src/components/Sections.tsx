import { useMemo, useState } from 'react'
import { TVET_COLLEGES, TVET_PROGRAMMES, TVET_COLLEGE_OFFERINGS, TVET_SOURCE_URL, TVET_COLLEGE_DIRECTORY_SOURCE_URL, offeringsForCollege, programmesForCollege, searchCollegeOfferings } from '@/data/tvet'
import { COURSE_EXPLORER } from '@/data/courseExplorer'

const HOW_STEPS = [
  {
    n: '01',
    title: 'Enter your marks once',
    body: 'Your subjects and percentages — from your final Grade 11 or matric report. Grade 11 results are what universities use for provisional offers.',
    tint: 'var(--ok-green)',
  },
  {
    n: '02',
    title: 'Choose your institutions',
    body: 'Compare South Africa’s 26 public universities. Where an official APS method has been verified, we calculate it; where it has not, we clearly direct you to the official prospectus instead of guessing.',
    tint: 'var(--ok-amber)',
  },
  {
    n: '03',
    title: 'See courses & careers',
    body: 'Every course you meet, every course within reach, what’s missing for the rest — and the careers each qualification leads to. Then let the guide help you plan.',
    tint: 'var(--ok-indigo)',
  },
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <p className="label-caps">How it works</p>
      <h2 className="font-display mt-2 max-w-xl text-3xl font-semibold tracking-tight md:text-5xl">
        Three steps between you and a plan
      </h2>
      <div className="mt-10 grid gap-8 rounded-3xl p-8 md:grid-cols-3 md:gap-6 md:p-12" style={{ background: 'var(--ok-ink)' }}>
        {HOW_STEPS.map((s) => (
          <div key={s.n}>
            <span className="font-display text-5xl font-semibold" style={{ color: s.tint }}>
              {s.n}
            </span>
            <h3 className="mt-4 text-xl font-semibold text-white">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}


function formatCollegeSourceDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export function TvetSection() {
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('All provinces')
  const [courseSearch, setCourseSearch] = useState('')
  const [expandedCollege, setExpandedCollege] = useState<string | null>(null)

  const colleges = useMemo(() => TVET_COLLEGES.filter((college) => {
    const programmes = programmesForCollege(college.name)
    const collegeOfferings = offeringsForCollege(college.name)
    const search = query.trim().toLowerCase()
    const matchesText =
      college.name.toLowerCase().includes(search) ||
      (college.aliases ?? []).some((alias) => alias.toLowerCase().includes(search)) ||
      programmes.some((programme) => programme.name.toLowerCase().includes(search) || programme.field.toLowerCase().includes(search)) ||
      collegeOfferings.some((offering) => [
        offering.programme, offering.system, offering.levelLabel, offering.campus ?? '',
        offering.statusNote ?? '', offering.saqaId ?? '', offering.durationLabel ?? '',
        offering.entryRequirements ?? '',
      ].join(' ').toLowerCase().includes(search))
    const matchesProvince = province === 'All provinces' || college.province === province
    return matchesText && matchesProvince
  }), [query, province])

  const provinces = [...new Set(TVET_COLLEGES.map((college) => college.province))].sort()
  const matchedProgrammes = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return []
    return TVET_PROGRAMMES.filter((programme) =>
      `${programme.name} ${programme.field} ${programme.saqaId} ${programme.programmeCode}`
        .toLowerCase()
        .includes(search),
    )
  }, [query])

  // The catalogue is small enough to filter directly; avoid adding a
  // manual memo boundary the React Compiler cannot preserve.
  const matchedCollegeOfferings = searchCollegeOfferings(query, province)
  const collegeOfferingCollegeCount = new Set(TVET_COLLEGE_OFFERINGS.map((offering) => offering.college)).size

  const occupationalCount = TVET_PROGRAMMES.filter(
    (programme) => programme.sourceSection === 'DHET occupational qualifications',
  ).length
  const pilotCount = TVET_PROGRAMMES.length - occupationalCount


  return (
    <section className="section-tint-contact border-y">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <span className="rounded-full px-3 py-1 text-xs font-bold tracking-wide text-white" style={{ background: 'var(--ok-teal-deep)' }}>
          50 PUBLIC COLLEGES
        </span>
        <h2 className="font-display mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
          Explore TVET college routes
        </h2>
        <p className="mt-4 max-w-3xl" style={{ color: 'var(--ok-ink-soft)' }}>
          TVET colleges offer practical and career-focused study routes. Search by college, province or
          occupational qualification to discover public-college options. TVET programmes do not use the
          same university APS formula.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_240px]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a college, programme or field…"
            aria-label="Search TVET colleges and programmes"
            className="rounded-xl border bg-white/80 px-4 py-3 text-sm outline-none"
          />
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            aria-label="Filter TVET colleges by province"
            className="rounded-xl border bg-white/80 px-4 py-3 text-sm outline-none"
          >
            <option>All provinces</option>
            {provinces.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
          <p>Showing {colleges.length} of {TVET_COLLEGES.length} public TVET colleges</p>
          <p>{occupationalCount} occupational qualifications + {pilotCount} Dual System Pilot entries in DHET's 2026 list</p>
          <p>{TVET_COLLEGE_OFFERINGS.length} college-published programme listings across {collegeOfferingCollegeCount} colleges (NC(V), NATED / Report 191 and occupational qualifications; source dates shown per listing)</p>
        </div>
        <p className="mt-2 max-w-4xl text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          The DHET provider snapshot is based on its 2026 published list. A listed college is a participating
          provider in that list; it does not confirm a specific campus, available seats, application dates or
          the next intake. College-published route listings are a separate source set and are not proof of live availability.
        </p>
        <p className="mt-2 max-w-4xl text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Every college card links to the institution's official website. Use that link to check its current
          prospectus, campus locations, application notices and contact details; a website link is not proof
          that a particular qualification is currently open.
        </p>

        {query.trim() && matchedProgrammes.length > 0 && (
          <div className="mt-5 rounded-2xl border bg-white/70 p-4" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold">Matching DHET qualifications</h3>
              <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{matchedProgrammes.length} record{matchedProgrammes.length === 1 ? '' : 's'}</p>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {matchedProgrammes.map((programme) => (
                <article key={programme.id} className="rounded-xl bg-white/80 p-4">
                  <h4 className="text-sm font-semibold">{programme.name}</h4>
                  <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                    SAQA ID {programme.saqaId} · Programme number {programme.programmeCode}
                    {programme.nqfLevel ? ` · NQF Level ${programme.nqfLevel}` : ''}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                    Field: {programme.field} · NSFAS allowance in source: {programme.nsfasAllowances}
                  </p>
                  {programme.colleges.length > 0 ? (
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                      Providers named in DHET's register: {programme.colleges.join(' · ')}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                      The provider column is blank in the DHET 2026 register. Contact DHET or colleges directly to identify delivery sites.
                    </p>
                  )}
                  {programme.sourceSection === 'Dual System Pilot Project' && (
                    <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>Dual System Pilot Project</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
        {query.trim() && matchedCollegeOfferings.length > 0 && (
          <div className="mt-5 rounded-2xl border bg-white/70 p-4" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold">Matching college-published programme listings</h3>
              <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{matchedCollegeOfferings.length} listing{matchedCollegeOfferings.length === 1 ? '' : 's'}</p>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {matchedCollegeOfferings.map((offering) => (
                <article key={offering.id} className="rounded-xl bg-white/80 p-4">
                  <h4 className="text-sm font-semibold">{offering.programme}</h4>
                  <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                    {offering.college} · {offering.system} · {offering.levelLabel}
                    {offering.campus ? ` · ${offering.campus}` : ''}
                  </p>
                  {(offering.durationLabel || offering.saqaId || offering.sourceYear !== undefined) && (
                    <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {offering.durationLabel ? `Duration: ${offering.durationLabel}` : ''}
                      {offering.saqaId ? ` · SAQA ID ${offering.saqaId}` : ''}
                      {offering.sourceYear !== undefined ? ` · Source edition ${offering.sourceYear}` : ''}
                    </p>
                  )}
                  {offering.entryRequirements && (
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                      Published entry information: {offering.entryRequirements}
                    </p>
                  )}
                  <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                    Source checked: {formatCollegeSourceDate(offering.sourceCheckedAt)}
                  </p>
                  {offering.statusNote && (
                    <div role="note" className="mt-2 rounded-lg border p-3 text-xs leading-relaxed" style={{ borderColor: 'rgba(180,120,20,0.35)', background: 'rgba(245,190,70,0.12)', color: 'var(--ok-ink)' }}>
                      <p className="font-semibold">Important programme note</p>
                      <p className="mt-1">{offering.statusNote}</p>
                      {offering.statusSourceUrl && (
                        <a href={offering.statusSourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                          Official supporting source ↗
                        </a>
                      )}
                    </div>
                  )}
                  <a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-xs font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                    College programme source ↗
                  </a>
                </article>
              ))}
            </div>
            <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
              The source-check date is recorded on each listing. These entries are not confirmation of a current intake or a particular campus opening.
            </p>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colleges.map((college) => {
            const programmes = programmesForCollege(college.name)
            const collegeOfferings = offeringsForCollege(college.name)
            const expanded = expandedCollege === college.name
            const panelId = `tvet-programmes-${college.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
            return (
              <article key={college.name} className="rounded-2xl bg-white/80 p-4 shadow-sm">
                <h3 className="font-display text-lg font-semibold">{college.name}</h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{college.province}</p>
                {college.aliases?.length ? (
                  <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Also listed as: {college.aliases.join(', ')}</p>
                ) : null}
                {college.website && (
                  <a
                    href={college.website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${college.websiteLabel ? 'DHET college contact listing' : 'official college website'} for ${college.name}`}
                    className="mt-2 inline-flex text-xs font-semibold underline decoration-2 underline-offset-4"
                    style={{ color: 'var(--ok-indigo)' }}
                  >
                    {college.websiteLabel ?? 'Official college website ↗'}
                  </a>
                )}
                <p className="mt-3 text-xs font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>
                  {programmes.length} DHET-listed qualification entr{programmes.length === 1 ? 'y' : 'ies'} in the 2026 register
                </p>
                {collegeOfferings.length > 0 && (
                  <p className="mt-1 text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                    {collegeOfferings.length} college-published programme listings
                  </p>
                )}
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setExpandedCollege(expanded ? null : college.name)}
                  className="mt-3 rounded-full border px-3 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--ok-border, #ddd6c6)', color: 'var(--ok-ink)' }}
                >
                  {expanded ? 'Hide listed programmes' : 'View listed programmes'}
                </button>
                {expanded && (
                  <div id={panelId} className="mt-3 border-t pt-3" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
                    {programmes.length > 0 ? (
                      <ul className="space-y-3">
                        {programmes.map((programme) => (
                          <li key={programme.id} className="text-xs leading-relaxed">
                            <p className="font-semibold">{programme.name}</p>
                            <p style={{ color: 'var(--ok-ink-soft)' }}>
                              SAQA ID {programme.saqaId}
                              {programme.nqfLevel ? ` · NQF Level ${programme.nqfLevel}` : ''}
                            </p>
                            <p style={{ color: 'var(--ok-ink-soft)' }}>
                              Programme number {programme.programmeCode} · Field: {programme.field}
                            </p>
                            <p style={{ color: 'var(--ok-ink-soft)' }}>
                              NSFAS allowance in DHET list: {programme.nsfasAllowances}
                            </p>
                            {programme.sourceSection === 'Dual System Pilot Project' && (
                              <p className="mt-1 font-semibold" style={{ color: 'var(--ok-indigo)' }}>Dual System Pilot Project listing</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                        No occupational programme from this particular 2026 DHET list is mapped to this college.
                        This does not mean the college offers no occupational, NC(V) or NATED programmes.
                      </p>
                    )}
                    {collegeOfferings.length > 0 && (
                      <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
                        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>
                          College-published programme routes
                        </p>
                        <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                          Source-check dates are recorded per listing. Qualification systems, levels and campuses are shown only where the college page states them.
                        </p>
                        <ul className="mt-3 space-y-2">
                          {collegeOfferings.map((offering) => (
                            <li key={offering.id} className="text-xs leading-relaxed">
                              <p className="font-semibold">{offering.programme}</p>
                              <p style={{ color: 'var(--ok-ink-soft)' }}>
                                {offering.system} · {offering.levelLabel}
                                {offering.campus ? ` · ${offering.campus}` : ''}
                              </p>
                              {(offering.durationLabel || offering.saqaId || offering.sourceYear !== undefined) && (
                                <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>
                                  {offering.durationLabel ? `Duration: ${offering.durationLabel}` : ''}
                                  {offering.saqaId ? ` · SAQA ID ${offering.saqaId}` : ''}
                                  {offering.sourceYear !== undefined ? ` · Source edition ${offering.sourceYear}` : ''}
                                </p>
                              )}
                              {offering.entryRequirements && (
                                <p className="mt-1 leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                                  Published entry information: {offering.entryRequirements}
                                </p>
                              )}
                              <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>
                                Source checked: {formatCollegeSourceDate(offering.sourceCheckedAt)}
                              </p>
                              {offering.statusNote && (
                                <div role="note" className="mt-2 rounded-lg border p-3 leading-relaxed" style={{ borderColor: 'rgba(180,120,20,0.35)', background: 'rgba(245,190,70,0.12)', color: 'var(--ok-ink)' }}>
                                  <p className="font-semibold">Important programme note</p>
                                  <p className="mt-1">{offering.statusNote}</p>
                                  {offering.statusSourceUrl && (
                                    <a href={offering.statusSourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                                      Official supporting source ↗
                                    </a>
                                  )}
                                </div>
                              )}
                              <a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                                View college source ↗
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
          {colleges.length === 0 && matchedProgrammes.length === 0 && (
            <p className="rounded-xl bg-white/70 p-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              No colleges match that search. Try another programme or choose all provinces.
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/75 p-5">
            <h3 className="font-display text-lg font-semibold">NC(V)</h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              National Certificate (Vocational), generally offered across Levels 2–4 with practical and theory components.
              Check each college's current prospectus for programme and campus availability.
            </p>
          </div>
          <div className="rounded-2xl bg-white/75 p-5">
            <h3 className="font-display text-lg font-semibold">NATED / Report 191</h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              N-level programmes, including engineering studies and business-related fields. Entry rules depend on the level and programme.
            </p>
          </div>
          <div className="rounded-2xl bg-white/75 p-5">
            <h3 className="font-display text-lg font-semibold">Occupational & artisan routes</h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              Occupational qualifications can combine classroom learning with practical or workplace learning.
              Provider, workplace and entry conditions differ by qualification.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border bg-white/70 p-5 md:p-6" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
          <p className="label-caps">Official curriculum references</p>
          <h3 className="font-display mt-2 text-xl font-semibold md:text-2xl">Check the national programme frameworks</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
            These DHET resources help you understand NC(V), NATED / Report 191 and occupational qualification structures.
            They are curriculum and reference documents, not proof that a particular college or campus is offering a course
            in the current intake. Always confirm the actual programme, campus, entry rules and application dates with the college.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <a
              href={TVET_COLLEGE_DIRECTORY_SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border bg-white p-4 transition hover:shadow-sm"
              style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
            >
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>Official college directory</span>
              <span className="mt-1 block text-sm font-semibold">DHET TVET college links by province ↗</span>
              <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>National directory used to cross-check the 50 college website links shown above.</span>
            </a>
            <a
              href="https://www.dhet.gov.za/SitePages/DocCurriculumDocuments.aspx"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border bg-white p-4 transition hover:shadow-sm"
              style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
            >
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>DHET curriculum library</span>
              <span className="mt-1 block text-sm font-semibold">NC(V) subject guidelines and curriculum documents ↗</span>
              <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>Official subject guidelines and curriculum documents for vocational levels.</span>
            </a>
            <a
              href="https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/NC%28V%29%20Level%203%20Textbook%20Catalogue%202026_Updated_30%20September%202026.pdf"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border bg-white p-4 transition hover:shadow-sm"
              style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
            >
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>2026 reference</span>
              <span className="mt-1 block text-sm font-semibold">NC(V) Level 3 textbook catalogue ↗</span>
              <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>DHET catalogue of Level 3 vocational subjects and prescribed learning materials.</span>
            </a>
            <a
              href="https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/Report%20191%20Catalogue%20for%20Reviewed%20Curriculum/Report%20191%20NATED%20Textbooks%20Catalogue%20for%20Revised%20Curriculum%20_10%20February%202026.pdf"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border bg-white p-4 transition hover:shadow-sm"
              style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
            >
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>2026 reference</span>
              <span className="mt-1 block text-sm font-semibold">NATED / Report 191 textbook catalogue ↗</span>
              <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>DHET catalogue for reviewed Report 191 subjects and levels.</span>
            </a>
            <a
              href={TVET_SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border bg-white p-4 transition hover:shadow-sm"
              style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
            >
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ok-teal-deep)' }}>2026 provider register</span>
              <span className="mt-1 block text-sm font-semibold">Occupational qualifications at public TVET colleges ↗</span>
              <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>The dated DHET list used for the provider mappings above.</span>
            </a>
          </div>
        </div>

        <div className="mt-14">
          <p className="label-caps">Course explorer</p>
          <h3 className="font-display mt-2 text-2xl font-semibold md:text-3xl">Explore more fields of study</h3>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
            Browse study areas and related careers before choosing a qualification. These are exploration ideas,
            not confirmed course offerings or admission requirements at a specific institution.
          </p>
          <input
            value={courseSearch}
            onChange={(e) => setCourseSearch(e.target.value)}
            placeholder="Search a course or career field…"
            aria-label="Search course fields"
            className="mt-4 w-full max-w-xl rounded-xl border bg-white/80 px-4 py-3 text-sm outline-none"
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COURSE_EXPLORER.filter((item) => `${item.name} ${item.field} ${item.description} ${item.careers.join(' ')}`.toLowerCase().includes(courseSearch.toLowerCase())).map((item) => (
              <article key={item.name} className="rounded-2xl bg-white/80 p-5 shadow-sm">
                <p className="label-caps">{item.field}</p>
                <h4 className="font-display mt-1 text-lg font-semibold">{item.name}</h4>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{item.description}</p>
                <p className="mt-3 text-xs font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>Possible careers</p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{item.careers.join(' · ')}</p>
              </article>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
          Source: <a href={TVET_SOURCE_URL} target="_blank" rel="noreferrer" className="font-semibold underline">DHET's 2026 list of occupational qualifications at public TVET colleges</a>.
          {' '}Confirm current programme details with the <a href="https://www.dhet.gov.za/" target="_blank" rel="noreferrer" className="font-semibold underline">Department of Higher Education and Training</a> and the college.
        </p>
      </div>
    </section>
  )
}

export function Footer({ onChat }: { onChat: () => void }) {
  return (
    <footer className="overflow-hidden" style={{ background: 'var(--ok-ink)' }}>
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-8 md:px-8">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-sm">
            <p className="label-caps" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Bokamoso · built for every learner
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Your marks are the start of the conversation, not the end of it. Every “not yet” on this page has a
              route around it — ask the guide to walk you through yours.
            </p>
            <button
              onClick={onChat}
              className="mt-5 cursor-pointer rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--ok-amber)', color: 'var(--ok-ink)' }}
            >
              Talk to the guide
            </button>
          </div>
          <div className="text-sm text-white/70">
            <p className="label-caps mb-3" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Sources
            </p>
            <p className="max-w-xs leading-relaxed">
              APS methods and entry requirements are indicative and must be checked against each institution’s latest official prospectus before applying.
            </p>
          </div>
        </div>
        <p
          aria-hidden
          className="font-display mt-16 text-center leading-[0.85] font-bold tracking-tight select-none"
          style={{
            fontSize: 'clamp(3.5rem, 14vw, 12rem)',
            background: 'linear-gradient(92deg, var(--ok-green), var(--ok-teal) 30%, var(--ok-indigo) 58%, var(--ok-violet) 78%, var(--ok-amber-deep))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          Bokamoso
        </p>
        <p className="mt-6 text-center text-xs text-white/40">
          Data stays in your browser · Install this app from your browser menu for offline planning
        </p>
      </div>
    </footer>
  )
}
