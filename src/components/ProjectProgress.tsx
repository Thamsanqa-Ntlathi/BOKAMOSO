import { useEffect, useRef, useState } from 'react'

type ProgressMetric = {
  label: string
  value: number
  count: string
  detail: string
  colour: string
}

const METRICS: ProgressMetric[] = [
  {
    label: 'University directory',
    value: 100,
    count: '26 / 26',
    detail: 'All public universities are represented in the directory.',
    colour: 'var(--ok-teal)',
  },
  {
    label: 'TVET college directory',
    value: 100,
    count: '50 / 50',
    detail: 'All public TVET colleges are represented in the directory.',
    colour: 'var(--ok-green)',
  },
  {
    label: 'University-wide APS methods',
    value: 92.3,
    count: '24 / 26',
    detail: 'MUT and UMP remain disabled until their general scoring rules are verified.',
    colour: 'var(--ok-indigo)',
  },
  {
    label: 'TVET colleges with programme listings',
    value: 48,
    count: '24 / 50',
    detail: '1,830 source-linked listings. Current intake and available seats are not confirmed.',
    colour: 'var(--ok-amber-deep)',
  },
  {
    label: 'Universities with course listings',
    value: 42.3,
    count: '11 / 26',
    detail: '102 programme records are catalogued; 29 are still flagged for verification.',
    colour: 'var(--ok-violet)',
  },
]

const OPEN_ITEMS = [
  {
    label: 'Verified application schemas',
    value: '0',
    detail: 'No exact programme-and-intake application forms have passed source verification yet.',
  },
  {
    label: 'Portal submission integrations',
    value: '0',
    detail: 'BOKAMOSO does not log in, upload documents, process payments or submit applications.',
  },
]

export default function ProjectProgress() {
  const sectionRef = useRef<HTMLElement>(null)
  const [hasEntered, setHasEntered] = useState(false)
  const [animationKey, setAnimationKey] = useState(0)

  const replayAnimation = () => {
    setHasEntered(false)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setAnimationKey((key) => key + 1)
        setHasEntered(true)
      })
    })
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = window.requestAnimationFrame(() => setHasEntered(true))
      return () => window.cancelAnimationFrame(frame)
    }

    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setHasEntered(true))
      return () => window.cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true)
          observer.disconnect()
        }
      },
      { threshold: 0.18 },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="project-progress"
      ref={sectionRef}
      aria-labelledby="project-progress-title"
      className="py-16 md:py-20"
      style={{ background: 'var(--ok-paper)' }}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="label-caps">Transparent development snapshot</p>
            <h2
              id="project-progress-title"
              className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-4xl"
            >
              BOKAMOSO project progress
            </h2>
            <p className="mt-3 text-sm leading-relaxed md:text-base" style={{ color: 'var(--ok-ink-soft)' }}>
              A clear view of what is built, what is partially covered and what still needs verification.
              Each bar measures a separate milestone; these figures are not an overall completion score.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={replayAnimation}
              className="rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              style={{ borderColor: 'var(--ok-border)', color: 'var(--ok-ink)' }}
              aria-label="Replay project progress bar animations"
            >
              ↻ Replay animation
            </button>
            <span
              className="rounded-full px-4 py-2 text-xs font-semibold"
              style={{ background: 'var(--ok-cream)', color: 'var(--ok-ink-soft)' }}
            >
              Audit snapshot · 12 December 2026
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {METRICS.map((metric, index) => (
            <article
              key={metric.label}
              className="rounded-2xl border p-5 md:p-6"
              style={{ borderColor: 'var(--ok-border)', background: 'white' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">{metric.label}</h3>
                <span className="font-display text-xl font-semibold" style={{ color: metric.colour }}>
                  {metric.count}
                </span>
              </div>
              <div
                className="mt-4 h-3 overflow-hidden rounded-full"
                style={{ background: 'var(--ok-cream)' }}
                role="progressbar"
                aria-label={metric.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={metric.value}
                aria-valuetext={`${metric.count} institutions`}
              >
                <div
                  key={`${metric.label}-${animationKey}`}
                  className="h-full rounded-full transition-[width] duration-1000 ease-out motion-reduce:transition-none"
                  style={{
                    width: hasEntered ? `${metric.value}%` : '0%',
                    background: metric.colour,
                    transitionDelay: `${index * 130}ms`,
                  }}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                {metric.detail}
              </p>
              <p className="mt-2 text-right text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>
                {metric.value.toFixed(metric.value % 1 === 0 ? 0 : 1)}% of institutions
              </p>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {OPEN_ITEMS.map((item) => (
            <article
              key={item.label}
              className="flex gap-4 rounded-2xl border p-5"
              style={{ borderColor: 'var(--ok-border)', background: 'var(--ok-cream)' }}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-xl font-semibold"
                style={{ background: 'var(--ok-ink)', color: 'white' }}
                aria-hidden="true"
              >
                {item.value}
              </div>
              <div>
                <h3 className="font-semibold">{item.label}</h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Snapshot figures come from the project register, not a live GitHub feed. Directory presence does not
          mean that every programme or admission rule has been verified. The development branch is not the same
          as the currently deployed website.
        </p>
      </div>
    </section>
  )
}
