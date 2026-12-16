import { useEffect, useMemo, useRef, useState } from 'react'
import type { CourseMatch, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { matricPassType, computeAps } from '@/lib/aps'
import { matchesForUniversity } from '@/lib/matching'
import { subjectLabel } from '@/data/subjects'

interface Props {
  profile: LearnerProfile
  selected: string[]
  onChat: () => void
  onEdit: () => void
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
  qualify: { label: 'You qualify', bg: 'var(--ok-green)', fg: 'var(--ok-ink)' },
  close: { label: 'Within reach', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  review: { label: 'Check additional requirements', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  miss: { label: 'Not yet', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
}

function MatchCard({ match }: { match: CourseMatch }) {
  const [open, setOpen] = useState(false)
  const uni = UNIVERSITY_MAP[match.course.uni]
  const st = STATUS_STYLE[match.status]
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
            {match.course.faculty} · needs APS {match.apsRequired} {uni.scaleLabel}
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
          <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
            APS used for this programme check: {match.aps.total} / {match.aps.max}
          </p>
          {match.course.note && (
            <p className="mt-2 text-sm italic" style={{ color: 'var(--ok-ink-soft)' }}>
              {match.course.note}
            </p>
          )}
          {match.course.sourceUrl && (
            <a
              href={match.course.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-xs font-semibold underline underline-offset-4"
              style={{ color: 'var(--ok-indigo)' }}
            >
              Official {match.course.sourceYear ?? ''} requirements · checked {match.course.verifiedOn ?? 'date not recorded'} →
            </a>
          )}
          <p className="label-caps mt-4">Careers this can lead to</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {match.course.careers.map((c) => (
              <span
                key={c}
                className="rounded-full px-3 py-1.5 text-xs font-medium"
                style={{ background: 'rgba(71,160,160,0.12)', color: 'var(--ok-teal-deep)' }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Results({ profile, selected, onChat, onEdit }: Props) {
  const unis: University[] = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)
  const pass = matricPassType(profile)
  const matchesByUni = useMemo(
    () => new Map(unis.map((u) => [u.id, matchesForUniversity(u, profile)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected.join(','), profile],
  )
  const apsByUni = useMemo(
    () => new Map(unis.map((u) => [u.id, computeAps(u, profile)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected.join(','), profile],
  )

  if (unis.length === 0) return null

  const totalQualifying = unis.reduce(
    (s, u) => s + (matchesByUni.get(u.id) ?? []).filter((m) => m.status === 'qualify').length,
    0,
  )

  return (
    <section id="results" className="scroll-mt-6">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-caps">Your results</p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
              {profile.name ? `${profile.name.split(' ')[0]}, your` : 'Your'} marks, every way they count
            </h2>
          </div>
          <button
            onClick={onEdit}
            className="cursor-pointer rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/60"
            style={{ borderColor: 'rgba(0,0,0,0.2)', color: 'var(--ok-ink)' }}
          >
            Edit marks or universities
          </button>
        </div>

        {/* Matric pass banner */}
        <div
          className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5"
          style={{ background: pass.type.startsWith("Bachelor's Degree") ? 'var(--ok-green)' : 'var(--ok-amber)' }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--ok-ink)' }}>
              NSC result and higher-education access estimate
            </p>
            <p className="font-display text-2xl font-semibold" style={{ color: 'var(--ok-ink)' }}>
              {pass.type}
            </p>
          </div>
          <p className="max-w-md text-sm font-medium" style={{ color: 'var(--ok-ink)' }}>
            {pass.detail}
            {totalQualifying > 0
              ? ` You meet the indicative minimums for ${totalQualifying} course${totalQualifying === 1 ? '' : 's'} below.`
              : ' Course requirements remain separate from the national pass level — check the routes below.'}
          </p>
          <a
            href="https://www.education.gov.za/Portals/0/Documents/Reports/2025%20DG%20Technical%20Briefing%20NSC.pdf?ver=2026-01-12-191524-000#page=44"
            target="_blank"
            rel="noreferrer"
            className="basis-full text-xs font-semibold underline underline-offset-4"
            style={{ color: 'var(--ok-indigo)' }}
          >
            Department of Basic Education · NSC pass requirements (page 44) →
          </a>
        </div>

        {/* APS cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {unis.map((uni) => {
            const aps = apsByUni.get(uni.id)!
            return (
              <div key={uni.id} className="rounded-2xl bg-white/80 p-5 shadow-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-semibold">{uni.short}</span>
                  <span className="text-xs font-medium" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.scaleLabel}
                  </span>
                </div>
                <p className="font-display mt-3 text-3xl font-semibold" style={{ color: 'var(--ok-teal-deep)' }}>
                  {uni.method === 'pending' ? 'Not verified' : <CountUp target={aps.total} decimals={uni.method === 'maties' || uni.method.startsWith('cput') ? 1 : 0} />}
                </p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                    How {uni.short} counts this
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.methodNote}
                  </p>
                  {uni.apsSourceUrl && (
                    <a
                      href={uni.apsSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-xs font-semibold underline underline-offset-4"
                      style={{ color: 'var(--ok-indigo)' }}
                    >
                      {uni.apsSourceLabel ?? 'Official APS source'} · verified {uni.apsVerifiedOn ?? 'date not recorded'} →
                    </a>
                  )}
                  {aps.notes.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs" style={{ color: 'var(--ok-coral)' }}>
                      {aps.notes.map((note) => <li key={note}>— {note}</li>)}
                    </ul>
                  )}
                  {aps.counted.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {aps.counted.map((c) => (
                        <li key={c.subject}>
                          {subjectLabel(c.subject)}: {c.mark}% → {c.points} pts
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
          const qualifying = matches.filter((m) => m.status === 'qualify')
          const close = matches.filter((m) => m.status === 'close')
          const review = matches.filter((m) => m.status === 'review')
          return (
            <div key={uni.id} className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold">
                  {uni.name}
                  <span className="ml-3 text-base font-normal" style={{ color: 'var(--ok-ink-soft)' }}>
                    your APS: {uni.method === 'pending' ? 'not verified' : `${aps.total} ${uni.scaleLabel}`}
                  </span>
                </h3>
                <a
                  href={uni.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold underline decoration-2 underline-offset-4"
                  style={{ color: 'var(--ok-indigo)' }}
                >
                  Official site →
                </a>
              </div>

              {uni.method === 'pending' ? (
                <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                  Course matching for this university will appear once its official APS formula and programme entry requirements have been checked. For now, use the official site above to confirm the latest prospectus.
                </div>
              ) : matches.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                  The general APS calculation is available, but this university's programme catalogue has not yet been verified in Bokamoso. Use the official site above to check the exact qualification requirements.
                </div>
              ) : qualifying.length > 0 && (
                <>
                  <p className="label-caps mt-6">You meet the published minimum for</p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {qualifying.map((m) => (
                      <MatchCard key={m.course.id} match={m} />
                    ))}
                  </div>
                </>
              )}

              {close.length > 0 && (
                <>
                  <p className="label-caps mt-8" style={{ color: 'var(--ok-amber-deep)' }}>
                    Within reach — one small push
                  </p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {close.map((m) => (
                      <MatchCard key={m.course.id} match={m} />
                    ))}
                  </div>
                </>
              )}

              {review.length > 0 && (
                <>
                  <p className="label-caps mt-8" style={{ color: 'var(--ok-amber-deep)' }}>
                    Meets recorded marks — check extra admission conditions
                  </p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {review.map((m) => (
                      <MatchCard key={m.course.id} match={m} />
                    ))}
                  </div>
                </>
              )}

              {uni.method !== 'pending' && matches.length > 0 && <p className="mt-6 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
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
