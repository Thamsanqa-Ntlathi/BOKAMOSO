import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { COURSES } from '@/data/active-courses'
import { TVET_COLLEGES } from '@/data/tvet'
import { ALL_TVET_OFFERINGS } from '@/data/tvetExpanded'
import { UNIVERSITIES, UNIVERSITY_MAP } from '@/data/universities'
import { buildApplicationCalendar, buildPersonalNextSteps, buildPlannerSummaryText, formatProgrammeThreshold, qualificationTypeLabel } from '@/lib/planner'
import type { PlannerState } from '@/hooks/usePlanner'

interface Props {
  profile: LearnerProfile
  planner: PlannerState
  onToggleProgramme: (id: string) => void
  onToggleCompare: (id: string) => void
  onToggleUniversity: (id: string) => void
  onToggleTvetCollege: (name: string) => void
  onClear: () => void
}

export default function PlanningWorkspace({
  profile, planner, onToggleProgramme, onToggleCompare, onToggleUniversity, onToggleTvetCollege, onClear,
}: Props) {
  const [activeStep, setActiveStep] = useState<'find' | 'compare' | 'calendar'>('find')
  const [query, setQuery] = useState('')
  const [uniFilter, setUniFilter] = useState('all')
  const [calendarScope, setCalendarScope] = useState<'upcoming' | 'all'>('upcoming')
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'application' | 'registration'>('all')
  const [includeMarks, setIncludeMarks] = useState(false)
  const [shareStatus, setShareStatus] = useState('')

  const savedProgrammes = planner.programmeIds.map((id) => COURSES.find((course) => course.id === id)).filter((course): course is NonNullable<typeof course> => Boolean(course))
  const compareProgrammes = planner.compareIds.map((id) => COURSES.find((course) => course.id === id)).filter((course): course is NonNullable<typeof course> => Boolean(course))
  const savedTvetOfferings = planner.tvetOfferingIds.map((id) => ALL_TVET_OFFERINGS.find((offering) => offering.id === id)).filter((offering): offering is NonNullable<typeof offering> => Boolean(offering))
  const nextSteps = buildPersonalNextSteps(profile, savedProgrammes)
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return COURSES.slice(0, 10)
    return COURSES.filter((course) => `${course.name} ${course.faculty} ${UNIVERSITY_MAP[course.uni]?.short ?? ''} ${course.programmeCode ?? ''}`.toLowerCase().includes(q)).slice(0, 12)
  }, [query])

  const calendar = useMemo(() => buildApplicationCalendar(), [])
  const filteredCalendar = useMemo(() => {
    const filtered = calendar.filter((item) => {
      if (uniFilter !== 'all' && item.universityId !== uniFilter) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      return true
    })
    const upcoming = filtered.filter((item) => item.status === 'upcoming' || item.status === 'today' || item.status === 'ongoing')
    const past = filtered.filter((item) => item.status === 'passed').reverse()
    return calendarScope === 'upcoming' ? upcoming : [...upcoming, ...past]
  }, [calendar, uniFilter, calendarScope, categoryFilter])

  const summaryText = () => buildPlannerSummaryText(profile, savedProgrammes, {
    universityNames: planner.universityIds.map((id) => UNIVERSITY_MAP[id]?.name ?? id),
    tvetCollegeNames: planner.tvetColleges,
    tvetOfferingTitles: savedTvetOfferings.map((offering) => `${offering.programme} — ${offering.college} (${offering.levelLabel})`),
  }, includeMarks)

  const downloadSummary = () => {
    const blob = new Blob([summaryText()], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'bokamoso-planning-summary.txt'
    link.click()
    URL.revokeObjectURL(url)
    setShareStatus('Summary downloaded. Only people you send the file to can read it; no public share link was created.')
  }

  return (
    <section id="planner" className="section-tint-contact border-t">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <p className="label-caps">Personal planning &amp; deadlines</p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">Your application workspace</h2>
        <p className="mt-3 max-w-3xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Saved locally on this browser and device. Shortlists, preparation drafts and exported summaries are not submitted applications or offers of admission.</p>

        <nav aria-label="Planning steps" className="mt-7 grid gap-3 sm:grid-cols-3">
          {[
            { id: 'find' as const, number: '01', title: 'Choose options', detail: 'Search and save programmes.', action: 'Find programmes' },
            { id: 'compare' as const, number: '02', title: 'Compare choices', detail: 'Review up to four saved programmes.', action: 'Compare options' },
            { id: 'calendar' as const, number: '03', title: 'Prepare to apply', detail: 'Check official dates and next steps.', action: 'View deadlines' },
          ].map((step) => {
            const active = activeStep === step.id
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                aria-pressed={active}
                className="rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2"
                style={{
                  borderColor: active ? 'var(--ok-indigo)' : 'rgba(0,0,0,0.1)',
                  background: active ? 'rgba(88,100,220,0.08)' : 'white',
                }}
              >
                <span className="font-display text-sm font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>
                  {active ? 'CURRENT STEP' : 'STEP ' + step.number}
                </span>
                <strong className="mt-1 block text-base">{step.title}</strong>
                <span className="mt-1 block text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{step.detail}</span>
                <span className="mt-3 inline-block text-xs font-bold" style={{ color: 'var(--ok-indigo)' }}>
                  {active ? 'You are here' : step.action} →
                </span>
              </button>
            )
          })}
        </nav>
        <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
          Follow the three steps in order. Your saved choices stay on this device until you clear them.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Saved programmes', planner.programmeIds.length], ['Saved universities', planner.universityIds.length],
            ['TVET colleges shortlisted', planner.tvetColleges.length], ['Saved TVET listings', planner.tvetOfferingIds.length],
          ].map(([label, value]) => <div key={String(label)} className="rounded-2xl bg-white/85 p-4"><strong className="font-display block text-3xl">{value}</strong><span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{label}</span></div>)}
        </div>

        <div className="mt-8 rounded-3xl bg-white/85 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="label-caps">Your checklist</p><h3 className="font-display text-xl font-semibold">Personalised next steps</h3></div>
            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: 'var(--ok-green)', color: 'var(--ok-ink)' }}>{nextSteps.length} steps to review</span>
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>{nextSteps.map((step) => <li key={step}>{step}</li>)}</ol>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => window.print()} className="rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: 'var(--ok-ink)' }}>Print planner / results</button>
            <button type="button" onClick={downloadSummary} className="rounded-full border px-4 py-2 text-xs font-bold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>Download summary to share privately</button>
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}><input type="checkbox" checked={includeMarks} onChange={(e) => setIncludeMarks(e.target.checked)} /> Include subject marks in exported summary (off by default)</label>
            {planner.programmeIds.length + planner.universityIds.length + planner.tvetColleges.length + planner.tvetOfferingIds.length > 0 && <button type="button" onClick={onClear} className="text-xs font-semibold underline" style={{ color: 'var(--ok-coral)' }}>Clear planner lists</button>}
          </div>
          {shareStatus && <p role="status" className="mt-3 text-xs" style={{ color: 'var(--ok-teal-deep)' }}>{shareStatus}</p>}
        </div>

        <div className="mt-10 grid gap-6">
          <div id="planner-find" className={activeStep === 'find' ? 'block scroll-mt-24 rounded-3xl bg-white/85 p-5' : 'hidden'}>
            <p className="label-caps">Step 01 · Build your shortlist</p>
            <h3 className="font-display text-xl font-semibold">Find and save programmes</h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Search by course, faculty, university or programme code. Save anything you may want to consider.</p>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all university programme records…" aria-label="Search programmes to save" className="mt-3 w-full rounded-xl border bg-white px-4 py-3 text-sm" />
            <ul className="mt-4 space-y-2">
              {searchResults.map((course) => {
                const saved = planner.programmeIds.includes(course.id)
                const compared = planner.compareIds.includes(course.id)
                return (
                  <li key={course.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3 text-xs">
                    <div><p className="font-semibold">{course.name}</p><p style={{ color: 'var(--ok-ink-soft)' }}>{UNIVERSITY_MAP[course.uni]?.short} · {formatProgrammeThreshold(course)}</p></div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => onToggleProgramme(course.id)} className="rounded-full border px-2.5 py-1 font-semibold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>{saved ? 'Saved ✓' : '+ Save'}</button>
                      {saved && <button type="button" onClick={() => onToggleCompare(course.id)} className="rounded-full border px-2.5 py-1 font-semibold">{compared ? 'Comparing ✓' : 'Compare'}</button>}
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setActiveStep('compare')} className="rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ background: 'var(--ok-indigo)' }}>
                Next: Compare choices →
              </button>
            </div>
          </div>

          <div id="planner-compare" className={activeStep === 'compare' ? 'block scroll-mt-24 rounded-3xl bg-white/85 p-5' : 'hidden'}>
            <p className="label-caps">Step 02 · Make a decision</p>
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-display text-xl font-semibold">Compare shortlisted programmes</h3><span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{compareProgrammes.length} / 4 selected for comparison</span></div>
            {compareProgrammes.length === 0 ? <p className="mt-4 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Save programmes on the left and click “Compare” on up to four of them.</p> : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead><tr><th className="border-b p-2">Feature</th>{compareProgrammes.map((course) => <th key={course.id} className="border-b p-2 align-top">{course.name}<br /><span className="font-normal">{UNIVERSITY_MAP[course.uni]?.short}</span><button type="button" onClick={() => onToggleCompare(course.id)} className="mt-1 block text-xs font-normal underline">Remove</button></th>)}</tr></thead>
                  <tbody>
                    {[
                      ['Published threshold / method', (c: typeof compareProgrammes[number]) => formatProgrammeThreshold(c)],
                      ['Qualification type', (c: typeof compareProgrammes[number]) => qualificationTypeLabel(c)],
                      ['Programme code', (c: typeof compareProgrammes[number]) => c.programmeCode ?? 'Not stated'],
                      ['Subject requirements', (c: typeof compareProgrammes[number]) => c.requirements.length ? c.requirements.map((r) => `${r.label} (${r.min || r.publishedThresholdText || r.publishedTotalPoints || 'see rule'})`).join('; ') : 'No encoded subject minimum — verify prospectus'],
                      ['Campuses', (c: typeof compareProgrammes[number]) => c.campuses?.join(', ') || 'Not stated in record'],
                      ['Intake / source year', (c: typeof compareProgrammes[number]) => c.sourceYear ? String(c.sourceYear) : 'Intake year not stated'],
                      ['Published closing date', (c: typeof compareProgrammes[number]) => c.applicationDeadline ?? 'Not stated — check official page'],
                      ['Official source', (c: typeof compareProgrammes[number]) => c.programmeSourceUrl ? 'View source ↗' : 'University website ↗'],
                    ].map(([label, render]) => <tr key={label as string}><th className="border-b p-2 align-top">{label as string}</th>{compareProgrammes.map((course) => {
                      const content = (render as (c: typeof course) => string)(course)
                      const key = (label as string) === 'Official source'
                      return <td key={course.id} className="border-b p-2 align-top">{key ? <a href={course.programmeSourceUrl ?? UNIVERSITY_MAP[course.uni]?.website} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>{content}</a> : content}</td>
                    })}</tr>)}
                  </tbody>
                </table>
              </div>
            )}
            <div className="mt-5 flex flex-wrap justify-between gap-3">
              <button type="button" onClick={() => setActiveStep('find')} className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>
                ← Back to shortlist
              </button>
              <button type="button" onClick={() => setActiveStep('calendar')} className="rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ background: 'var(--ok-indigo)' }}>
                Next: Application dates →
              </button>
            </div>
          </div>
        </div>

        <div id="planner-calendar" className={activeStep === 'calendar' ? 'mt-10 block scroll-mt-24 rounded-3xl bg-white/85 p-5 md:p-6' : 'hidden'}>
          <p className="label-caps">Step 03 · Get ready</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><h3 className="font-display text-2xl font-semibold">Application &amp; registration dates</h3><p className="mt-1 max-w-3xl text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Dates come only from stored source-linked programme notices and official institutional calendar events. Opening dates are not guessed; expired dates never imply reopening; registration is never admission.</p></div>
            <div className="flex flex-wrap gap-2 text-xs">
              <select value={uniFilter} onChange={(e) => setUniFilter(e.target.value)} aria-label="Filter calendar by university" className="rounded-lg border bg-white px-3 py-2"><option value="all">All universities</option>{UNIVERSITIES.map((u) => <option key={u.id} value={u.id}>{u.short}</option>)}</select>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)} aria-label="Filter calendar event type" className="rounded-lg border bg-white px-3 py-2"><option value="all">Applications + registration + calendar</option><option value="application">Application closing dates</option><option value="registration">Registration milestones</option></select>
              <select value={calendarScope} onChange={(e) => setCalendarScope(e.target.value as typeof calendarScope)} aria-label="Show upcoming or expired dates" className="rounded-lg border bg-white px-3 py-2"><option value="upcoming">Upcoming dates only</option><option value="all">Include expired published dates</option></select>
            </div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {filteredCalendar.slice(0, 40).map((item) => <article key={item.id} className="rounded-xl border bg-white p-4 text-xs"><div className="flex flex-wrap justify-between gap-2"><span className="font-semibold">{item.institution}</span><span className="rounded-full bg-black/[0.05] px-2 py-1">{item.category} · academic year {item.academicYear}</span></div><p className="mt-2 text-sm font-semibold">{item.title}</p><p className="mt-1"><time dateTime={item.date}>{item.date}</time>{item.endDate ? ` – ${item.endDate}` : ''}</p><p className="mt-1" style={{ color: item.status === 'passed' ? 'var(--ok-coral)' : 'var(--ok-ink-soft)' }}>{item.statusLabel}</p><div className="mt-2 flex flex-wrap gap-3 font-semibold text-[var(--ok-indigo)]"><a href={item.sourceUrl} target="_blank" rel="noreferrer" className="underline">Official date source ↗</a>{item.universityId && <a href={UNIVERSITY_MAP[item.universityId]?.website} target="_blank" rel="noreferrer" className="underline">Official institution / application portal ↗</a>}</div></article>)}
          </div>
          {filteredCalendar.length === 0 && <p className="mt-5 rounded-xl bg-white p-4 text-sm">No upcoming dates match this view. Switch to “Include expired published dates” for historical reference, or open official admission portals for any newly announced late cycle.</p>}
          <div className="mt-5 grid gap-3 rounded-2xl bg-black/[0.03] p-4 text-xs md:grid-cols-3" style={{ color: 'var(--ok-ink-soft)' }}>
            <p><strong className="block text-black">Common application documents (confirm exact list)</strong>Certified ID, Grade 11/final Grade 12 report or certificate, proof of residence where requested, and qualification documents for mature/international applicants.</p>
            <p><strong className="block text-black">Fees and late applications</strong>Bokamoso shows a fee only where an official source value has been transcribed; otherwise “not stated”. Late dates are omitted unless officially confirmed. Never assume reopening.</p>
            <p><strong className="block text-black">NSFAS funding</strong>Admission and funding are separate. Check current household income, citizenship and prior-funding rules on the <a href="https://www.nsfas.org.za/" target="_blank" rel="noreferrer" className="font-semibold underline">official NSFAS website</a>. Funding is not guaranteed by meeting admission minimums.</p>
          </div>
          <div className="mt-5">
            <button type="button" onClick={() => setActiveStep('compare')} className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>
              ← Back to compare
            </button>
          </div>
        </div>

        {(planner.universityIds.length > 0 || planner.tvetColleges.length > 0 || savedTvetOfferings.length > 0) && (
          <div className="mt-8 rounded-3xl bg-white/85 p-5 text-xs">
            <h3 className="font-display text-xl font-semibold">Other saved lists</h3>
            {planner.universityIds.length > 0 && <div className="mt-3"><p className="font-semibold">Universities</p><div className="mt-2 flex flex-wrap gap-2">{planner.universityIds.map((id) => <button type="button" key={id} onClick={() => onToggleUniversity(id)} className="rounded-full border px-3 py-1.5">{UNIVERSITY_MAP[id]?.short} ×</button>)}</div></div>}
            {planner.tvetColleges.length > 0 && <div className="mt-3"><p className="font-semibold">TVET colleges</p><div className="mt-2 flex flex-wrap gap-2">{planner.tvetColleges.map((name) => <button type="button" key={name} onClick={() => onToggleTvetCollege(name)} className="rounded-full border px-3 py-1.5">{name} ×</button>)}</div></div>}
            {savedTvetOfferings.length > 0 && <div className="mt-3 space-y-2"><p className="font-semibold">TVET programme listings</p>{savedTvetOfferings.map((offering) => <div key={offering.id} className="flex flex-wrap justify-between gap-2 rounded-xl border bg-white p-3"><span>{offering.programme} — {offering.college} ({offering.system}, {offering.levelLabel})</span><a href={offering.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline text-[var(--ok-indigo)]">Official source ↗</a></div>)}</div>}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">{TVET_COLLEGES.length === 50 ? null : null}{UNIVERSITIES.map((uni) => <button key={uni.id} type="button" onClick={() => onToggleUniversity(uni.id)} className="rounded-full border bg-white px-2.5 py-1" title={`Toggle ${uni.name} in saved universities`}>{planner.universityIds.includes(uni.id) ? '✓ ' : '+ '}{uni.short}</button>)}</div>
      </div>
    </section>
  )
}
