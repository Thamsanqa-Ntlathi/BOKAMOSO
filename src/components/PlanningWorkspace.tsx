import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { COURSES } from '@/data/active-courses'
import { TVET_COLLEGES } from '@/data/tvet'
import { ALL_TVET_OFFERINGS } from '@/data/tvetExpanded'
import { UNIVERSITIES, UNIVERSITY_MAP } from '@/data/universities'
import { buildApplicationCalendar, buildPersonalNextSteps, formatProgrammeThreshold, qualificationTypeLabel } from '@/lib/planner'
import type { PlannerState } from '@/hooks/usePlanner'
import { APPLICATION_STAGES } from '@/hooks/usePlanner'
import { CAREERS } from '@/data/careers'

const escapeExportHtml = (value: unknown): string => {
  const entities: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character] ?? character)
}

const safeExportUrl = (value?: string | null): string => {
  if (!value) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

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

  const todayIso = new Date().toISOString().slice(0, 10)
  const submitMilestone = (event: React.FormEvent) => {
    event.preventDefault()
    if (!milestoneTitle.trim() || !milestoneDate) { setMilestoneError('Enter both a milestone title and a date.'); return }
    const added = onAddMilestone(milestoneTitle, milestoneDate)
    if (!added) { setMilestoneError('Please check the title (up to 120 characters) and date.'); return }
    setMilestoneTitle(''); setMilestoneDate(''); setMilestoneError('')
  }

  const downloadPlan = () => {
    const escape = escapeExportHtml
    const today = new Date()
    const dateKey = today.toISOString().slice(0, 10)
    const dateLabel = new Intl.DateTimeFormat('en-ZA', { day: '2-digit', month: 'long', year: 'numeric' }).format(today)
    const learnerName = profile.name.trim() || 'Your personal study plan'
    const gradeLabel = profile.grade === 'matriculated' ? 'Already matriculated' : `Grade ${profile.grade}`
    const section = (eyebrow: string, title: string, content: string) => `
      <section class="report-section">
        <div class="section-heading"><span>${escape(eyebrow)}</span><h2>${escape(title)}</h2></div>
        ${content}
      </section>`
    const empty = '<p class="empty">Nothing saved here yet. You can add options in your BOKAMOSO workspace.</p>'
    const chips = (items: string[]) => items.length
      ? `<div class="chips">${items.map((item) => `<span class="chip">${escape(item)}</span>`).join('')}</div>`
      : empty
    const programmes = savedProgrammes.length
      ? `<div class="item-grid">${savedProgrammes.map((course) => {
          const university = UNIVERSITY_MAP[course.uni]
          const source = safeExportUrl(course.programmeSourceUrl ?? university?.website)
          return `<article class="item-card">
            <p class="item-kicker">${escape(university?.name ?? course.uni)}</p>
            <h3>${escape(course.name)}</h3>
            <p class="item-detail">${escape(formatProgrammeThreshold(course))}</p>
            <p class="item-detail">${escape(qualificationTypeLabel(course))}${course.programmeCode ? ` · Code ${escape(course.programmeCode)}` : ''}</p>
            ${source ? `<a href="${escape(source)}" target="_blank" rel="noreferrer">Check official programme source ↗</a>` : '<span class="item-detail">Check the institution’s official prospectus.</span>'}
          </article>`
        }).join('')}</div>`
      : empty
    const progress = savedProgrammes.length
      ? `<div class="item-grid">${savedProgrammes.map((course) => {
          const university = UNIVERSITY_MAP[course.uni]
          const stage = planner.applicationStages[course.id] ?? 0
          return `<article class="item-card compact">
            <p class="item-kicker">${escape(university?.short ?? course.uni)}</p>
            <h3>${escape(course.name)}</h3>
            <p class="status-pill">${escape(APPLICATION_STAGES[stage] ?? APPLICATION_STAGES[0])}</p>
            ${course.applicationDeadline ? `<p class="item-detail">Closing date on record: ${escape(course.applicationDeadline)}</p>` : ''}
          </article>`
        }).join('')}</div>`
      : empty
    const tvetRows = savedTvetOfferings.length
      ? `<div class="item-grid">${savedTvetOfferings.map((offering) => {
          const source = safeExportUrl(offering.sourceUrl)
          return `<article class="item-card compact">
            <p class="item-kicker">TVET programme</p>
            <h3>${escape(offering.programme)}</h3>
            <p class="item-detail">${escape(offering.college)} · ${escape(offering.system)} · ${escape(offering.levelLabel)}</p>
            ${source ? `<a href="${escape(source)}" target="_blank" rel="noreferrer">Official listing ↗</a>` : ''}
          </article>`
        }).join('')}</div>`
      : empty
    const careers = savedCareers.length
      ? `<div class="item-grid">${savedCareers.map((career) => {
          const source = safeExportUrl(career.sources[0]?.url)
          return `<article class="item-card compact">
            <p class="item-kicker">${escape(career.category)}</p><h3>${escape(career.title)}</h3>
            ${source ? `<a href="${escape(source)}" target="_blank" rel="noreferrer">Career information ↗</a>` : ''}
          </article>`
        }).join('')}</div>`
      : empty
    const milestones = planner.milestones.length
      ? `<ul class="timeline">${planner.milestones.map((milestone) => `<li><time>${escape(milestone.date)}</time><span>${escape(milestone.title)}</span></li>`).join('')}</ul>`
      : empty
    const nextStepList = nextSteps.length
      ? `<ol class="next-steps">${nextSteps.map((step) => `<li>${escape(step)}</li>`).join('')}</ol>`
      : empty
    const marks = includeMarks
      ? section('PRIVATE PROFILE', 'Your entered subject marks', `<div class="table-wrap"><table><thead><tr><th>Subject</th><th>Mark</th></tr></thead><tbody>${profile.subjects.map((row) => `<tr><td>${escape(row.subject.replaceAll('-', ' '))}</td><td>${row.mark === '' ? 'Not entered' : `${escape(row.mark)}%`}</td></tr>`).join('')}</tbody></table></div>`)
      : section('PRIVACY', 'Your marks stay private', '<p class="section-copy">Individual subject marks have been left out of this downloaded plan. You can include them from the BOKAMOSO planner export settings when you need a private copy.</p>')
    const counts = [
      ['Saved programmes', savedProgrammes.length],
      ['Universities', planner.universityIds.length],
      ['TVET colleges', planner.tvetColleges.length],
      ['Career ideas', savedCareers.length],
      ['Milestones', planner.milestones.length],
    ]
    const report = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>BOKAMOSO | My Plan</title>
<style>
:root{color-scheme:light;--navy:#14213f;--blue:#263d70;--purple:#563b83;--gold:#d9b76e;--ink:#17233e;--muted:#5e6880;--paper:#f6f7fb;--line:#e0e5ef}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.toolbar{position:sticky;top:0;z-index:3;display:flex;justify-content:center;padding:13px;background:rgba(246,247,251,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.toolbar button{border:0;border-radius:999px;padding:12px 22px;background:linear-gradient(110deg,var(--gold),#f4e4ba);color:#19233d;font-weight:800;cursor:pointer}
.sheet{width:min(100% - 32px,980px);margin:28px auto 48px;background:white;border:1px solid #e3e7f0;border-radius:26px;overflow:hidden;box-shadow:0 24px 70px rgba(20,33,63,.11)}
.cover{position:relative;overflow:hidden;padding:42px clamp(22px,5vw,56px) 38px;color:white;background:radial-gradient(circle at 88% 10%,rgba(217,183,110,.34),transparent 18rem),linear-gradient(120deg,var(--navy),var(--blue) 58%,var(--purple))}
.brand{display:flex;align-items:center;gap:12px;font-weight:900;letter-spacing:.12em}
.brand-mark{display:grid;place-items:center;width:42px;height:42px;border:1px solid rgba(255,255,255,.35);border-radius:14px;background:rgba(255,255,255,.11);color:var(--gold);font-size:20px}
.brand small{display:block;color:rgba(255,255,255,.67);font-size:9px;letter-spacing:.24em}
.cover h1{margin:38px 0 4px;font-size:clamp(34px,7vw,60px);line-height:1.02;letter-spacing:-.055em}
.cover h1 span{color:#f0d58a}
.cover-subtitle{margin:10px 0 0;color:rgba(255,255,255,.8);font-size:16px}
.cover-meta{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.cover-meta span{padding:7px 12px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(255,255,255,.08);font-size:12px;color:#fff}
.metrics{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;padding:20px clamp(18px,4vw,44px);background:#f7f8fc;border-bottom:1px solid var(--line)}
.metric{padding:12px;border:1px solid var(--line);border-radius:16px;background:white}
.metric span{display:block;color:var(--muted);font-size:10px;line-height:1.3}.metric b{display:block;margin-top:7px;color:var(--blue);font-size:25px;line-height:1.1}
.report-content{padding:8px clamp(20px,4.5vw,48px) 38px}
.report-section{padding:26px 0;border-bottom:1px solid var(--line);break-inside:avoid}
.section-heading span,.item-kicker{color:#887044;font-size:10px;font-weight:900;letter-spacing:.17em;text-transform:uppercase}
.section-heading h2{margin:4px 0 12px;font-size:22px;line-height:1.2;letter-spacing:-.035em;color:var(--navy)}
.section-copy,.item-detail{color:var(--muted);font-size:13px}
.item-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.item-card{padding:17px;border:1px solid var(--line);border-radius:17px;background:linear-gradient(145deg,#fff,#f9faff);break-inside:avoid}
.item-card h3{margin:4px 0 7px;font-size:16px;line-height:1.35;color:var(--ink)}
.item-kicker{margin:0}
.item-detail{margin:5px 0}
.item-card a{display:inline-block;margin-top:8px;color:#4b3b7d;font-size:12px;font-weight:800;text-decoration:underline;text-underline-offset:3px}
.item-card.compact{padding:14px}
.chips{display:flex;flex-wrap:wrap;gap:9px}
.chip,.status-pill{display:inline-flex;padding:7px 11px;border-radius:999px;background:#eeeafa;color:#45356f;font-size:12px;font-weight:750}
.timeline,.next-steps{display:grid;gap:10px;padding:0;list-style:none}
.timeline li{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:13px}
.timeline time{min-width:110px;color:#6e5a36;font-size:12px;font-weight:800}
.timeline span{font-weight:650}
.next-steps{counter-reset:step}
.next-steps li{counter-increment:step;display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:13px;background:#f5f6fb;color:var(--muted);font-size:13px}
.next-steps li:before{content:counter(step,decimal-leading-zero);color:#8a7045;font-weight:900}
.table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:11px 13px;border-bottom:1px solid var(--line);text-align:left}th{background:#f5f6fb;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.08em}tr:last-child td{border-bottom:0}
.empty{margin:0;padding:15px;border:1px dashed #cbd2e0;border-radius:14px;color:var(--muted);font-size:13px}
.disclaimer{margin-top:24px;padding:17px;border:1px solid #eadfca;border-radius:16px;background:#fffaf0;color:#695c42;font-size:12px}
.footer{padding:22px clamp(20px,4.5vw,48px);background:#f7f8fc;color:var(--muted);font-size:11px}
.footer strong{color:var(--blue);letter-spacing:.08em}
@media(max-width:640px){.sheet{width:min(100% - 18px,980px);margin:10px auto 22px;border-radius:18px}.cover{padding:28px 20px}.cover h1{margin-top:28px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr));padding:14px}.metric:last-child{grid-column:span 2}.report-content{padding:4px 18px 24px}.item-grid{grid-template-columns:1fr}.report-section{padding:20px 0}}
@media print{body{background:white}.toolbar{display:none}.sheet{width:100%;margin:0;border:0;border-radius:0;box-shadow:none}.cover{-webkit-print-color-adjust:exact;print-color-adjust:exact}.metrics,.metric,.item-card,.chip,.status-pill,.disclaimer,.footer{ -webkit-print-color-adjust:exact;print-color-adjust:exact}.report-section,.item-card,.timeline li{break-inside:avoid}a{color:inherit;text-decoration:none}}
</style>
</head>
<body>
<div class="toolbar"><button type="button" onclick="window.print()">Print / Save as PDF</button></div>
<main class="sheet">
<header class="cover">
  <div class="brand"><span class="brand-mark">B</span><span>BOKAMOSO<small>YOUR FUTURE · YOUR DIRECTION</small></span></div>
  <h1>${escape(learnerName)}<br><span>My future plan.</span></h1>
  <p class="cover-subtitle">A personal roadmap for the opportunities you want to explore next.</p>
  <div class="cover-meta"><span>${escape(gradeLabel)}</span><span>Prepared ${escape(dateLabel)}</span><span>Private planning document</span></div>
</header>
<div class="metrics">${counts.map(([label,value]) => `<div class="metric"><span>${escape(label)}</span><b>${escape(value)}</b></div>`).join('')}</div>
<div class="report-content">
  ${section('YOUR SHORTLIST','University programmes',programmes)}
  ${section('YOUR SAVED OPTIONS','Universities',chips(planner.universityIds.map((id) => UNIVERSITY_MAP[id]?.name ?? id)))}
  ${section('VOCATIONAL PATHWAYS','TVET colleges',chips(planner.tvetColleges))}
  ${section('COURSES & CAMPUSES','Saved TVET programmes',tvetRows)}
  ${section('FUTURE POSSIBILITIES','Career ideas',careers)}
  ${section('APPLICATION PREPARATION','Your progress tracker',progress)}
  ${section('YOUR TARGET DATES','Personal milestones',milestones)}
  ${section('ONE STEP AT A TIME','Recommended next steps',nextStepList)}
  ${marks}
  <div class="disclaimer"><strong>Important:</strong> This is a planning document, not an admission offer or funding decision. Entry requirements, APS methods, course availability and closing dates can change. Confirm every detail with the institution’s current official prospectus and application portal before applying.</div>
</div>
<footer class="footer"><strong>BOKAMOSO</strong> · Clear guidance. More than one path forward.<br>Generated locally from your BOKAMOSO planning workspace. Your saved plan is not submitted to any institution.</footer>
</main>
</body>
</html>`
    const blob = new Blob([report], { type: 'text/html;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = `BOKAMOSO-My-Plan-${dateKey}.html`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)
    setShareStatus('Your branded BOKAMOSO plan has downloaded. Open the file and choose “Print / Save as PDF” to keep a PDF copy.')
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
            <button type="button" onClick={downloadPlan} className="rounded-full border px-4 py-2 text-xs font-bold" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>Download my BOKAMOSO plan</button>
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}><input type="checkbox" checked={includeMarks} onChange={(e) => setIncludeMarks(e.target.checked)} /> Include my subject marks in the download (off by default)</label>
            {planner.programmeIds.length + planner.universityIds.length + planner.tvetColleges.length + planner.tvetOfferingIds.length + planner.careerIds.length + planner.milestones.length > 0 && <button type="button" onClick={onClear} className="text-xs font-semibold underline" style={{ color: 'var(--ok-coral)' }}>Clear planner lists</button>}
          </div>
          <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>The download is a branded, print-ready BOKAMOSO document. Open it and select “Print / Save as PDF” for a PDF copy.</p>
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
