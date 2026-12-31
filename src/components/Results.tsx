import { useEffect, useMemo, useRef, useState } from 'react'
import type { CourseMatch, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { computeAps, getApsScaleDisplayLabel, getProfileInputIssue } from '@/lib/aps'
import { getApsCompletionWarning, hasPublishedApsFloor, matchesForUniversity } from '@/lib/matching'
import { SUBJECTS, subjectLabel } from '@/data/subjects'
import { getApplicationDeadlineStatus, getCalendarEventStatus } from '@/lib/deadlines'
import { groupCourseMatchesBySector } from '@/lib/courseSectors'

interface Props {
  profile: LearnerProfile
  selected: string[]
  onChat: () => void
  onEdit: () => void
  onUpdateProfile: (patch: Partial<LearnerProfile>) => void
  savedProgrammeIds?: string[]
  onToggleProgramme?: (id: string) => void
  onOpenPlanner?: () => void
}

/** Animated count-up for the APS number */
function CountUp({ target, decimals = 0 }: { target: number; decimals?: number }) {
  const [value, setValue] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true
          const t0 = performance.now()
          const duration = 900
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / duration)
            const eased = 1 - Math.pow(1 - p, 3)
            setValue(parseFloat((target * eased).toFixed(decimals)))
            if (p < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [target, decimals])

  return (
    <span ref={ref}>
      {value.toFixed(decimals)}
    </span>
  )
}

const STATUS_STYLE: Record<CourseMatch['status'], { label: string; bg: string; fg: string }> = {
  qualify: { label: 'Listed minimums met', bg: 'var(--ok-green)', fg: 'var(--ok-ink)' },
  close: { label: 'Within reach', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  review: { label: 'Confirm with institution', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  miss: { label: 'Not yet', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
}

function MatchCard({ match, saved = false, onToggleSave }: { match: CourseMatch; saved?: boolean; onToggleSave?: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const uni = UNIVERSITY_MAP[match.course.uni]
  const st = STATUS_STYLE[match.status]
  const hasApsFloor = hasPublishedApsFloor(match.course)
  return (
    <div
      className="rounded-2xl border bg-white/80 transition-shadow hover:shadow-md"
      style={{ borderColor: 'rgba(0,0,0,0.07)' }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-start justify-between gap-3 p-5 text-left"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-lg leading-snug font-semibold">{match.course.name}</h4>
            <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: st.bg, color: st.fg }}>
              {st.label}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium" style={{ color: 'var(--ok-ink-soft)' }}>
            {match.course.faculty} · {match.course.scoreType === 'not-calculated'
              ? `${match.course.thresholdDescription ?? 'Separate faculty selection method'} · not scored`
              : uni.method === 'pending'
                ? (match.course.thresholdDescription
                ? `${match.course.thresholdDescription} · not scored`
                : match.course.minApsBySubject
                  ? `published minimums by subject: ${Object.entries(match.course.minApsBySubject).map(([subject, points]) => `${subjectLabel(subject)} ${points}`).join(' / ')} · not scored`
                    : `published threshold APS ${match.requiredAps} · not scored`)
                : !hasApsFloor
                  ? 'no numeric APS total stated · institutional score shown for context only'
                  : `needs ${uni.method === 'nmu' ? 'AS' : uni.method === 'ufs' ? 'AP' : 'APS'} ${match.requiredAps}${match.course.maxAps !== undefined ? `–${match.course.maxAps}` : ''}${match.course.apsBonusSubjects?.length ? ' including Category 3' : uni.method === 'nmu' ? '' : (uni.method === 'uwc' || match.aps.max !== uni.max) ? ` out of ${match.aps.max}` : ` ${uni.scaleLabel}`}`}
            {match.course.pathway ? ' · alternative route' : ''}
          </p>
          {match.status !== 'qualify' && match.gaps.length > 0 && !open && (
            <p className="mt-2 text-xs" style={{ color: 'var(--ok-coral)' }}>
              {match.gaps[0]}
              {match.gaps.length > 1 ? ` +${match.gaps.length - 1} more` : ''}
            </p>
          )}
        </div>
        <span className="mt-1 shrink-0 text-sm transition-transform" style={{ transform: open ? 'rotate(90deg)' : 'none', color: 'var(--ok-ink-soft)' }}>
          ›
        </span>
      </button>
      {open && (
        <div className="animate-rise border-t px-5 pt-4 pb-5" style={{ borderColor: 'rgba(0,0,0,0.07)' }}>
          {match.gaps.length > 0 && (
            <ul className="space-y-1 text-sm" style={{ color: 'var(--ok-coral)' }}>
              {match.gaps.map((g) => (
                <li key={g}>— {g}</li>
              ))}
            </ul>
          )}
          {uni.method === 'nmu' && (
            <div className="mt-3 rounded-xl border p-3 text-sm" style={{ borderColor: 'rgba(199,213,234,0.8)', background: 'rgba(232,238,247,0.92)', color: 'var(--ok-ink)' }}>
              <p className="font-semibold">NMU Applicant Score (AS): {match.aps.total} / {match.aps.max}</p>
              {match.aps.bonusPoints ? <p className="mt-1 text-xs">Includes the separate +{match.aps.bonusPoints} Quintile 1–3 Life Orientation bonus.</p> : null}
              <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>This is a raw-percentage score from six 20-credit subjects, not a points-band APS.</p>
            </div>
          )}
          {uni.method === 'cput' && match.aps.formulaLabel && (
            <div className="mt-3 rounded-xl border p-3 text-sm" style={{ borderColor: 'rgba(199,213,234,0.8)', background: 'rgba(232,238,247,0.92)', color: 'var(--ok-ink)' }}>
              <p className="font-semibold">This programme's CPUT APS: {match.aps.total.toFixed(1)} / {match.aps.max}</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{match.aps.formulaLabel}. The score is calculated using this qualification's published formula.</p>
            </div>
          )}
          {(match.course.apsMethod === 'smu-six-excl-lo' || match.course.apsMethod === 'uzulu-six-band7') && (
            <div className="mt-3 rounded-xl border p-3 text-sm" style={{ borderColor: 'rgba(199,213,234,0.8)', background: 'rgba(232,238,247,0.92)', color: 'var(--ok-ink)' }}>
              <p className="font-semibold">This programme's {uni.short} APS: {match.aps.total} / {match.aps.max}</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{match.course.apsMethod === 'smu-six-excl-lo' ? 'SMU BSc/BSc-ECP basket: six named subjects excluding Life Orientation on the 1–7 scale.' : 'UNIZULU FSAE basket: best six subjects excluding Life Orientation on the 1–7 scale.'}</p>
            </div>
          )}
          {match.course.note && (
            <p className="mt-2 text-sm italic" style={{ color: 'var(--ok-ink-soft)' }}>
              {match.course.note}
            </p>
          )}
          {uni.method === 'pending' && match.course.requirements.length > 0 && (
            <div className="mt-3 rounded-xl border p-3 text-sm" style={{ borderColor: 'rgba(199,213,234,0.72)', background: 'rgba(232,238,247,0.78)', color: 'var(--ok-ink)' }}>
              <p className="font-semibold">Published subject requirements (reference only)</p>
              <ul className="mt-2 space-y-1">
                {match.course.requirements.map((requirement, index) => {
                  const threshold = requirement.publishedThresholdText ?? (requirement.minimumBySubject
                    ? Object.entries(requirement.minimumBySubject).map(([subject, minimum]) => `${subjectLabel(subject)} ${minimum}%`).join(' or ')
                    : `${requirement.min}%`)
                  const count = requirement.minSubjects ? ` · ${requirement.minSubjects} distinct subjects` : ''
                  return <li key={`${requirement.label}-${index}`}>— {requirement.label}: {threshold}{count}</li>
                })}
              </ul>
              <p className="mt-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>These are transcribed entry requirements, not an eligibility decision. Confirm any alternatives and subject-count rules with the institution.</p>
            </div>
          )}
          {match.course.admissionAlternatives && match.course.admissionAlternatives.length > 0 && (
            <div className="mt-3 rounded-xl border p-3 text-sm" style={{ borderColor: 'rgba(199,213,234,0.8)', background: 'rgba(232,238,247,0.78)', color: 'var(--ok-ink)' }}>
              <p className="font-semibold">Separately published admission routes</p>
              <ul className="mt-2 space-y-3">
                {match.course.admissionAlternatives.map((route, index) => (
                  <li key={`${route.label}-${index}`}>
                    <p className="font-semibold">{route.label}</p>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{route.description}</p>
                    <a href={route.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex text-xs font-semibold underline decoration-2 underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                      Official route source →
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>These routes are listed separately because their source rules differ. Bokamoso does not combine their requirements or calculate a route-specific score; confirm the applicable route with the institution.</p>
            </div>
          )}
          {(match.course.admissionReview || match.aps.reviewNotes?.length) && (
            <div
              role="note"
              className="mt-3 rounded-xl border p-3 text-sm"
              style={{ borderColor: 'rgba(113,141,185,0.45)', background: 'rgba(220,228,240,0.9)', color: 'var(--ok-ink)' }}
            >
              <p className="font-semibold">Admissions verification needed</p>
              {match.course.admissionReview && <p className="mt-1 leading-relaxed">{match.course.admissionReview}</p>}
              {match.aps.reviewNotes?.map((note) => <p key={note} className="mt-1 leading-relaxed">{note}</p>)}
            </div>
          )}
          {match.course.programmeSourceUrl && (
            <a
              href={match.course.programmeSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex text-sm font-semibold underline decoration-2 underline-offset-4"
              style={{ color: 'var(--ok-indigo)' }}
            >
              {match.course.programmeSourceLabel ?? 'Official programme/admission source'} →
            </a>
          )}
          {match.course.supportingSources && match.course.supportingSources.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {match.course.supportingSources.map((source) => (
                <a
                  key={source.url}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold underline decoration-2 underline-offset-4"
                  style={{ color: 'var(--ok-indigo)' }}
                >
                  {source.label} →
                </a>
              ))}
            </div>
          )}
          {(match.course.programmeCode || match.course.saqaId || match.course.campuses?.length || match.course.sourceYear || match.course.applicationDeadline) && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
              {match.course.programmeCode && <span>Qualification code: {match.course.programmeCode}</span>}
              {match.course.saqaId && <span>SAQA ID: {match.course.saqaId}</span>}
              {match.course.sourceYear && <span>Prospectus: {match.course.sourceYear}</span>}
              {match.course.applicationDeadline && (() => {
                const status = getApplicationDeadlineStatus(match.course.applicationDeadline)
                const dateLabel = new Date(`${match.course.applicationDeadline}T00:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
                const statusLabel = status === 'passed'
                  ? ' · published date has passed; check for an official extension or reopening'
                  : status === 'today'
                    ? ' · published date is today'
                    : status === 'upcoming'
                      ? ' · published date has not yet passed; confirm current application status'
                      : ' · confirm date with the institution'
                return <span>Published application deadline: {dateLabel}{statusLabel}</span>
              })()}
              {match.course.campuses?.length && <span>Listed campus: {match.course.campuses.join(', ')}</span>}
            </div>
          )}
          {match.course.careers.length > 0 && (
            <>
              <p className="label-caps mt-4">Careers this can lead to</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {match.course.careers.map((c) => (
                  <span
                    key={c}
                    className="rounded-full px-3 py-1.5 text-xs font-medium"
                    style={{ background: 'rgba(199,213,234,0.55)', color: 'var(--ok-teal-deep)' }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </>
          )}
          {onToggleSave && (
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4" style={{ borderColor: 'rgba(0,0,0,0.07)' }}>
              <button
                type="button"
                onClick={() => onToggleSave(match.course.id)}
                aria-pressed={saved}
                className="min-h-11 cursor-pointer rounded-full border-2 px-4 py-2 text-xs font-semibold transition-colors"
                style={{ borderColor: saved ? 'var(--ok-teal-deep)' : 'var(--ok-indigo)', background: saved ? 'rgba(199,213,234,0.66)' : 'var(--ok-indigo)', color: saved ? 'var(--ok-teal-deep)' : '#fff' }}
              >
                {saved ? 'Saved to my plan ✓ (tap to remove)' : '+ Save programme to my plan'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Results({ profile, selected, onChat, onEdit, onUpdateProfile, savedProgrammeIds = [], onToggleProgramme, onOpenPlanner }: Props) {
  const [quickMarksOpen, setQuickMarksOpen] = useState(false)
  const profileInputIssue = getProfileInputIssue(profile)

  const updateSubject = (index: number, patch: Partial<LearnerProfile['subjects'][number]>) => {
    onUpdateProfile({
      subjects: profile.subjects.map((subject, rowIndex) =>
        rowIndex === index ? { ...subject, ...patch } : subject,
      ),
    })
  }

  const addSubject = () => {
    const used = new Set(profile.subjects.map((subject) => subject.subject))
    const next = SUBJECTS.find((subject) => !used.has(subject.key))
    if (next) {
      onUpdateProfile({ subjects: [...profile.subjects, { subject: next.key, mark: '' }] })
    }
  }

  const removeSubject = (index: number) => {
    onUpdateProfile({ subjects: profile.subjects.filter((_, rowIndex) => rowIndex !== index) })
  }
  const unis: University[] = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)
  const matchesByUni = useMemo(
    () => new Map(
      selected
        .map((id) => UNIVERSITY_MAP[id])
        .filter((uni): uni is University => Boolean(uni))
        .map((uni) => [uni.id, matchesForUniversity(uni, profile)]),
    ),
    [selected, profile],
  )
  const apsByUni = useMemo(
    () => new Map(
      selected
        .map((id) => UNIVERSITY_MAP[id])
        .filter((uni): uni is University => Boolean(uni))
        .map((uni) => [uni.id, computeAps(uni, profile)]),
    ),
    [selected, profile],
  )

  if (unis.length === 0) return null

  return (
    <section className="scroll-mt-6">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-caps">Your results</p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
              {profile.name ? `${profile.name.split(' ')[0]}, your` : 'Your'} marks, every way they count
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenPlanner && savedProgrammeIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenPlanner}
                className="min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                style={{ background: 'var(--ok-teal-deep)' }}
              >
                Compare {savedProgrammeIds.length} saved programme{savedProgrammeIds.length === 1 ? '' : 's'} →
              </button>
            )}
            <button
              type="button"
              aria-expanded={quickMarksOpen}
              aria-controls="quick-marks-editor"
              onClick={() => setQuickMarksOpen((open) => !open)}
              className="min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-110"
              style={{ background: 'var(--ok-teal-deep)' }}
            >
              {quickMarksOpen ? 'Close mark editor' : 'Edit marks'}
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="min-h-11 cursor-pointer rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/60"
              style={{ borderColor: 'rgba(0,0,0,0.2)', color: 'var(--ok-ink)' }}
            >
              Edit universities
            </button>
          </div>
        </div>

        {quickMarksOpen && (
          <section
            id="quick-marks-editor"
            aria-label="Quickly edit your subject marks"
            className="mt-6 rounded-3xl border p-4 shadow-sm sm:p-6"
            style={{ borderColor: 'var(--ok-border)', background: 'rgba(255,255,255,0.9)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="label-caps">Quick edit</p>
                <h3 className="font-display mt-1 text-xl font-semibold">Change your marks</h3>
                <p className="mt-1 max-w-2xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                  Change a percentage here and every university score and course match recalculates automatically.
                  You do not need to restart the setup.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickMarksOpen(false)}
                className="min-h-10 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold"
                style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink)' }}
              >
                Done
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {profile.subjects.map((row, index) => (
                <div key={row.subject} className="rounded-2xl border p-3" style={{ borderColor: 'var(--ok-border)', background: 'rgba(247,248,250,0.8)' }}>
                  <label htmlFor={`quick-subject-${index}`} className="mb-2 block text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
                    {subjectLabel(row.subject)}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`quick-subject-${index}`}
                      aria-label={`${subjectLabel(row.subject)} mark in percent`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100}
                      step={1}
                      value={row.mark === '' ? '' : row.mark}
                      placeholder="%"
                      onChange={(event) => {
                        const value = event.target.value
                        updateSubject(index, { mark: value === '' ? '' : Number(value) })
                      }}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border bg-white px-3 py-2 text-base font-semibold outline-none focus:ring-2"
                      style={{ borderColor: 'var(--ok-border)' }}
                    />
                    <span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>%</span>
                    {profile.subjects.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${subjectLabel(row.subject)}`}
                        onClick={() => removeSubject(index)}
                        className="min-h-10 min-w-10 cursor-pointer rounded-full text-xl hover:bg-black/5"
                        style={{ color: 'var(--ok-ink-soft)' }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <label htmlFor={`quick-subject-select-${index}`} className="sr-only">Change {subjectLabel(row.subject)}</label>
                  <select
                    id={`quick-subject-select-${index}`}
                    aria-label={`Subject for mark row ${index + 1}`}
                    value={row.subject}
                    onChange={(event) => updateSubject(index, { subject: event.target.value })}
                    className="mt-2 min-h-10 w-full rounded-xl border bg-white px-3 py-2 text-xs outline-none"
                    style={{ borderColor: 'var(--ok-border)' }}
                  >
                    {SUBJECTS.filter((subject) =>
                      subject.key === row.subject ||
                      !profile.subjects.some((other, otherIndex) => otherIndex !== index && other.subject === subject.key),
                    ).map((subject) => (
                      <option key={subject.key} value={subject.key}>{subject.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {profile.subjects.length < SUBJECTS.length && (
                <button
                  type="button"
                  onClick={addSubject}
                  className="min-h-11 cursor-pointer rounded-full border-2 border-dashed px-5 py-2 text-sm font-semibold transition-colors hover:bg-white"
                  style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink)' }}
                >
                  + Add a subject
                </button>
              )}
              <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                Changes save automatically on this device. A valid mark is any whole percentage from 0 to 100.
              </p>
            </div>
            {profileInputIssue && (
              <p role="alert" className="mt-3 rounded-xl px-3 py-2 text-sm" style={{ color: 'var(--ok-coral)', background: 'rgba(201,91,80,0.08)' }}>
                {profileInputIssue}
              </p>
            )}
          </section>
        )}

        {/* Clear distinction between guidance and an official admission decision */}
        <div className="mt-8 rounded-2xl border p-5" style={{ borderColor: 'rgba(0,0,0,0.09)', background: 'rgba(255,255,255,0.72)' }}>
          <p className="font-semibold">A planning estimate — not an admission decision</p>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
            Where an institution's method is verified, its score uses that institution's published rules.
            Universities whose method is still pending are labelled Not verified and are not scored. Course
            matches also check the subject requirements currently listed in Bokamoso. Meeting these minimums
            does not guarantee an offer, and this score is not an NSC certificate endorsement. Final selection
            may include additional rules, selection tests, NBTs, portfolios or capacity limits. Always confirm
            the current prospectus and official programme page before applying.
          </p>
        </div>

        {profileInputIssue && (
          <div role="alert" className="mt-5 rounded-2xl border p-4 text-sm" style={{ borderColor: 'rgba(113,141,185,0.45)', background: 'rgba(220,228,240,0.7)', color: 'var(--ok-ink)' }}>
            <p className="font-semibold">Correct your subject marks before using these results</p>
            <p className="mt-1 leading-relaxed">{profileInputIssue} Results that depend on valid marks are paused until this is corrected. Universities labelled Not verified remain unscored while their method is pending. A mark of 0% is valid; leave a field blank only when you have not entered that result.</p>
          </div>
        )}

        {/* APS cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {unis.map((uni) => {
            const aps = apsByUni.get(uni.id)!
            const completionWarning = uni.method === 'cput' || uni.method === 'pending'
              ? undefined
              : getApsCompletionWarning(matchesByUni.get(uni.id) ?? [])
            return (
              <div key={uni.id} className="rounded-2xl bg-white/80 p-5 shadow-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-semibold">{uni.short}</span>
                  <span className="text-xs font-medium" style={{ color: 'var(--ok-ink-soft)' }}>
                    {getApsScaleDisplayLabel(uni, aps.max, profileInputIssue)}
                  </span>
                </div>
                <p className="font-display mt-3 text-3xl font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>
                  {uni.method === 'cput' ? 'Varies by programme' : uni.method === 'pending' ? 'Not verified' : aps.max === 0 ? 'Fix marks' : <CountUp target={aps.total} decimals={uni.method === 'maties' || uni.method === 'rhodes' || uni.method === 'ump' ? 1 : 0} />}
                </p>
                {completionWarning && (
                  <p
                    role="note"
                    className="mt-2 rounded-lg px-3 py-2 text-xs leading-relaxed"
                    style={{ background: 'rgba(220,228,240,0.9)', color: 'var(--ok-ink-soft)' }}
                  >
                    {uni.method === 'ufs' ? 'Partial AP' : 'Partial APS'} — {completionWarning.replace(/^(?:APS|UFS AP) incomplete:\s*/, '')}
                  </p>
                )}
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                    How {uni.short} counts this
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.methodNote}
                  </p>
                  {uni.method === 'cput' && aps.formulaLabel && (
                    <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>
                      {aps.formulaLabel} is shown as a general preview only; each course card below uses its own published CPUT method.
                    </p>
                  )}
                  {aps.bonusPoints ? (
                    <p className="mt-2 rounded-lg px-3 py-2 text-xs font-semibold" style={{ background: 'rgba(199,213,234,0.55)', color: 'var(--ok-teal-deep)' }}>
                      {aps.bonusLabel}: +{aps.bonusPoints} Applicant Score points
                    </p>
                  ) : null}
                  {aps.notes.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed" style={{ color: 'var(--ok-coral)' }}>
                      {aps.notes.map((note) => <li key={note}>• {note}</li>)}
                    </ul>
                  )}
                  {aps.counted.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {aps.counted.map((c) => (
                        <li key={c.subject}>
                          {subjectLabel(c.subject)}: {c.mark}%{c.weight && c.weight > 1 ? ` ×${c.weight}` : ''} → {c.points} pts{c.category ? ` · ${c.category === 'category1' ? 'Category 1 language' : c.category === 'category2' ? 'Category 2 subject' : 'Category 3 subject'}` : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </div>
            )
          })}
        </div>

        {/* Matches per university */}
        {unis.map((uni) => {
          const matches = matchesByUni.get(uni.id) ?? []
          const aps = apsByUni.get(uni.id)!
          const visibleMatches = matches.filter((match) => match.status !== 'miss')
          const sectorGroups = groupCourseMatchesBySector(visibleMatches)
          const reviewCount = matches.filter((match) => match.status === 'review').length
          return (
            <div key={uni.id} className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold">
                  {uni.name}
                  <span className="ml-3 text-base font-normal" style={{ color: 'var(--ok-ink-soft)' }}>
                    your {uni.method === 'nmu' ? 'Applicant Score (AS)' : uni.method === 'ufs' ? 'AP' : 'APS'}: {uni.method === 'pending' ? 'not verified' : aps.max === 0 ? 'not calculated — correct marks' : uni.method === 'nmu' || uni.method === 'uwc' || aps.max !== uni.max ? `${aps.total} / ${aps.max}` : `${aps.total} ${uni.scaleLabel}`}
                  </span>
                </h3>
                <a
                  href={uni.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold underline decoration-2 underline-offset-4"
                  style={{ color: 'var(--ok-indigo)' }}
                >
                  {uni.method === 'wsu' || uni.method === 'univen' || uni.method === 'nmu' ? `${uni.short} 2027 prospectus →` : 'Official site →'}
                </a>
              </div>

              {uni.method === 'pending' && (
                <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                  {matches.length > 0
                    ? 'The sectors below contain programme entries transcribed from an official guide. They are unscored research leads, not eligibility matches: Bokamoso does not calculate an APS or compare your marks while this university’s scoring method remains unverified.'
                    : 'Programme matching will appear once this university’s official APS formula and programme entry requirements have been verified. For now, use the official site above to confirm the latest prospectus.'}
                </div>
              )}

              {uni.method !== 'pending' && reviewCount > 0 && (
                <p role="note" className="mt-5 max-w-4xl rounded-xl border px-4 py-3 text-sm leading-relaxed" style={{ borderColor: 'rgba(113,141,185,0.35)', background: 'rgba(220,228,240,0.62)', color: 'var(--ok-ink-soft)' }}>
                  Some programmes need manual confirmation because their official entry rules include additional or unclear conditions. Open a sector and look for the “Confirm with institution” label for the relevant details.
                </p>
              )}

              {sectorGroups.length > 0 && (
                <section className="mt-6" aria-label={`${uni.name} study sectors`}>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="label-caps">Explore study sectors</p>
                      <p className="mt-1 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                        Choose a sector to see its programmes and admission details.
                      </p>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
                      {visibleMatches.length} programme{visibleMatches.length === 1 ? '' : 's'} across {sectorGroups.length} sector{sectorGroups.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {sectorGroups.map((group) => {
                      const qualifyCount = group.matches.filter((match) => match.status === 'qualify').length
                      const closeCount = group.matches.filter((match) => match.status === 'close').length
                      const needsReviewCount = group.matches.filter((match) => match.status === 'review').length
                      return (
                        <details
                          key={group.key}
                          data-course-sector={group.key}
                          className="group rounded-2xl border bg-white/80 shadow-sm open:sm:col-span-2"
                          style={{ borderColor: 'rgba(0,0,0,0.09)' }}
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 transition-colors hover:bg-white">
                            <div className="min-w-0">
                              <h4 className="font-display text-lg font-semibold leading-snug" style={{ color: 'var(--ok-ink)' }}>{group.label}</h4>
                              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{group.description}</p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {qualifyCount > 0 && (
                                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: 'var(--ok-green)', color: 'var(--ok-ink)' }}>
                                    {qualifyCount} meet minimum
                                  </span>
                                )}
                                {closeCount > 0 && (
                                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: 'var(--ok-amber)', color: 'var(--ok-ink)' }}>
                                    {closeCount} within reach
                                  </span>
                                )}
                                {needsReviewCount > 0 && (
                                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: 'rgba(220,228,240,0.95)', color: 'var(--ok-ink)' }}>
                                    {needsReviewCount} to confirm
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: 'rgba(86,51,110,0.09)', color: 'var(--ok-indigo)' }}>
                                {group.matches.length}
                              </span>
                              <span aria-hidden="true" className="font-bold transition-transform group-open:rotate-180" style={{ color: 'var(--ok-indigo)' }}>⌄</span>
                            </div>
                          </summary>
                          <div className="grid gap-3 border-t p-3 lg:grid-cols-2" style={{ borderColor: 'rgba(0,0,0,0.07)' }}>
                            {group.matches.map((match) => (
                              <MatchCard
                                key={match.course.id}
                                match={match}
                                saved={savedProgrammeIds.includes(match.course.id)}
                                onToggleSave={onToggleProgramme}
                              />
                            ))}
                          </div>
                        </details>
                      )
                    })}
                  </div>
                </section>
              )}

              {visibleMatches.length === 0 && uni.method !== 'pending' && (
                <p className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                  No programmes at this university are currently marked as a match or near match for the marks entered. You can still edit your marks or explore the university’s full prospectus.
                </p>
              )}

              {uni.planningNotice && (
                <div
                  role="note"
                  className="mt-3 rounded-2xl border bg-white/70 p-4"
                  style={{ borderColor: 'var(--ok-border)' }}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.planningNotice.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.planningNotice.text}
                  </p>
                  {uni.planningNotice.events && uni.planningNotice.events.length > 0 && (
                    <ol aria-label={`${uni.short} published calendar milestones`} className="mt-3 space-y-2">
                      {uni.planningNotice.events.map((event) => {
                        const status = getCalendarEventStatus(event.startDate, event.endDate)
                        const statusLabel = status === 'passed'
                          ? 'Published dates have passed'
                          : status === 'today'
                            ? 'Scheduled for today'
                            : status === 'ongoing'
                              ? 'Scheduled period includes today'
                              : status === 'upcoming'
                                ? 'Scheduled'
                                : 'Check date with the institution'
                        const formatDate = (value: string) => {
                          const [year, month, day] = value.split('-').map(Number)
                          const date = new Date(Date.UTC(year, month - 1, day))
                          return date.toLocaleDateString('en-ZA', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            timeZone: 'UTC',
                          })
                        }
                        const dateLabel = status === 'invalid'
                          ? [event.startDate, event.endDate].filter(Boolean).join(' – ')
                          : event.endDate
                            ? `${formatDate(event.startDate)} – ${formatDate(event.endDate)}`
                            : formatDate(event.startDate)
                        return (
                          <li
                            key={event.id}
                            className="flex flex-col gap-1 rounded-xl border bg-white/70 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                            style={{ borderColor: 'var(--ok-border)' }}
                          >
                            <div>
                              <p className="text-sm font-semibold" style={{ color: 'var(--ok-ink)' }}>{event.title}</p>
                              <p className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                                {status === 'invalid' ? dateLabel : (
                                  <>
                                    <time dateTime={event.startDate}>{formatDate(event.startDate)}</time>
                                    {event.endDate && <> – <time dateTime={event.endDate}>{formatDate(event.endDate)}</time></>}
                                  </>
                                )}
                              </p>
                            </div>
                            <span
                              className="self-start rounded-full px-2.5 py-1 text-xs font-semibold sm:self-auto"
                              style={{
                                background: status === 'passed' ? 'rgba(0,0,0,0.05)' : 'rgba(199,213,234,0.55)',
                                color: 'var(--ok-ink-soft)',
                              }}
                            >
                              {statusLabel}
                            </span>
                          </li>
                        )
                      })}
                    </ol>
                  )}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    <a
                      href={uni.planningNotice.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex text-xs font-semibold underline decoration-2 underline-offset-4"
                      style={{ color: 'var(--ok-indigo)' }}
                    >
                      {uni.planningNotice.sourceLabel ?? `View ${uni.short} ${uni.planningNotice.sourceYear} University Calendar`} →
                    </a>
                    {uni.planningNotice.supportingSources?.map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex text-xs font-semibold underline decoration-2 underline-offset-4"
                        style={{ color: 'var(--ok-indigo)' }}
                      >
                        {source.label} →
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {close.length > 0 && (
                <>
                  <p className="label-caps mt-8" style={{ color: 'var(--ok-amber-deep)' }}>
                    Within reach — one small push
                  </p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {close.map((m) => (
                      <MatchCard key={m.course.id} match={m} saved={savedProgrammeIds.includes(m.course.id)} onToggleSave={onToggleProgramme} />
                    ))}
                  </div>
                </>
              )}

              {review.length > 0 && (
                <>
                  <p className="label-caps mt-8" style={{ color: 'var(--ok-amber-deep)' }}>
                    {profileInputIssue ? 'Correct your subject marks' : uni.method === 'pending' ? 'Published programme requirements — not assessed' : `Confirm these programme rules with ${uni.short}`}
                  </p>
                  <p className="mt-2 max-w-4xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                    {profileInputIssue
                      ? 'Correct the subject entry shown on the results before Bokamoso calculates an APS or compares programme requirements.'
                      : uni.method === 'pending'
                        ? (uni.id === 'vut' ? uni.methodNote : 'These are source-backed programme guide entries, not match results. No APS comparison or eligibility outcome is calculated until the university confirms the applicable scoring method.')
                        : 'An official prospectus and a current programme page contain different or discretionary requirements. These records are not confirmed matches until the institution clarifies the rule.'}
                  </p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {review.map((m) => (
                      <MatchCard key={m.course.id} match={m} saved={savedProgrammeIds.includes(m.course.id)} onToggleSave={onToggleProgramme} />
                    ))}
                  </div>
                </>
              )}

              {uni.method !== 'pending' && <p className="mt-6 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                {matches.filter((m) => m.status === 'miss').length} other {uni.short} programmes need a higher
                score —{' '}
                <button onClick={onChat} className="cursor-pointer font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                  ask the guide
                </button>{' '}
                for routes around them.
              </p>}
            </div>
          )
        })}

        <p className="mt-12 rounded-2xl bg-black/[0.04] p-5 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Requirements are indicative and must be checked against each institution’s latest official prospectus.
          Admission remains at each institution’s discretion and competitive programmes may select well above the
          minimum. Always confirm against the current official prospectus before applying.
        </p>
      </div>
    </section>
  )
}
