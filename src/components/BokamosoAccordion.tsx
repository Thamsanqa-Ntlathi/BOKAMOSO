import { useEffect, useRef, useState } from 'react'

import { BOKAMOSO_STORY } from '@/data/bokamosoExperience'

function scrollToSection(id: string) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}

export default function BokamosoAccordion() {
  const [active, setActive] = useState(0)
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false))
  const panelRefs = useRef<Array<HTMLDivElement | null>>([])

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setIsCompact(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const onPanelKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % BOKAMOSO_STORY.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + BOKAMOSO_STORY.length) % BOKAMOSO_STORY.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = BOKAMOSO_STORY.length - 1
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setActive(index)
      return
    } else return
    event.preventDefault()
    setActive(next)
    panelRefs.current[next]?.focus()
  }

  return (
    <section id="story" aria-labelledby="story-heading" className="scroll-mt-16 overflow-hidden py-16 md:py-24" style={{ background: 'var(--ok-cream)' }}>
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="label-caps">The BOKAMOSO story · eight letters, one journey</p>
            <h2 id="story-heading" className="font-display mt-3 text-4xl font-semibold tracking-tight md:text-6xl" style={{ color: 'var(--ok-ink)' }}>
              From a dream to a future you own.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed md:text-base" style={{ color: 'var(--ok-ink-soft)' }}>
            Select a letter to unfold each chapter. Every stage connects to a real tool on this page.
          </p>
        </div>

        {/* Desktop horizontal accordion */}
        {isCompact ? (
        <div className="mt-8 space-y-2.5" role="group" aria-label="BOKAMOSO eight-letter story accordion (mobile)">
          {BOKAMOSO_STORY.map((panel, index) => {
            const isActive = active === index
            return (
              <div
                key={panel.key}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                aria-controls={`story-mobile-copy-${panel.key}`}
                aria-label={`${panel.letter} — ${panel.title}`}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onPanelKeyDown(event, index)}
                className="bokamoso-panel relative cursor-pointer overflow-hidden rounded-2xl text-white"
                style={{ height: isActive ? 380 : 76, transition: 'height 550ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <img src={panel.image} alt="" loading="lazy" decoding="async" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0" style={{ background: isActive ? 'linear-gradient(180deg, rgba(36,21,47,0.22), rgba(36,21,47,0.96))' : 'linear-gradient(90deg, rgba(36,21,47,0.88), rgba(36,21,47,0.72))' }} />
                <div className="relative flex h-full flex-col justify-between p-5">
                  <div className="flex items-center gap-4">
                    <span className="font-display text-4xl font-bold leading-none" style={{ color: panel.accent }}>{panel.letter}</span>
                    {!isActive && <span className="font-display text-lg font-semibold">{panel.title}</span>}
                  </div>
                  {isActive && (
                    <div id={`story-mobile-copy-${panel.key}`}>
                      <h3 className="font-display text-2xl font-semibold">{panel.title}</h3>
                      <p className="mt-1.5 text-sm font-semibold" style={{ color: panel.accent }}>{panel.story}</p>
                      <p className="mt-2 text-xs leading-relaxed text-white/85">{panel.detail}</p>
                      <a
                        href={`#${panel.targetId}`}
                        onClick={(event) => { event.preventDefault(); event.stopPropagation(); scrollToSection(panel.targetId) }}
                        className="mt-4 inline-flex min-h-11 items-center rounded-full px-4 py-2 text-xs font-bold text-[var(--ok-ink)]"
                        style={{ background: panel.accent }}
                      >
                        {panel.ctaLabel} →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        ) : (
        <div className="mt-10 flex h-[540px] gap-2" role="group" aria-label="BOKAMOSO eight-letter story accordion (desktop)">
          {BOKAMOSO_STORY.map((panel, index) => {
            const isActive = active === index
            return (
              <div
                key={panel.key}
                ref={(el) => { panelRefs.current[index] = el }}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                aria-controls={`story-copy-${panel.key}`}
                aria-label={`${panel.letter} — ${panel.title}`}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onPanelKeyDown(event, index)}
                className="bokamoso-panel relative cursor-pointer overflow-hidden rounded-3xl text-left"
                style={{ flexGrow: isActive ? 7 : 1, flexBasis: 0, minWidth: 0, outlineColor: panel.accent }}
              >
                <img src={panel.image} alt="" loading="lazy" decoding="async" className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700" style={{ transform: isActive ? 'scale(1.04)' : 'scale(1)' }} />
                <div className="pointer-events-none absolute inset-0" style={{ background: isActive ? 'linear-gradient(180deg, rgba(36,21,47,0.22) 0%, rgba(36,21,47,0.82) 65%, rgba(36,21,47,0.97) 100%)' : 'linear-gradient(180deg, rgba(36,21,47,0.55), rgba(36,21,47,0.88))' }} />
                <div className="relative flex h-full flex-col justify-between p-5 text-white md:p-7">
                  <div className="flex items-start justify-between">
                    <span className="font-display font-bold leading-none" style={{ fontSize: isActive ? '5.5rem' : '3.5rem', color: isActive ? panel.accent : '#ffffff', transition: 'font-size 500ms ease, color 400ms ease' }}>
                      {panel.letter}
                    </span>
                    <span className="rounded-full border border-white/30 px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase" style={{ opacity: isActive ? 1 : 0, transition: 'opacity 350ms' }}>
                      {index + 1} / 8
                    </span>
                  </div>
                  {isActive ? (
                    <div id={`story-copy-${panel.key}`} className="bokamoso-panel-copy max-w-lg" style={{ opacity: 1 }}>
                      <h3 className="font-display text-3xl font-semibold leading-tight lg:text-4xl">{panel.title}</h3>
                      <p className="mt-3 text-base font-semibold lg:text-lg" style={{ color: panel.accent }}>{panel.story}</p>
                      <p className="mt-3 text-sm leading-relaxed text-white/85">{panel.detail}</p>
                      <a
                        href={`#${panel.targetId}`}
                        onClick={(event) => { event.preventDefault(); event.stopPropagation(); scrollToSection(panel.targetId) }}
                        className="mt-6 inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm font-bold text-[var(--ok-ink)] transition-transform hover:-translate-y-0.5"
                        style={{ background: panel.accent }}
                      >
                        {panel.ctaLabel} →
                      </a>
                    </div>
                  ) : (
                    <div className="bokamoso-panel-label" aria-hidden="true">
                      <p className="font-display text-lg font-semibold leading-tight [writing-mode:vertical-rl] rotate-180">{panel.title}</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        )}

        <blockquote className="mt-10 rounded-3xl px-6 py-8 text-center md:mt-12 md:px-16 md:py-10" style={{ background: 'linear-gradient(135deg, var(--ok-ink), var(--ok-teal-deep))', color: 'var(--ok-cream)' }}>
          <p className="font-display mx-auto max-w-4xl text-xl leading-snug font-semibold md:text-3xl">
            “BOKAMOSO is more than a platform. It is a journey from having a dream to having a plan, and from having a plan to building a future.”
          </p>
        </blockquote>
      </div>
    </section>
  )
}
