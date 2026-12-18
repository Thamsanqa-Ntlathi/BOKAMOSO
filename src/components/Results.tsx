import { useEffect, useMemo, useRef, useState } from 'react'
import type { CourseMatch, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { matricPassType, computeAps, apsDisplayDecimals } from '@/lib/aps'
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
  qualify: { label: 'Academic minimums met', bg: 'var(--ok-green)', fg: 'var(--ok-ink)' },
  close: { label: 'Within reach', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  pending: { label: 'APS not verified', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
  miss: { label: 'Not yet', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
}

function MatchCard({ match }: { match: CourseMatch }) {
  const [open, setOpen] = useState(false)
  const uni = UNIVERSITY_MAP[match.course.uni]
  const st = STATUS_STYLE[match.status]
  const publishedMinimumText = match.course.publishedApsMinimum === undefined
    ? 'institutional score not verified; subject checks only'
    : `published ${uni.scoreLabel ?? 'APS'} minimum ${match.course.publishedApsMinimum}${match.course.publishedApsAlternativeMinimum ? `; ${match.course.publishedApsAlternativeMinimum.label}: ${match.course.publishedApsAlternativeMinimum.minimum}` : ''}; your score not calculated`
  const statusLabel = match.course.minAps === undefined && match.status === 'qualify'
    ? 'Published subject requirements met'
    : st.label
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
              {statusLabel}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium" style={{ color: 'var(--ok-ink-soft)' }}>
            {match.course.faculty} · {match.status === 'pending' ? publishedMinimumText : `${match.aps.complete ? 'your' : 'partial'} ${uni.scoreLabel ?? 'APS'} ${match.aps.total} ${match.course.apsScaleLabel ?? uni.scaleLabel} · ${match.course.minAps === undefined ? 'no numeric minimum published' : `minimum ${match.course.minAps}`}`}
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
          {match.course.selectionNote && (
            <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              Selection information: {match.course.selectionNote}
            </p>
          )}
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
              className="mt-3 inline-flex text-xs font-semibold underline underline-offset-4"
              style={{ color: 'var(--ok-indigo)' }}
            >
              Open official programme requirements ↗
            </a>
          )}
          {match.status !== 'pending' && match.aps.counted.length > 0 && (
            <div className="mt-4 rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.035)' }}>
              <p className="label-caps">Subjects used in this score</p>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                {match.aps.counted.map((item) => (
                  <li key={item.subject}>
                    {subjectLabel(item.subject)}: {item.mark}% → {item.points} {uni.scoreLabel === 'AP' ? 'AP' : 'pts'}
                  </li>
                ))}
              </ul>
            </div>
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
    (s, u) => s + (matchesByUni.get(u.id) ?? []).filter((m) => m.status === 'qualify' && m.course.minAps !== undefined).length,
    0,
  )
  const totalSubjectOnly = unis.reduce(
    (s, u) => s + (matchesByUni.get(u.id) ?? []).filter((m) => m.status === 'qualify' && m.course.minAps === undefined).length,
    0,
  )
  const totalPendingRoutes = unis.reduce(
    (s, u) => s + (matchesByUni.get(u.id) ?? []).filter((m) => m.status === 'pending').length,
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
          style={{ background: pass.type === "Bachelor's Degree access" ? 'var(--ok-green)' : 'var(--ok-amber)' }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--ok-ink)' }}>
              National Senior Certificate pass level
            </p>
            <p className="font-display text-2xl font-semibold" style={{ color: 'var(--ok-ink)' }}>
              {pass.type}
            </p>
          </div>
          <p className="max-w-md text-sm font-medium" style={{ color: 'var(--ok-ink)' }}>
            {pass.detail}
            {totalQualifying > 0
              ? ` You meet the published numeric score and subject minimums for ${totalQualifying} course${totalQualifying === 1 ? '' : 's'} below.`
              : totalSubjectOnly > 0
                ? ' The published subject requirements are met for the route(s) below; those programmes do not publish a numeric score cut-off.'
                : ' Course requirements remain separate from the national pass level — check the routes below.'}
            {totalQualifying > 0 && totalSubjectOnly > 0
              ? ` An additional ${totalSubjectOnly} route${totalSubjectOnly === 1 ? '' : 's'} meets its published subject requirements but has no numeric score cut-off; selection may still apply.`
              : ''}
            {totalPendingRoutes > 0
              ? ` ${totalPendingRoutes} selected route${totalPendingRoutes === 1 ? '' : 's'} have subject checks available, but the institution's score method is not verified; these are not qualification matches.`
              : ''}
          </p>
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
                  {uni.method === 'pending'
                    ? 'Not verified'
                    : uni.method === 'ul' || uni.method === 'cput'
                      ? 'Programme-specific'
                      : !aps.complete
                        ? 'Incomplete'
                        : <CountUp target={aps.total} decimals={apsDisplayDecimals(uni.method)} />}
                </p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                    How {uni.short} counts this
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.methodNote}
                    {uni.method === 'ul'
                      ? ' The APS shown on each programme card below is recalculated using that faculty’s required six-subject basket; this summary card does not substitute one universal UL APS.'
                      : uni.method === 'cput'
                        ? ' CPUT uses three different programme-specific formulas. The score shown on each programme card uses that qualification’s selected formula; this summary card does not substitute one universal CPUT APS.'
                        : ''}
                  </p>
                  {uni.method === 'ul' || uni.method === 'cput' ? (
                    <p className="mt-2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {uni.method === 'ul'
                        ? "UL's six-subject score is specific to each faculty programme. Open a programme card to see its required subject basket and your calculated score."
                        : 'CPUT applies Method 1, 2 or 3 according to the qualification. Open a programme card to see the selected method and your calculated score.'}
                    </p>
                  ) : aps.counted.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {aps.counted.map((item) => (
                        <li key={item.subject}>
                          {subjectLabel(item.subject)}: {item.mark}% → {item.points} pts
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
          const qualifying = matches.filter((m) => m.status === 'qualify' && m.course.minAps !== undefined)
          const subjectOnly = matches.filter((m) => m.status === 'qualify' && m.course.minAps === undefined)
          const close = matches.filter((m) => m.status === 'close')
          const pendingScoreMatches = matches.filter((m) => m.status === 'pending')
          return (
            <div key={uni.id} className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold">
                  {uni.name}
                  <span className="ml-3 text-base font-normal" style={{ color: 'var(--ok-ink-soft)' }}>
                    your {uni.scoreLabel ?? 'APS'}: {uni.method === 'pending' ? 'not verified' : uni.method === 'ul' || uni.method === 'cput' ? 'programme-specific' : aps.complete ? `${aps.total} ${uni.scaleLabel}` : `incomplete (partial: ${aps.total} ${uni.scaleLabel})`}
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
                <>
                  <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                    {pendingScoreMatches.length > 0
                      ? 'The selected routes below show published subject conditions and score thresholds where available. The institutional score calculation is not verified, so Bokamoso cannot confirm overall eligibility.'
                      : 'Course-level checks for this university will appear as official programme requirements are verified. For now, use the official site above to confirm the latest prospectus.'}
                  </div>
                  {pendingScoreMatches.length > 0 && (
                    <>
                      <p className="label-caps mt-6">Selected programme routes — subject checks only; score not verified</p>
                      <div className="mt-3 grid gap-3 lg:grid-cols-2">
                        {pendingScoreMatches.map((m) => (
                          <MatchCard key={m.course.id} match={m} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : matches.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                  The scoring method is verified, but the current programme entry requirements have not yet been added to Bokamoso. Check the official prospectus before making an application decision.
                </div>
              ) : qualifying.length > 0 && (
                <>
                  <p className="label-caps mt-6">You meet the published numeric score and subject minimums for</p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {qualifying.map((m) => (
                      <MatchCard key={m.course.id} match={m} />
                    ))}
                  </div>
                </>
              )}

              {subjectOnly.length > 0 && (
                <>
                  <p className="label-caps mt-6">Published subject requirements met — no numeric score cut-off</p>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {subjectOnly.map((m) => (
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
