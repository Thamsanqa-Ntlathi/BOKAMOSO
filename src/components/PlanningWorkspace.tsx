import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { COURSES } from '@/data/active-courses'
import { TVET_COLLEGES } from '@/data/tvet'
import { ALL_TVET_OFFERINGS } from '@/data/tvetExpanded'
import { UNIVERSITIES, UNIVERSITY_MAP } from '@/data/universities'
import { buildApplicationCalendar, buildPersonalNextSteps, buildPlannerSummaryText, formatProgrammeThreshold, qualificationTypeLabel } from '@/lib/planner'
import type { PlannerState } from '@/hooks/usePlanner'
import { APPLICATION_STAGES } from '@/hooks/usePlanner'
import { CAREERS } from '@/data/careers'

interface Props {
  profile: LearnerProfile
  planner: PlannerState
  onToggleProgramme: (id: string) => void
  onToggleCompare: (id: string) => void
  onToggleUniversity: (id: string) => void
  onToggleTvetCollege: (name: string) => void
  onToggleCareer: (id: string) => void
  onSetApplicationStage: (id: string, stage: number) => void
  onAddMilestone: (title: string, date: string) => boolean
  onRemoveMilestone: (id: string) => void
  onClear: () => void
}

export default function PlanningWorkspace({
  profile, planner, onToggleProgramme, onToggleCompare, onToggleUniversity, onToggleTvetCollege,
  onToggleCareer, onSetApplicationStage, onAddMilestone, onRemoveMilestone, onClear,
}: Props) {
  const [query, setQuery] = useState('')
  const [uniFilter, setUniFilter] = useState('all')
  const [calendarScope, setCalendarScope] = useState<'upcoming' | 'all'>('upcoming')
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'application' | 'registration'>('all')
  const [includeMarks, setIncludeMarks] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDate, setMilestoneDate] = useState('')
  const [milestoneError, setMilestoneError] = useState('')

  const savedProgrammes = planner.programmeIds.map((id) => COURSES.find((course) => course.id === id)).filter((course): course is NonNullable<typeof course> => Boolean(course))
  const compareProgrammes = planner.compareIds.map((id) => COURSES.find((course) => course.id === id)).filter((course): course is NonNullable<typeof course> => Boolean(course))
  const savedTvetOfferings = planner.tvetOfferingIds.map((id) => ALL_TVET_OFFERINGS.find((offering) => offering.id === id)).filter((offering): offering is NonNullable<typeof offering> => Boolean(offering))
  const savedCareers = planner.careerIds.map((id) => CAREERS.find((career) => career.id === id)).filter((career): career is NonNullable<typeof career> => Boolean(career))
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

  const summaryText = () => {
    const base = buildPlannerSummaryText(profile, savedProgrammes, {
      universityNames: planner.universityIds.map((id) => UNIVERSITY_MAP[id]?.name ?? id),
      tvetCollegeNames: planner.tvetColleges,
      tvetOfferingTitles: savedTvetOfferings.map((offering) => `${offering.programme} — ${offering.college} (${offering.levelLabel})`),
    }, includeMarks)
    const trackerLines = savedProgrammes.length
      ? ['', 'Personal application progress (tracked by you, never submitted by Bokamoso):', ...savedProgrammes.map((course) => `- ${course.name} (${UNIVERSITY_MAP[course.uni]?.short ?? course.uni}): ${APPLICATION_STAGES[planner.applicationStages[course.id] ?? 0]}`)]
      : []
    const careerLines = savedCareers.length ? ['', 'Saved careers:', ...savedCareers.map((career) => `- ${career.title} (${career.category})`)] : []
    const milestoneLines = planner.milestones.length ? ['', 'Personal milestones:', ...planner.milestones.map((m) => `- ${m.date}: ${m.title}`)] : []
    return [base, ...trackerLines, ...careerLines, ...milestoneLines].join('\n')
  }

  const todayIso = new Date().toISOString().slice(0, 10)
  const submitMilestone = (event: React.FormEvent) => {
    event.preventDefault()
    if (!milestoneTitle.trim() || !milestoneDate) { setMilestoneError('Enter both a milestone title and a date.'); return }
    const added = onAddMilestone(milestoneTitle, milestoneDate)
    if (!added) { setMilestoneError('Please check the title (up to 120 characters) and date.'); return }
    setMilestoneTitle(''); setMilestoneDate(''); setMilestoneError('')
  }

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

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
          {[
            ['Saved programmes', planner.programmeIds.length], ['Saved careers', planner.careerIds.length], ['Saved universities', planner.universityIds.length],
            ['TVET colleges shortlisted', planner.tvetColleges.length], ['Saved TVET listings', planner.tvetOfferingIds.length],
          ].map(([label, value]) => <div key={String(label)} className="rounded-2xl bg-white/85 p-4"><strong className="font-display block text-3xl">{value}</strong><span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{label}</span></div>)}
        </div>

        <div className="mt-8 rounded-3xl bg-white/85 p-5 md:p-6">
          <h3 className="font-display text-xl font-semibold">Personalised next steps</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>{nextSteps.map((step) => <li key={step}>{step}</li>)}</ol>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => window.print()} className="rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: 'var(--ok-ink)' }}>Print planner / results</button>
            <button type="button" onClick={downloadSummary} className="rounded-full border px-4 py-2 text-xs font-bold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>Download summary to share privately</button>
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}><input type="checkbox" checked={includeMarks} onChange={(e) => setIncludeMarks(e.target.checked)} /> Include subject marks in exported summary (off by default)</label>
            {planner.programmeIds.length + planner.universityIds.length + planner.tvetColleges.length + planner.tvetOfferingIds.length + planner.careerIds.length + planner.milestones.length > 0 && <button type="button" onClick={onClear} className="text-xs font-semibold underline" style={{ color: 'var(--ok-coral)' }}>Clear planner lists</button>}
          </div>
          {shareStatus && <p role="status" className="mt-3 text-xs" style={{ color: 'var(--ok-teal-deep)' }}>{shareStatus}</p>}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl bg-white/85 p-5">
            <h3 className="font-display text-xl font-semibold">Find and save programmes</h3>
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
          </div>

          <div className="rounded-3xl bg-white/85 p-5">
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
          </div>
        </div>

        {/* Application progress tracker + personal milestones */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="planner-block rounded-3xl bg-white/85 p-5 md:p-6">
            <h3 className="font-display text-2xl font-semibold">Application progress tracker</h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Personal organisation only — updating a stage here never submits an application or contacts an institution.</p>
            {savedProgrammes.length === 0 ? (
              <p className="mt-4 rounded-xl bg-black/[0.04] p-4 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Save programmes below or from your results to start tracking each application stage.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {savedProgrammes.map((course) => {
                  const stage = planner.applicationStages[course.id] ?? 0
                  return (
                    <li key={course.id} className="rounded-2xl border bg-white p-4 text-xs" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{course.name} <span style={{ color: 'var(--ok-ink-soft)' }}>({UNIVERSITY_MAP[course.uni]?.short})</span></p>
                        <span className="rounded-full px-2.5 py-1 font-bold text-white" style={{ background: stage >= 4 ? 'var(--ok-teal-deep)' : 'var(--ok-ink)' }}>{stage + 1} / {APPLICATION_STAGES.length}</span>
                      </div>
                      <label className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="font-semibold">Stage</span>
                        <select
                          value={stage}
                          onChange={(event) => onSetApplicationStage(course.id, Number(event.target.value))}
                          aria-label={`Application stage for ${course.name}`}
                          className="min-h-10 flex-1 rounded-xl border bg-white px-3 py-2 text-xs"
                        >
                          {APPLICATION_STAGES.map((label, index) => <option key={label} value={index}>{index + 1}. {label}</option>)}
                        </select>
                      </label>
                      {course.applicationDeadline && <p className="mt-2" style={{ color: 'var(--ok-ink-soft)' }}>Published closing date on record: {course.applicationDeadline}</p>}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="planner-block rounded-3xl bg-white/85 p-5 md:p-6">
            <h3 className="font-display text-2xl font-semibold">Personal milestones</h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Add your own goals — for example document certification, campus visits or checking NSFAS dates.</p>
            <form onSubmit={submitMilestone} className="no-print mt-4 flex flex-wrap items-end gap-2">
              <label className="min-w-[180px] flex-1 text-xs font-semibold">Milestone title
                <input value={milestoneTitle} onChange={(e) => setMilestoneTitle(e.target.value)} aria-label="New milestone title" placeholder="Certify Grade 11 report" maxLength={120} className="mt-1 min-h-11 w-full rounded-xl border bg-white px-3 py-2 text-sm font-normal" />
              </label>
              <label className="text-xs font-semibold">Target date
                <input type="date" value={milestoneDate} onChange={(e) => setMilestoneDate(e.target.value)} aria-label="New milestone date" className="mt-1 block min-h-11 rounded-xl border bg-white px-3 py-2 text-sm font-normal" />
              </label>
              <button type="submit" className="min-h-11 cursor-pointer rounded-full px-5 py-2 text-xs font-bold text-white" style={{ background: 'var(--ok-ink)' }}>Add milestone</button>
            </form>
            {milestoneError && <p role="alert" className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-coral)' }}>{milestoneError}</p>}
            {planner.milestones.length === 0 ? (
              <p className="mt-4 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>No personal milestones added yet.</p>
            ) : (
              <ul className="mt-4 space-y-2 text-xs">
                {planner.milestones.map((m) => {
                  const past = m.date < todayIso
                  return (
                    <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                      <div><p className="font-semibold">{m.title}</p><p style={{ color: past ? 'var(--ok-coral)' : 'var(--ok-teal-deep)' }}><time dateTime={m.date}>{m.date}</time> · {past ? 'Date passed — update or remove if done' : 'Upcoming'}</p></div>
                      <button type="button" onClick={() => onRemoveMilestone(m.id)} className="cursor-pointer font-semibold underline" style={{ color: 'var(--ok-ink-soft)' }}>Remove</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {savedCareers.length > 0 && (
          <div className="planner-block mt-6 rounded-3xl bg-white/85 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-semibold">Saved careers ({savedCareers.length})</h3>
              <a href="#careers" className="text-xs font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Explore more careers →</a>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedCareers.map((career) => (
                <div key={career.id} className="rounded-2xl border bg-white p-3 text-xs" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                  <p className="font-bold" style={{ color: 'var(--ok-teal-deep)' }}>{career.category}</p>
                  <p className="mt-1 font-semibold">{career.title}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <a href={career.sources[0]?.url} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Professional source ↗</a>
                    <button type="button" onClick={() => onToggleCareer(career.id)} className="cursor-pointer font-semibold underline" style={{ color: 'var(--ok-ink-soft)' }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 rounded-3xl bg-white/85 p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><h3 className="font-display text-2xl font-semibold">Central application &amp; registration calendar</h3><p className="mt-1 max-w-3xl text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Dates come only from stored source-linked programme notices and official institutional calendar events. Opening dates are not guessed; expired dates never imply reopening; registration is never admission.</p></div>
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
