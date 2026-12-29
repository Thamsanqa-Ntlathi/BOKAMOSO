import { useEffect, useRef, useState } from 'react'
import { useParallaxScope } from '@/hooks/useParallax'

import { SPIRAL_ITEMS } from '@/data/bokamosoExperience'
const ANGLE_STEP = 38
const PITCH = 72

function goToSection(id: string) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}

export default function SpiralGallery() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(max-width: 959px)').matches : false))
  const [reducedMotion, setReducedMotion] = useState(() => (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  const sectionRef = useRef<HTMLElement>(null)
  useParallaxScope(sectionRef, 0.7)

  useEffect(() => {
    const compactQuery = window.matchMedia('(max-width: 959px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { setIsCompact(compactQuery.matches); setReducedMotion(motionQuery.matches) }
    update()
    compactQuery.addEventListener('change', update)
    motionQuery.addEventListener('change', update)
    return () => { compactQuery.removeEventListener('change', update); motionQuery.removeEventListener('change', update) }
  }, [])

  useEffect(() => {
    if (paused || hovering || reducedMotion || isCompact) return
    const timer = window.setInterval(() => setActive((current) => (current + 1) % SPIRAL_ITEMS.length), 4200)
    return () => window.clearInterval(timer)
  }, [paused, hovering, reducedMotion, isCompact])

  const item = SPIRAL_ITEMS[active]
  const go = (index: number) => setActive(((index % SPIRAL_ITEMS.length) + SPIRAL_ITEMS.length) % SPIRAL_ITEMS.length)

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); go(active + 1) }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); go(active - 1) }
    else if (event.key === 'Home') { event.preventDefault(); go(0) }
    else if (event.key === 'End') { event.preventDefault(); go(SPIRAL_ITEMS.length - 1) }
  }

  return (
    <section
      id="spiral"
      ref={sectionRef}
      aria-labelledby="spiral-heading"
      className="relative scroll-mt-16 overflow-hidden py-16 md:py-24"
      style={{ background: 'radial-gradient(circle at 75% 20%, #047857 0%, #03594d 38%, #04241c 100%)', color: '#f9f8f4' }}
    >
      {/* Ambient parallax light fields */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div data-depth="0.4" className="absolute -top-20 right-[8%] h-80 w-80 rounded-full opacity-25 blur-3xl will-change-transform" style={{ background: '#f6dd38' }} />
        <div data-depth="-0.3" className="absolute bottom-10 left-[4%] h-96 w-96 rounded-full opacity-20 blur-3xl will-change-transform" style={{ background: '#69bc45' }} />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="label-caps" style={{ color: '#f6dd38' }}>Spiral Gallery · a universe of possibilities</p>
            <h2 id="spiral-heading" className="font-display mt-3 text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Every turn opens a new door.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/80 md:text-base">
            Universities, careers and vocational routes arranged in an interactive spiral. Select a card or use the controls to bring an opportunity to the front.
          </p>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Spiral opportunity gallery"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocusCapture={() => setHovering(true)}
          onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovering(false) }}
          className="mt-10 overflow-hidden rounded-[2rem] border border-white/12 bg-black/15 p-5 outline-none md:p-8"
        >
          {isCompact ? (
            <div>
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4" aria-live="polite">
                {SPIRAL_ITEMS.map((entry, index) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-pressed={active === index}
                    className="relative h-64 w-[78vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-3xl text-left transition-all"
                    style={{ outline: active === index ? `3px solid ${entry.accent}` : 'none', outlineOffset: 3 }}
                  >
                    <img src={entry.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#022017] via-[#022017]/55 to-transparent" />
                    <div className="relative flex h-full flex-col justify-end p-5 text-white">
                      <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: entry.accent }}>{entry.kind}</span>
                      <p className="font-display mt-1 text-xl font-semibold leading-tight">{entry.title}</p>
                      <p className="mt-2 text-xs text-white/80">{entry.metric} · {entry.metricLabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
              {/* 3D helical stage */}
              <div className="spiral-stage relative h-[480px] w-full" style={{ perspective: '1400px' }}>
                <div aria-hidden className="absolute inset-0 flex items-center justify-center opacity-30">
                  <div className="h-[460px] w-[2px]" style={{ background: 'linear-gradient(180deg, transparent, #f6dd38, #82eda6, transparent)' }} />
                </div>
                <div
                  className="spiral-helix absolute inset-0"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(-6deg) translateZ(-430px) translateY(${-active * PITCH}px) rotateY(${-active * ANGLE_STEP}deg)`,
                    transition: reducedMotion ? 'none' : 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {SPIRAL_ITEMS.map((entry, index) => {
                    const isFront = index === active
                    const rawAngle = (((index - active) * ANGLE_STEP) % 360 + 540) % 360 - 180
                    const facing = Math.cos((rawAngle * Math.PI) / 180)
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setActive(index)}
                        aria-label={`${entry.kind}: ${entry.title}${isFront ? ' (selected)' : ''}`}
                        aria-pressed={isFront}
                        tabIndex={isFront || facing > 0.1 ? 0 : -1}
                        className="spiral-card absolute top-1/2 left-1/2 -mt-[124px] -ml-[155px] h-[248px] w-[310px] cursor-pointer overflow-hidden rounded-3xl text-left shadow-2xl"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          opacity: facing < -0.1 ? 0 : 1,
                          pointerEvents: facing > 0.08 ? 'auto' : 'none',
                          transform: `translate3d(0, ${index * PITCH}px, 0) rotateY(${index * ANGLE_STEP}deg) translateZ(430px)`,
                          outline: isFront ? `3px solid ${entry.accent}` : 'none',
                          outlineOffset: 4,
                        }}
                      >
                        <img src={entry.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#021b14] via-[#021b14]/50 to-[#021b14]/20" />
                        <div className="relative flex h-full flex-col justify-between p-5 text-white">
                          <div className="flex items-center justify-between text-[11px] font-bold tracking-widest uppercase">
                            <span style={{ color: entry.accent }}>{entry.kind}</span>
                            <span className="rounded-full bg-black/45 px-2 py-0.5">{String(index + 1).padStart(2, '0')}</span>
                          </div>
                          <div>
                            <p className="font-display text-2xl font-semibold leading-tight">{entry.title}</p>
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/85">{entry.subtitle}</p>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Active item detail panel */}
              <div className="rounded-3xl bg-white/[0.08] p-6 backdrop-blur-md md:p-7" aria-live="polite">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full px-3 py-1 text-xs font-bold text-[#04241c]" style={{ background: item.accent }}>{item.kind}</span>
                  <span className="text-xs font-semibold text-white/70">{String(active + 1).padStart(2, '0')} / {SPIRAL_ITEMS.length}</span>
                </div>
                <h3 className="font-display mt-5 text-3xl font-semibold text-white md:text-4xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80 md:text-base">{item.subtitle}</p>
                <div className="mt-6 flex items-baseline gap-3 border-y border-white/15 py-4">
                  <span className="font-display text-5xl font-bold" style={{ color: item.accent }}>{item.metric}</span>
                  <span className="text-sm text-white/80">{item.metricLabel}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => goToSection(item.targetId)}
                    className="min-h-11 cursor-pointer rounded-full px-6 py-3 text-sm font-bold text-[#04241c] transition-transform hover:-translate-y-0.5"
                    style={{ background: item.accent }}
                  >
                    {item.actionLabel} →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Shared carousel controls */}
          <div className={`flex flex-wrap items-center justify-between gap-3 ${isCompact ? 'mt-2' : 'mt-6 border-t border-white/10 pt-5'}`}>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous spiral item" className="min-h-11 min-w-11 cursor-pointer rounded-full border border-white/25 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/20">←</button>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next spiral item" className="min-h-11 min-w-11 cursor-pointer rounded-full border border-white/25 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/20">→</button>
              {!isCompact && !reducedMotion && (
                <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="min-h-11 cursor-pointer rounded-full border border-white/20 px-4 text-xs font-semibold text-white/90 hover:bg-white/10">
                  {paused ? 'Resume rotation' : 'Pause rotation'}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Jump to spiral item">
              {SPIRAL_ITEMS.map((entry, index) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => go(index)}
                  aria-label={`Show ${entry.title}`}
                  aria-current={index === active ? 'true' : undefined}
                  className="h-3.5 rounded-full transition-all"
                  style={{ width: index === active ? 28 : 14, background: index === active ? item.accent : 'rgba(255,255,255,0.28)' }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
