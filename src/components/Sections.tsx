import { useMemo, useRef, useState } from 'react'
import type { TvetProgrammeListing } from '@/types'
import { TVET_COLLEGES } from '@/data/tvet'
import { COURSE_EXPLORER } from '@/data/courseExplorer'

const PROGRAMME_COLLEGE_IDS = new Set([
  'waterberg-tvet-college', 'capricorn-tvet-college', 'mopani-south-east-tvet-college',
  'vhembe-tvet-college', 'ehlanzeni-tvet-college', 'nkangala-tvet-college',
  'goldfields-tvet-college', 'ekurhuleni-east-tvet-college', 'sekhukhune-tvet-college',
  'gert-sibande-tvet-college', 'ekurhuleni-west-tvet-college',
  'south-west-gauteng-tvet-college', 'tshwane-south-tvet-college',
  'central-johannesburg-tvet-college', 'college-of-cape-town', 'northlink-tvet-college', 'sedibeng-tvet-college',
  'eastcape-midlands-tvet-college',
  'buffalo-city-tvet-college',
  'king-hintsa-tvet-college',
  'ikhala-tvet-college',
  'maluti-tvet-college',
  'flavius-mareka-tvet-college',
])

const HOW_STEPS = [
  {
    n: '01',
    title: 'Enter your marks once',
    body: 'Your subjects and percentages from your latest school report or matric results. Some institutions consider Grade 11 results for provisional assessment, but this differs by institution and programme.',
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
    body: 'Explore the courses currently in the catalogue, compare published subject and APS requirements where verified, and see which details still need checking. Then use the Guide to plan your next steps.',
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


export function TvetSection() {
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('All provinces')
  const [courseSearch, setCourseSearch] = useState('')
  const [programmeSearch, setProgrammeSearch] = useState('')
  const [expandedCollege, setExpandedCollege] = useState('')
  const [programmeListings, setProgrammeListings] = useState<TvetProgrammeListing[] | null>(null)
  const [loadedProgrammeCollege, setLoadedProgrammeCollege] = useState('')
  const [programmeLoading, setProgrammeLoading] = useState(false)
  const [programmeLoadError, setProgrammeLoadError] = useState(false)
  const programmeRequest = useRef(0)
  const programmeChunkLoaders = import.meta.glob<{ default: TvetProgrammeListing[] }>('../data/generated/tvet/*.json')

  const toggleCollege = (collegeId: string) => {
    if (expandedCollege === collegeId) {
      programmeRequest.current += 1
      setExpandedCollege('')
      setProgrammeLoading(false)
      return
    }

    setExpandedCollege(collegeId)
    setProgrammeListings(null)
    setLoadedProgrammeCollege('')
    setProgrammeLoading(true)
    setProgrammeLoadError(false)
    const requestId = ++programmeRequest.current
    const chunkPath = `../data/generated/tvet/${collegeId}.json`
    const loadProgrammeChunk = programmeChunkLoaders[chunkPath]

    if (!loadProgrammeChunk) {
      setProgrammeLoading(false)
      setProgrammeLoadError(true)
      return
    }

    void loadProgrammeChunk()
      .then((module) => {
        if (programmeRequest.current === requestId) {
          setProgrammeListings(module.default)
          setLoadedProgrammeCollege(collegeId)
        }
      })
      .catch(() => {
        if (programmeRequest.current === requestId) setProgrammeLoadError(true)
      })
      .finally(() => {
        if (programmeRequest.current === requestId) setProgrammeLoading(false)
      })
  }
  const colleges = useMemo(() => TVET_COLLEGES.filter((college) => {
    const matchesText = college.name.toLowerCase().includes(query.toLowerCase())
    const matchesProvince = province === 'All provinces' || college.province === province
    return matchesText && matchesProvince
  }), [query, province])
  const provinces = [...new Set(TVET_COLLEGES.map((college) => college.province))].sort()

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
          TVET colleges offer practical and career-focused study routes. Explore the public college directory,
          then check the college prospectus for the exact campus, programme, entry requirements and application dates.
          A TVET programme does not use the same university APS formula.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_240px]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by college name…"
            aria-label="Search TVET colleges"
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

        <p className="mt-4 text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
          Showing {colleges.length} of {TVET_COLLEGES.length} public TVET colleges
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colleges.map((college) => (
            <article key={college.name} className="rounded-2xl bg-white/80 p-4 shadow-sm">
              <h3 className="font-display text-lg font-semibold">{college.name}</h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{college.province}</p>
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                Check the official prospectus for NC(V), NATED or occupational programmes offered at each campus.
              </p>
              {PROGRAMME_COLLEGE_IDS.has(college.id) && (
                <div className="mt-4">
                  <button
                    type="button"
                    aria-expanded={expandedCollege === college.id}
                    onClick={() => toggleCollege(college.id)}
                    className="rounded-full px-4 py-2 text-xs font-semibold text-white"
                    style={{ background: 'var(--ok-teal-deep)' }}
                  >
                    {expandedCollege === college.id ? 'Hide programme list' : loadedProgrammeCollege === college.id && programmeListings ? `View ${programmeListings.length} listed programme levels` : 'View listed programmes'}
                  </button>
                  {expandedCollege === college.id && (
                    <div className="mt-4 space-y-4 border-t pt-4">
                      {programmeLoading && <p className="text-xs" role="status">Loading the verified programme catalogue…</p>}
                      {programmeLoadError && <p className="text-xs" role="alert">The programme catalogue could not be loaded. Please try opening this college again.</p>}
                      {loadedProgrammeCollege === college.id && programmeListings && (<>
                      <input
                        type="search"
                        value={programmeSearch}
                        onChange={(e) => setProgrammeSearch(e.target.value)}
                        placeholder={`Search ${college.name}'s listed programmes…`}
                        aria-label={`Search listed programmes at ${college.name}`}
                        className="w-full rounded-xl border bg-white/80 px-4 py-3 text-sm outline-none"
                      />
                      <p className="text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
                        Showing {programmeListings.filter((item) => `${item.officialTitle} ${item.level} ${item.qualificationType}`.toLowerCase().includes(programmeSearch.trim().toLowerCase())).length} of {programmeListings.length} listed programme levels
                      </p>
                      {college.campuses?.map((campus) => {
                        const listings = programmeListings.filter((item) => item.campusId === campus.id && `${item.officialTitle} ${item.level} ${item.qualificationType}`.toLowerCase().includes(programmeSearch.trim().toLowerCase()))
                        if (!listings.length) return null
                        const sources = [...new Map(listings.map((item) => [item.sourceUrl, { url: item.sourceUrl, title: item.sourceTitle }])).values()]
                        return (
                          <div key={campus.id}>
                            <h4 className="text-sm font-semibold">{campus.name}</h4>
                            <ul className="mt-2 space-y-1">
                              {listings.map((item) => (
                                <li key={item.id} className="text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                                  {item.officialTitle} — {item.level} ({item.qualificationType}){item.availabilityNote && (
                                    <span className="block text-[11px]" style={{ color: 'var(--ok-amber)' }}>{item.availabilityNote}</span>
                                  )}
                                </li>
                              ))}
                            </ul>
                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                              {sources.map((source) => (
                                <a
                                  key={source.url}
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs font-semibold underline"
                                  style={{ color: 'var(--ok-teal-deep)' }}
                                >
                                  {source.title}
                                </a>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                      {programmeListings.filter((item) => `${item.officialTitle} ${item.level} ${item.qualificationType}`.toLowerCase().includes(programmeSearch.trim().toLowerCase())).length === 0 && (
                        <p className="rounded-xl bg-white/70 p-4 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                          No listed programmes match that search. Try a different programme name, qualification type or level.
                        </p>
                      )}
                      </>)}
                      <p className="rounded-lg p-3 text-xs leading-relaxed" style={{ background: 'var(--ok-sand)', color: 'var(--ok-ink-soft)' }}>
                        These are programme listings transcribed from the linked official sources. They do not confirm a current intake, available space or your eligibility. Check the college before applying.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
          {colleges.length === 0 && (
            <p className="rounded-xl bg-white/70 p-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              No colleges match that search. Try another name or choose all provinces.
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/75 p-5">
            <h3 className="font-display text-lg font-semibold">NC(V)</h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              National Certificate (Vocational), generally offered across Levels 2–4 with practical and theory components.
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
              Skills programmes can combine classroom learning with workplace experience. Requirements and placement differ by qualification.
            </p>
          </div>
        </div>
        <div className="mt-14">
          <p className="label-caps">Course explorer</p>
          <h3 className="font-display mt-2 text-2xl font-semibold md:text-3xl">Explore more fields of study</h3>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
            Browse study areas and related careers before choosing a qualification. These are exploration ideas,
            not confirmed course offerings or admission guarantees at a specific institution.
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
          Verify the current public-college list and programme details through the
          <a href="https://www.dhet.gov.za/" target="_blank" rel="noreferrer" className="ml-1 font-semibold underline">Department of Higher Education and Training</a>.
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
