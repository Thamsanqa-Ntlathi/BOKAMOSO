import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { INTERESTS, subjectLabel } from '@/data/subjects'
import { UNIVERSITY_MAP } from '@/data/universities'
import { matchCareers, careerUniversityCourses, careerTvetRoutes } from '@/lib/careers'
import { hasPublishedApsFloor } from '@/lib/matching'

export default function CareerExplorer({ profile, onUpdateInterests }: { profile: LearnerProfile; onUpdateInterests?: (interests: string[]) => void }) {
  const [localInterests, setLocalInterests] = useState<string[]>(profile.interests)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [openId, setOpenId] = useState<string | null>(null)
  const interests = onUpdateInterests ? profile.interests : localInterests
  const toggleInterest = (interest: string) => {
    const next = interests.includes(interest) ? interests.filter((item) => item !== interest) : [...interests, interest]
    if (onUpdateInterests) onUpdateInterests(next)
    else setLocalInterests(next)
  }
  const contextProfile = useMemo(() => ({ ...profile, interests }), [profile, interests])
  const ranked = useMemo(() => matchCareers(contextProfile, query, category), [contextProfile, query, category])
  const categories = ['All categories', ...new Set(ranked.length ? matchCareers(contextProfile).map((item) => item.career.category) : [])].sort((a, b) => a === 'All categories' ? -1 : b === 'All categories' ? 1 : a.localeCompare(b))
  const showAll = !query && interests.length === 0 && category === 'All categories'
  const displayed = showAll ? ranked.slice(0, 12) : ranked.filter((item) => item.score > 0 || (!query && category !== 'All categories' && category === item.career.category)).slice(0, 12)

  return (
    <section id="careers" className="border-y" style={{ background: 'rgba(71,160,160,0.06)' }}>
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <p className="label-caps">Interests → careers → qualifications → institutions</p>
        <h2 className="font-display mt-2 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">Explore careers, including technical and vocational paths</h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Career suggestions are starting points for research, not promises of employment. Open a career to see useful subjects, what the work involves, linked university qualifications in Bokamoso and TVET options where to study.
        </p>

        <div className="mt-6 rounded-3xl bg-white/80 p-5" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
          <p className="text-sm font-semibold">What interests you? {interests.length ? `(${interests.length} selected)` : '(optional)'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {INTERESTS.map((interest) => {
              const active = interests.includes(interest)
              return <button type="button" key={interest} aria-pressed={active} onClick={() => toggleInterest(interest)} className="rounded-full border px-3 py-2 text-xs font-semibold" style={{ borderColor: active ? 'var(--ok-indigo)' : 'rgba(0,0,0,0.15)', background: active ? 'var(--ok-indigo)' : 'white', color: active ? 'white' : 'var(--ok-ink)' }}>{interest}</button>
            })}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_260px]">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search electrician, software, nurse, business…" aria-label="Search careers" className="rounded-xl border bg-white px-4 py-3 text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter careers by category" className="rounded-xl border bg-white px-4 py-3 text-sm">
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>

        {displayed.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-white/80 p-5 text-sm">No career matches those words. Try a broader interest or clear the category filter.</p>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {displayed.map(({ career, reasons }) => {
              const open = openId === career.id
              const universityCourses = careerUniversityCourses(career)
              const tvetRoutes = careerTvetRoutes(career)
              return (
                <article key={career.id} className="rounded-2xl bg-white/90 p-5 shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.07)' }}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-xs font-bold" style={{ color: 'var(--ok-teal-deep)' }}>{career.category}</p><h3 className="font-display text-xl font-semibold">{career.title}</h3></div>
                    <button type="button" onClick={() => setOpenId(open ? null : career.id)} aria-expanded={open} className="rounded-full border px-3 py-1.5 text-xs font-semibold">{open ? 'Close' : 'Explore pathway'}</button>
                  </div>
                  <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>{career.summary}</p>
                  <ul className="mt-3 space-y-1 text-xs" style={{ color: 'var(--ok-indigo)' }}>{reasons.slice(0, 2).map((reason) => <li key={reason}>• {reason}</li>)}</ul>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {career.subjects.map((subject) => <span key={subject} className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px]">{subjectLabel(subject)}{profile.subjects.find((row) => row.subject === subject)?.mark !== '' && profile.subjects.find((row) => row.subject === subject)?.mark !== undefined ? ` · ${profile.subjects.find((row) => row.subject === subject)?.mark}%` : ''}</span>)}
                  </div>
                  {open && (
                    <div className="mt-5 space-y-4 border-t pt-4 text-sm" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                      <div><h4 className="font-semibold">What the work involves</h4><ul className="mt-1 list-disc pl-5 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{career.tasks.map((task) => <li key={task}>{task}</li>)}</ul></div>
                      <div><h4 className="font-semibold">Qualifications commonly associated with this career</h4><ul className="mt-1 list-disc pl-5 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{career.qualificationPathways.map((q) => <li key={q}>{q}</li>)}</ul></div>
                      <div className="rounded-xl bg-black/[0.03] p-3 text-xs"><p className="font-semibold">Alternative / articulation routes</p><p className="mt-1" style={{ color: 'var(--ok-ink-soft)' }}>{career.alternativeRoutes}</p></div>

                      <div>
                        <h4 className="font-semibold">University programme records in Bokamoso</h4>
                        {universityCourses.length ? <ul className="mt-2 space-y-2 text-xs">{universityCourses.map((course) => {
                          const uni = UNIVERSITY_MAP[course.uni]
                          return <li key={course.id} className="rounded-lg border bg-white p-2.5"><p className="font-semibold">{course.name} — {uni?.short}</p><p style={{ color: 'var(--ok-ink-soft)' }}>{course.programmeCode ? `Code ${course.programmeCode} · ` : ''}{uni?.method === 'pending' || course.scoreType === 'not-calculated' || !hasPublishedApsFloor(course) ? 'Selection / published entry details shown on course card; not scored as a general APS' : `Published minimum: APS ${course.minAps}`}{course.sourceYear ? ` · ${course.sourceYear} source` : ' · intake year not stated'}</p><a href={course.programmeSourceUrl ?? uni?.website} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Official programme / admission source ↗</a></li>
                        })}</ul> : <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>No directly linked programme record is in the current 519-record sample. Search the institution prospectuses for: {career.qualificationPathways.join(', ')}.</p>}
                      </div>

                      <div>
                        <h4 className="font-semibold">TVET colleges with related listed routes</h4>
                        {tvetRoutes.length ? <ul className="mt-2 space-y-2 text-xs">{tvetRoutes.map((offering) => <li key={offering.id} className="rounded-lg border bg-white p-2.5"><p className="font-semibold">{offering.programme} — {offering.college}</p><p style={{ color: 'var(--ok-ink-soft)' }}>{offering.system} · {offering.levelLabel}{offering.campus ? ` · ${offering.campus}` : ''} · listing ≠ open intake</p><a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>College source ↗</a></li>)}</ul> : <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Search the TVET section for related programme families and confirm current availability with each college.</p>}
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>{career.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="underline">{source.label} ↗</a>)}</div>
                      <p className="text-xs italic" style={{ color: 'var(--ok-ink-soft)' }}>{career.disclaimer}</p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
