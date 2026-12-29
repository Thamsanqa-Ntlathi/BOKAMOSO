import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { INTERESTS, subjectLabel } from '@/data/subjects'
import { UNIVERSITY_MAP } from '@/data/universities'
import { CAREERS } from '@/data/careers'
import { matchCareers, careerUniversityCourses, careerTvetRoutes, explainCourseRecommendation } from '@/lib/careers'
import { hasPublishedApsFloor } from '@/lib/matching'

interface Props {
  profile: LearnerProfile
  onUpdateInterests?: (interests: string[]) => void
  savedProgrammeIds?: string[]
  onToggleSaveProgramme?: (id: string) => void
  savedCareerIds?: string[]
  onToggleCareer?: (id: string) => void
  onOpenPlanner?: () => void
}

const ALL_CATEGORIES = ['All categories', ...Array.from(new Set(CAREERS.map((career) => career.category))).sort()]

export default function CareerExplorer({ profile, onUpdateInterests, savedProgrammeIds = [], onToggleSaveProgramme, savedCareerIds = [], onToggleCareer, onOpenPlanner }: Props) {
  const [localInterests, setLocalInterests] = useState<string[]>(profile.interests)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [openId, setOpenId] = useState<string | null>(null)
  const [compareCareerIds, setCompareCareerIds] = useState<string[]>([])
  const [compareNotice, setCompareNotice] = useState('')
  const [pageState, setPageState] = useState({ key: '', count: 12 })
  const interests = onUpdateInterests ? profile.interests : localInterests

  const toggleInterest = (interest: string) => {
    const next = interests.includes(interest) ? interests.filter((item) => item !== interest) : [...interests, interest]
    if (onUpdateInterests) onUpdateInterests(next)
    else setLocalInterests(next)
  }

  const contextProfile = useMemo(() => ({ ...profile, interests }), [profile, interests])
  const ranked = useMemo(() => matchCareers(contextProfile, query, category), [contextProfile, query, category])
  const filterKey = `${query}|${category}|${interests.join(',')}`
  const visibleCount = pageState.key === filterKey ? pageState.count : 12
  const displayed = ranked.slice(0, visibleCount)
  const filtersActive = Boolean(query.trim()) || category !== 'All categories' || interests.length > 0

  return (
    <section id="careers" className="scroll-mt-6 border-y" style={{ background: 'rgba(199,213,234,0.42)' }}>
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <p className="label-caps">Interests → careers → qualifications → institutions</p>
        <h2 className="font-display mt-2 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">Explore careers, including technical and vocational paths</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Career suggestions are starting points for research, not promises of employment. Select what you enjoy, add your marks above, or search by trade or profession. Open a career to see why it fits, what the work involves, linked university qualifications and TVET study options.
        </p>

        <div className="mt-6 rounded-3xl bg-white/80 p-5" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
          <p className="text-sm font-semibold">What interests you? {interests.length ? `(${interests.length} selected)` : '(optional — pick one or more)'}</p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Career interests">
            {INTERESTS.map((interest) => {
              const active = interests.includes(interest)
              return (
                <button
                  type="button"
                  key={interest}
                  aria-pressed={active}
                  onClick={() => toggleInterest(interest)}
                  className="min-h-11 cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors"
                  style={{ borderColor: active ? 'var(--ok-indigo)' : 'rgba(0,0,0,0.15)', background: active ? 'var(--ok-indigo)' : 'white', color: active ? 'white' : 'var(--ok-ink)' }}
                >
                  {interest}
                </button>
              )
            })}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_260px]">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search electrician, software, nurse, business…" aria-label="Search careers" className="min-h-11 w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter careers by category" className="min-h-11 w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base">
              {ALL_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
            <p aria-live="polite">Showing {displayed.length} of {ranked.length} matching career{ranked.length === 1 ? '' : 's'}.</p>
            {filtersActive && (
              <button type="button" onClick={() => { setQuery(''); setCategory('All categories'); if (onUpdateInterests) onUpdateInterests([]); else setLocalInterests([]) }} className="min-h-11 cursor-pointer rounded-full border px-4 py-2 font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                Clear career filters
              </button>
            )}
          </div>
        </div>

        {(compareCareerIds.length > 0 || compareNotice) && (
          <div className="mt-6 rounded-3xl bg-white/90 p-5 shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.08)' }} aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-semibold">Career comparison ({compareCareerIds.length} / 3)</h3>
              <button type="button" onClick={() => setCompareCareerIds([])} className="min-h-11 cursor-pointer text-xs font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Clear career comparison</button>
            </div>
            {compareNotice && <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-coral)' }}>{compareNotice}</p>}
            {compareCareerIds.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                  <thead>
                    <tr>
                      <th className="border-b p-3">Aspect</th>
                      {compareCareerIds.map((id) => CAREERS.find((c) => c.id === id)).filter(Boolean).map((career) => (
                        <th key={career!.id} className="border-b p-3 align-top text-sm font-semibold">
                          {career!.title}
                          <button type="button" onClick={() => setCompareCareerIds((current) => current.filter((item) => item !== career!.id))} className="mt-1 block font-normal underline">Remove</button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(['category', 'subjects', 'pathways', 'alternative'] as const).map((row) => (
                      <tr key={row} className="align-top">
                        <th className="border-b p-3 font-semibold">{{ category: 'Category', subjects: 'Relevant school subjects', pathways: 'Qualification routes', alternative: 'Alternative / vocational routes' }[row]}</th>
                        {compareCareerIds.map((id) => CAREERS.find((c) => c.id === id)).filter(Boolean).map((career) => (
                          <td key={career!.id} className="border-b p-3 leading-relaxed">
                            {row === 'category' && career!.category}
                            {row === 'subjects' && career!.subjects.map(subjectLabel).join(', ')}
                            {row === 'pathways' && career!.qualificationPathways.slice(0, 4).join(' · ')}
                            {row === 'alternative' && career!.alternativeRoutes}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {displayed.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white/80 p-5 text-sm">
            <p className="font-semibold">No careers match all those filters.</p>
            <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>Try a broader search term (for example “health” or “design”) or clear the category filter. You can also open the Guide for help exploring options.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {displayed.map(({ career, reasons }) => {
              const open = openId === career.id
              const universityCourses = open ? careerUniversityCourses(career) : []
              const tvetRoutes = open ? careerTvetRoutes(career) : []
              return (
                <article key={career.id} className="rounded-2xl bg-white/90 p-5 shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.07)' }}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-xs font-bold" style={{ color: 'var(--ok-teal-deep)' }}>{career.category}</p><h3 className="font-display text-xl font-semibold">{career.title}</h3></div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setOpenId(open ? null : career.id)} aria-expanded={open} className="min-h-11 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold">{open ? 'Close pathway' : 'Explore pathway'}</button>
                      {onToggleCareer && (
                        <button
                          type="button"
                          onClick={() => onToggleCareer(career.id)}
                          aria-pressed={savedCareerIds.includes(career.id)}
                          className="min-h-11 cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
                          style={{ background: savedCareerIds.includes(career.id) ? 'var(--ok-teal)' : 'var(--ok-ink)', color: 'white' }}
                        >
                          {savedCareerIds.includes(career.id) ? 'Saved to My Plan ✓' : '+ Save career'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCompareNotice('')
                          setCompareCareerIds((current) => {
                            if (current.includes(career.id)) return current.filter((id) => id !== career.id)
                            if (current.length >= 3) { setCompareNotice('You can compare up to 3 careers at once. Remove one first.'); return current }
                            return [...current, career.id]
                          })
                        }}
                        aria-pressed={compareCareerIds.includes(career.id)}
                        className="min-h-11 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold"
                        style={{ borderColor: compareCareerIds.includes(career.id) ? 'var(--ok-indigo)' : 'rgba(0,0,0,0.2)', color: 'var(--ok-indigo)' }}
                      >
                        {compareCareerIds.includes(career.id) ? 'Comparing ✓' : 'Compare'}
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{career.summary}</p>
                  <ul className="mt-3 space-y-1 text-xs" style={{ color: 'var(--ok-indigo)' }}>{reasons.slice(0, 3).map((reason) => <li key={reason}>• {reason}</li>)}</ul>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {career.subjects.map((subject) => {
                      const mark = profile.subjects.find((row) => row.subject === subject)?.mark
                      return <span key={subject} className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px]">{subjectLabel(subject)}{mark !== '' && mark !== undefined ? ` · ${mark}%` : ''}</span>
                    })}
                  </div>
                  {open && (
                    <div className="mt-5 space-y-4 border-t pt-4 text-sm" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                      <div><h4 className="font-semibold">What the work involves</h4><ul className="mt-1 list-disc pl-5 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{career.tasks.map((task) => <li key={task}>{task}</li>)}</ul></div>
                      <div><h4 className="font-semibold">Qualifications commonly associated with this career</h4><ul className="mt-1 list-disc pl-5 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{career.qualificationPathways.map((q) => <li key={q}>{q}</li>)}</ul></div>
                      <div className="rounded-xl bg-black/[0.03] p-3 text-xs leading-relaxed"><p className="font-semibold">Alternative / articulation routes</p><p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>{career.alternativeRoutes}</p></div>

                      <div>
                        <h4 className="font-semibold">University programme records in Bokamoso</h4>
                        {universityCourses.length ? <ul className="mt-2 space-y-2 text-xs">{universityCourses.map((course) => {
                          const uni = UNIVERSITY_MAP[course.uni]
                          const saved = savedProgrammeIds.includes(course.id)
                          return (
                            <li key={course.id} className="rounded-lg border bg-white p-3">
                              <p className="font-semibold">{course.name} — {uni?.short}</p>
                              <p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>{course.programmeCode ? `Code ${course.programmeCode} · ` : ''}{uni?.method === 'pending' || course.scoreType === 'not-calculated' || !hasPublishedApsFloor(course) ? 'Selection / published entry details shown on course card; not scored as a general APS' : `Published minimum: APS ${course.minAps}`}{course.sourceYear ? ` · ${course.sourceYear} source` : ' · intake year not stated'}</p>
                              <p className="mt-1.5 leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{explainCourseRecommendation(course, career, profile)}</p>
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <a href={course.programmeSourceUrl ?? uni?.website} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Official source ↗</a>
                                {onToggleSaveProgramme && (
                                  <button type="button" aria-pressed={saved} onClick={() => onToggleSaveProgramme(course.id)} className="min-h-11 cursor-pointer rounded-full border px-3 py-1.5 font-semibold" style={{ borderColor: 'var(--ok-indigo)', color: saved ? 'var(--ok-teal-deep)' : 'var(--ok-indigo)' }}>{saved ? 'Saved to plan ✓' : '+ Save to plan'}</button>
                                )}
                              </div>
                            </li>
                          )
                        })}</ul> : <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>No directly linked programme record is in the current 519-record sample. Search the institution prospectuses for: {career.qualificationPathways.join(', ')}.</p>}
                      </div>

                      <div>
                        <h4 className="font-semibold">TVET colleges with related listed routes</h4>
                        {tvetRoutes.length ? <ul className="mt-2 space-y-2 text-xs">{tvetRoutes.map((offering) => <li key={offering.id} className="rounded-lg border bg-white p-2.5"><p className="font-semibold">{offering.programme} — {offering.college}</p><p style={{ color: 'var(--ok-ink-soft)' }}>{offering.system} · {offering.levelLabel}{offering.campus ? ` · ${offering.campus}` : ''} · listing ≠ open intake</p><a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>College source ↗</a></li>)}</ul> : <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Search the TVET section below for related programme families and confirm current availability with each college.</p>}
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>{career.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="underline">{source.label} ↗</a>)}</div>
                      <p className="text-xs italic" style={{ color: 'var(--ok-ink-soft)' }}>{career.disclaimer}</p>
                      {onOpenPlanner && <p className="text-xs"><button type="button" onClick={onOpenPlanner} className="min-h-11 cursor-pointer font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Review your shortlist in the Planner →</button></p>}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
        {ranked.length > displayed.length && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setPageState({ key: filterKey, count: visibleCount + 12 })} className="min-h-11 cursor-pointer rounded-full px-6 py-3 text-sm font-semibold" style={{ background: 'var(--ok-indigo)', color: 'white' }}>
              Show 12 more careers ({ranked.length - displayed.length} remaining)
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
