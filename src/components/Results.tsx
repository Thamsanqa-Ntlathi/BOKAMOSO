import { useEffect, useMemo, useRef, useState } from 'react'
import type { ApsResult, CourseMatch, LearnerProfile, University } from '@/types'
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
  miss: { label: 'Not yet', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
  incomplete: { label: 'More marks needed', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
  invalid: { label: 'Fix your marks', bg: 'rgba(255,210,210,0.75)', fg: 'var(--ok-coral)' },
  unverified: { label: 'Method not verified', bg: 'rgba(0,0,0,0.08)', fg: 'var(--ok-ink-soft)' },
  'review-required': { label: 'Official source check required', bg: 'var(--ok-amber)', fg: 'var(--ok-ink)' },
}

function apsReadinessLabel(readiness: ApsResult['readiness']): string {
  switch (readiness) {
    case 'ready': return 'Ready'
    case 'incomplete': return 'More marks needed'
    case 'invalid': return 'Fix your marks'
    case 'unverified': return 'Method not verified'
    case 'review-required': return 'Review required'
  }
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
            {match.course.faculty} · needs APS {match.course.minAps} {uni.scaleLabel}
            {match.course.campuses?.length ? ` · ${match.course.campuses.join(', ')}` : ''}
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
          {match.course.note && (
            <p className="mt-2 text-sm italic" style={{ color: 'var(--ok-ink-soft)' }}>
              {match.course.note}
            </p>
          )}
          {match.course.verificationYear && match.course.verificationSource && (
            <a
              href={match.course.verificationSource}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-xs font-semibold underline underline-offset-2"
              style={{ color: match.course.verificationStatus === 'verified' ? 'var(--ok-indigo)' : 'var(--ok-coral)' }}
            >
              {match.course.verificationStatus === 'verified'
                ? `Official programme source · ${match.course.verificationYear} intake ↗`
                : `Official source · programme rule under review · ${match.course.verificationYear} ↗`}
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
          style={{ background: pass.qualifies ? 'var(--ok-green)' : 'var(--ok-amber)' }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--ok-ink)' }}>
              NSC pass-pattern estimate · not an official result
            </p>
            <p className="font-display text-2xl font-semibold" style={{ color: 'var(--ok-ink)' }}>
              {pass.type}
            </p>
          </div>
          <p className="max-w-md text-sm font-medium" style={{ color: 'var(--ok-ink)' }}>
            {pass.detail}
            {' '}
            <a href={pass.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">
              Department of Basic Education source ↗
            </a>
            {totalQualifying > 0
              ? ` You meet the indicative minimums for ${totalQualifying} course${totalQualifying === 1 ? '' : 's'} below.`
              : ' Course requirements remain separate from the national pass level — check the routes below.'}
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
                <p
                  className="font-display mt-3 text-2xl font-semibold"
                  style={{ color: aps.readiness === 'ready' ? 'var(--ok-teal-deep)' : 'var(--ok-ink-soft)' }}
                >
                  {aps.readiness === 'ready'
                    ? <CountUp target={aps.total} decimals={uni.method === 'maties' ? 1 : 0} />
                    : apsReadinessLabel(aps.readiness)}
                </p>
                {aps.readiness !== 'ready' && (
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {aps.notes[0] ?? 'No numeric score is available until the required checks are complete.'}
                  </p>
                )}
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold" style={{ color: 'var(--ok-indigo)' }}>
                    How {uni.short} counts this
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    {uni.methodNote}
                  </p>
                  {uni.verificationStatus === 'verified' &&
                    uni.verificationYear === profile.admissionYear &&
                    uni.verificationSource && (
                      <a
                        href={uni.verificationSource}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs font-semibold underline underline-offset-2"
                        style={{ color: 'var(--ok-indigo)' }}
                      >
                        Official APS source · {uni.verificationYear} intake ↗
                      </a>
                    )}
                  {uni.verificationStatus === 'review-required' &&
                    uni.verificationSource && (
                      <a
                        href={uni.verificationSource}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs font-semibold underline underline-offset-2"
                        style={{ color: 'var(--ok-coral)' }}
                      >
                        {uni.verificationYear === profile.admissionYear
                          ? `Official source · method under review · ${uni.verificationYear} ↗`
                          : 'Official source · intake-year or scoring review required ↗'}
                      </a>
                    )}
                  {(uni.verificationStatus !== 'verified' ||
                    uni.verificationYear !== profile.admissionYear) && (
                      <p className="mt-2 text-xs" style={{ color: 'var(--ok-coral)' }}>
                        {uni.verificationStatus === 'review-required' && uni.verificationSource
                          ? uni.verificationYear === profile.admissionYear
                            ? 'The official source is available, but the APS rule or programme slots are under review. No numeric APS is shown.'
                            : 'The official page is available, but it does not verify the selected intake year or a complete institution-wide scoring method. No numeric APS is shown.'
                          : `No official APS source is verified for the ${profile.admissionYear} intake.`}
                      </p>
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
          const blocked = matches.filter((m) => ['incomplete', 'invalid', 'unverified', 'review-required'].includes(m.status))
          return (
            <div key={uni.id} className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold">
                  {uni.name}
                  <span className="ml-3 text-base font-normal" style={{ color: 'var(--ok-ink-soft)' }}>
                    your APS: {aps.readiness === 'ready' ? `${aps.total} ${uni.scaleLabel}` : apsReadinessLabel(aps.readiness)}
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
              ) : (
                <>
                  {blocked.length > 0 && (
                    <div className="mt-5 rounded-2xl border border-dashed bg-white/70 p-5 text-sm" style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink-soft)' }}>
                      <p className="font-semibold" style={{ color: 'var(--ok-ink)' }}>Some eligibility decisions are paused for accuracy.</p>
                      <ul className="mt-3 space-y-2">
                        {blocked.slice(0, 4).map((item) => (
                          <li key={item.course.id}>
                            <span>{item.course.name}: {item.gaps[0] ?? 'programme-specific checks remain incomplete'}</span>
                            {item.course.verificationSource && item.course.verificationYear && (
                              <a
                                href={item.course.verificationSource}
                                target="_blank"
                                rel="noreferrer"
                                className="ml-2 inline-block text-xs font-semibold underline underline-offset-2"
                                style={{ color: 'var(--ok-indigo)' }}
                              >
                                {item.course.verificationStatus === 'review-required'
                                  ? `Official source under review · ${item.course.verificationYear} ↗`
                                  : `Official source · ${item.course.verificationYear} ↗`}
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3">A paused or unverified programme is not a rejection. BOKAMOSO will only show a confirmed match after its APS method, the programme rules and any required campus-specific conditions have dated official-source verification.</p>
                    </div>
                  )}
                  {qualifying.length > 0 && (
                    <>
                      <p className="label-caps mt-6">You meet the published minimum for</p>
                      <div className="mt-3 grid gap-3 lg:grid-cols-2">
                        {qualifying.map((m) => (
                          <MatchCard key={m.course.id} match={m} />
                        ))}
                      </div>
                    </>
                  )}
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

              {uni.method !== 'pending' && blocked.length === 0 && matches.length === 0 && (
                <p className="mt-6 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                  Programme listings for {uni.short} have not been added to this catalogue yet. Check the institution’s official prospectus for available courses and entry requirements.
                </p>
              )}
              {uni.method !== 'pending' && blocked.length === 0 && matches.length > 0 && <p className="mt-6 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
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
