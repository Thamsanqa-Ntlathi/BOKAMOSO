import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { CAREER_SPIRAL_ITEMS, UNIVERSITY_SPIRAL_ITEMS } from '@/data/bokamosoExperience'
import type { SpiralItem } from '@/data/bokamosoExperience'

const COMPACT_QUERY = '(max-width: 1023px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const ORBIT_OFFSETS = [-2, -1, 0, 1, 2]

function goToSection(id: string) {
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

function UniversityLogo({ item, className = '' }: { item: SpiralItem; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!item.logo || failed) {
    return (
      <span
        className={`flex h-full w-full items-center justify-center font-display text-3xl font-bold tracking-tight text-[var(--ok-ink)] ${className}`}
        aria-label={`${item.title} logo unavailable`}
      >
        {item.id.replace('university-', '').toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={item.logo}
      alt={`${item.title} logo`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`max-h-full max-w-full object-contain ${className}`}
    />
  )
}

interface GalleryPanelProps {
  title: string
  eyebrow: string
  description: string
  items: SpiralItem[]
}

function GalleryPanel({ title, eyebrow, description, items }: GalleryPanelProps) {
  const [active, setActive] = useState(0)
  const [isCompact, setIsCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia(COMPACT_QUERY).matches)
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches)
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const compactQuery = window.matchMedia(COMPACT_QUERY)
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY)
    const update = () => {
      setIsCompact(compactQuery.matches)
      setReducedMotion(motionQuery.matches)
    }
    update()
    compactQuery.addEventListener('change', update)
    motionQuery.addEventListener('change', update)
    return () => {
      compactQuery.removeEventListener('change', update)
      motionQuery.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (isCompact || reducedMotion || paused || interacting || items.length < 2) return
    const timer = window.setInterval(() => setActive((current) => (current + 1) % items.length), 5200)
    return () => window.clearInterval(timer)
  }, [interacting, isCompact, items.length, paused, reducedMotion])

  const item = items[active] ?? items[0]
  const go = (index: number) => setActive(((index % items.length) + items.length) % items.length)

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget && (event.target as HTMLElement).tagName === 'BUTTON') {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      go(active + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      go(active - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      go(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      go(items.length - 1)
    }
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return
    swipeStart.current = { x: event.clientX, y: event.clientY }
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) go(active + (deltaX < 0 ? 1 : -1))
  }

  return (
    <article
      className="spiral-gallery-panel min-w-0 rounded-[1.75rem] p-4 sm:p-5 lg:p-6"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setInteracting(false)
      }}
      onKeyDown={onKeyDown}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="spiral-gallery-eyebrow">{eyebrow}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold leading-tight sm:text-3xl">{title}</h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed">{description}</p>
        </div>
        <span className="spiral-gallery-total shrink-0">{items.length} options</span>
      </div>

      <div
        className="spiral-gallery-stage relative overflow-hidden rounded-2xl"
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
        onPointerDown={isCompact ? onPointerDown : undefined}
        onPointerUp={isCompact ? onPointerUp : undefined}
        onPointerCancel={() => { swipeStart.current = null }}
      >
        {isCompact ? (
          <div className="spiral-gallery-mobile-card relative h-full w-full" aria-live="polite">
            {item.logo ? (
              <div className="absolute inset-x-5 top-12 bottom-24 flex items-center justify-center rounded-2xl border border-white/70 bg-[var(--ok-paper)] p-5 shadow-xl sm:inset-x-7 sm:top-12 sm:bottom-28 sm:p-7">
                <UniversityLogo key={item.id} item={item} />
              </div>
            ) : (
              <>
                <img src={item.image} alt={item.imageAlt ?? ""} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(36,21,47, 0.12) 0%, rgba(36,21,47, 0.35) 35%, rgba(36,21,47, 0.94) 100%)' }} />
              </>
            )}
            <div className="relative flex h-full flex-col justify-between p-5 text-white sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="spiral-gallery-kind">{item.kind}</span>
                <span className="text-xs font-semibold text-white/85">{String(active + 1).padStart(2, '0')} / {items.length}</span>
              </div>
              <div className="max-w-xl">
                <h4 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/85">{item.subtitle}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="spiral-gallery-orbit absolute inset-0" aria-label="Select a card in the spiral">
            {ORBIT_OFFSETS.map((offset) => {
              const index = (active + offset + items.length) % items.length
              const entry = items[index]
              const selected = offset === 0
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => go(index)}
                  aria-label={`Show ${entry.title}${selected ? ', selected' : ''}`}
                  aria-pressed={selected}
                  tabIndex={Math.abs(offset) <= 1 ? 0 : -1}
                  className={`spiral-orbit-card absolute overflow-hidden rounded-2xl text-left ${selected ? 'is-selected' : ''}`}
                  style={{
                    transform: `translate(-50%, -50%) translateY(${offset * 28}px) rotateY(${offset * 31}deg) translateZ(${selected ? 155 : 112}px) scale(${selected ? 1 : 0.86})`,
                    opacity: Math.abs(offset) === 2 ? 0.48 : Math.abs(offset) === 1 ? 0.78 : 1,
                    zIndex: selected ? 5 : 3 - Math.abs(offset),
                    pointerEvents: Math.abs(offset) <= 2 ? 'auto' : 'none',
                  }}
                >
                  {entry.logo ? (
                    <>
                      <div className="absolute inset-0 bg-[var(--ok-ink)]" />
                      <div className="absolute inset-x-3 top-3 bottom-[82px] flex items-center justify-center rounded-xl bg-[var(--ok-paper)] p-3">
                        <UniversityLogo key={entry.id} item={entry} />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 h-[82px] bg-[var(--ok-ink)]" />
                      <div className="relative flex h-full flex-col justify-between p-3 text-white">
                        <span className="spiral-gallery-kind self-start">{entry.kind}</span>
                        <div className="mt-auto">
                          <p className="line-clamp-2 font-display text-sm font-semibold leading-tight">{entry.title}</p>
                          <p className="mt-1 line-clamp-1 text-[10px] leading-relaxed text-white/80">{entry.subtitle}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <img src={entry.image} alt={entry.imageAlt ?? ""} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(36,21,47, 0.08), rgba(36,21,47, 0.9))' }} />
                      <div className="relative flex h-full flex-col justify-between p-4 text-white">
                        <span className="spiral-gallery-kind self-start">{entry.kind}</span>
                        <div>
                          <p className="font-display text-xl font-semibold leading-tight">{entry.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/85">{entry.subtitle}</p>
                        </div>
                      </div>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1" aria-live="polite" aria-atomic="true">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ok-ink-soft)]">{item.kind} · {String(active + 1).padStart(2, '0')} of {items.length}</p>
          <p className="mt-1 font-display text-lg font-semibold leading-snug text-[var(--ok-ink)]">{item.title}</p>
          <p className="text-xs text-[var(--ok-ink-soft)]">{item.metric} · {item.metricLabel}</p>
          {item.imageSourceUrl && (
            <a
              href={item.imageSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex min-h-8 items-center text-[10px] font-semibold underline underline-offset-2 text-[var(--ok-green)]"
              aria-label={`Open photo source for ${item.title} on Pexels`}
            >
              Photo source: Pexels ↗
            </a>
          )}
        </div>
        <button
          type="button"
          onClick={() => goToSection(item.targetId)}
          className="spiral-gallery-cta min-h-11 shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold"
        >
          {item.actionLabel} →
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ok-border)] pt-4">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(active - 1)} aria-label={`Previous ${title} option`} className="spiral-gallery-control">←</button>
          <button type="button" onClick={() => go(active + 1)} aria-label={`Next ${title} option`} className="spiral-gallery-control">→</button>
          {!isCompact && !reducedMotion && (
            <button
              type="button"
              onClick={() => setPaused((current) => !current)}
              aria-pressed={paused}
              className="spiral-gallery-pause min-h-11 rounded-full px-3 text-xs font-semibold"
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
        <span className="text-xs font-medium text-[var(--ok-ink-soft)]">Use arrows{isCompact ? ' or swipe' : ' or keyboard arrows'}</span>
      </div>
    </article>
  )
}

export default function SpiralGallery() {
  return (
    <section
      id="spiral"
      aria-labelledby="spiral-heading"
      className="spiral-gallery-section relative scroll-mt-16 overflow-hidden py-14 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <p className="spiral-gallery-eyebrow text-center">Explore what comes next</p>
          <h2 id="spiral-heading" className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Two spirals. A world of possibilities.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
            Explore careers that match your interests, then discover the universities where you could pursue your next step.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
          <GalleryPanel
            eyebrow="Discover your direction"
            title="Career options"
            description="Explore career fields, from technology and engineering to health, business and creative work."
            items={CAREER_SPIRAL_ITEMS}
          />
          <GalleryPanel
            eyebrow="Find your study destination"
            title="Universities"
            description="Explore all 26 public universities and use BOKAMOSO to investigate their admission requirements."
            items={UNIVERSITY_SPIRAL_ITEMS}
          />
        </div>
      </div>
    </section>
  )
}
