import { useRef } from 'react'
import { useParallaxScope } from '@/hooks/useParallax'

interface Props {
  onStart: () => void
  onChat: () => void
  onExploreSpiral?: () => void
  hasResults?: boolean
}

export default function Hero({ onStart, onChat, onExploreSpiral, hasResults }: Props) {
  const heroRef = useRef<HTMLElement>(null)
  useParallaxScope(heroRef, 1)

  return (
    <header
      ref={heroRef}
      className="bokamoso-hero relative overflow-hidden"
    >
      {/* Layered parallax backdrop: light orbs + contour rings (depth 0.15–0.3) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div data-depth="0.25" className="bokamoso-hero-orb bokamoso-hero-orb--amber absolute -top-28 -left-28 h-[30rem] w-[30rem] rounded-full opacity-30 blur-3xl will-change-transform" />
        <div data-depth="-0.2" className="bokamoso-hero-orb bokamoso-hero-orb--rose absolute top-24 right-[12%] h-[26rem] w-[26rem] rounded-full opacity-25 blur-3xl will-change-transform" />
        <div data-depth="0.15" className="absolute inset-0 opacity-[0.12] will-change-transform">
          <svg className="h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" fill="none">
            {Array.from({ length: 9 }).map((_, i) => (
              <ellipse key={i} cx="900" cy="380" rx={160 + i * 95} ry={110 + i * 62} stroke="var(--ok-paper)" strokeWidth="1.2" transform={`rotate(-18 900 380)`} />
            ))}
          </svg>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-12 pb-24 md:px-8 md:pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] uppercase" style={{ color: 'var(--ok-amber)' }}>
            <span className="h-2 w-2 rounded-full" style={{ background: 'var(--ok-amber)' }} aria-hidden />
            For South African learners · Grades 10–12 &amp; matriculants
          </p>
          <h1 className="font-display animate-rise mt-6 leading-[0.92] font-semibold tracking-tight" style={{ fontSize: 'clamp(3.8rem, 11vw, 8.8rem)' }}>
            Boka<span style={{ color: 'var(--ok-amber)' }}>moso</span>
          </h1>
          <p className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
            <em className="font-display text-2xl text-white">Your future, mapped.</em> Enter your marks once — compare 26 public universities with configured APS/AP methods, national NSC pass patterns, 50 TVET colleges and 46 career routes.
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
            Programme-specific rules that need manual confirmation are clearly labelled. Recommendations are guidance, never guarantees of admission or employment.
          </p>

          <div className="animate-rise mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="min-h-12 cursor-pointer rounded-full px-8 py-4 text-base font-bold text-[var(--ok-ink)] shadow-xl transition-transform hover:-translate-y-0.5 active:translate-y-0"
              style={{ background: 'linear-gradient(110deg, var(--ok-amber), #FFF0C8)' }}
            >
              {hasResults ? 'Review my results' : 'Explore my options'}
            </button>
            <button
              type="button"
              onClick={onChat}
              className="min-h-12 cursor-pointer rounded-full border-2 px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-white/10"
              style={{ borderColor: 'var(--ok-coral)' }}
            >
              Ask the guide
            </button>
            {onExploreSpiral && (
              <button type="button" onClick={onExploreSpiral} className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-[var(--ok-paper)] underline decoration-2 underline-offset-8 hover:text-white">
                Spin the opportunity spiral ↓
              </button>
            )}
          </div>

          <dl className="animate-rise mt-12 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              ['26', 'public universities · 26 configured APS/AP methods'],
              ['519', 'source-linked university programme records'],
              ['50', 'public TVET colleges in the directory'],
              ['46', 'career profiles with uni & TVET links'],
            ].map(([num, label]) => (
              <div key={label} className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
                <dt className="font-display text-3xl font-semibold md:text-4xl" style={{ color: 'var(--ok-amber)' }}>{num}</dt>
                <dd className="mt-1.5 text-xs leading-snug text-white/80">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3D Parallax layered cards (Feature 9) — desktop stage */}
        <div className="relative hidden h-[520px] lg:col-span-5 lg:block" style={{ perspective: '1100px' }} aria-hidden="true">
          <div data-depth="0.3" className="absolute top-4 left-8 w-[330px] will-change-transform">
            <div className="rounded-3xl border border-white/20 p-6 text-[var(--ok-ink)] shadow-2xl" style={{ background: 'var(--ok-paper)', transform: 'rotate(-6deg)' }}>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ok-ink-soft)' }}>
                <span>University APS</span><span className="rounded-full px-2.5 py-0.5 text-white" style={{ background: 'var(--ok-green)' }}>Verified engine</span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-6xl font-bold" style={{ color: 'var(--ok-ink-soft)' }}>36</span>
                <span className="font-display text-2xl text-black/50">/ 42</span>
              </div>
              <div className="mt-4 space-y-2 text-xs font-semibold">
                <div className="flex justify-between rounded-xl bg-black/[0.05] px-3 py-2"><span>Mathematics · 78%</span><span>7 pts</span></div>
                <div className="flex justify-between rounded-xl bg-black/[0.05] px-3 py-2"><span>English HL · 82%</span><span>7 pts</span></div>
              </div>
              <p className="mt-3 text-[11px] text-black/55">Illustrative example · method scale varies by university</p>
            </div>
          </div>

          <div data-depth="0.55" className="absolute top-[210px] right-2 w-[290px] will-change-transform">
            <div className="rounded-3xl border border-white/30 p-5 shadow-2xl" style={{ background: 'var(--ok-coral-soft)', color: 'var(--ok-ink)', transform: 'rotate(7deg)' }}>
              <p className="text-xs font-bold uppercase tracking-wider">National NSC pattern</p>
              <p className="font-display mt-2 text-2xl leading-tight font-bold">Bachelor’s Degree pass pattern met</p>
              <p className="mt-3 inline-block rounded-full bg-[var(--ok-ink)] px-3 py-1 text-[11px] font-semibold text-white">Estimate · not an official certificate</p>
            </div>
          </div>

          <div data-depth="0.8" className="absolute top-[360px] left-0 w-[280px] will-change-transform">
            <div className="rounded-3xl border border-white/20 p-5 text-white shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(36,21,47,.88)', transform: 'rotate(-3deg)' }}>
              <p className="text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--ok-amber)' }}>One plan, every route</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-white/15 px-3 py-1">University</span>
                <span className="rounded-full bg-white/15 px-3 py-1">TVET college</span>
                <span className="rounded-full bg-white/15 px-3 py-1">Career</span>
              </div>
              <p className="mt-3 text-xs text-white/75">7-stage personal application tracker</p>
            </div>
          </div>
        </div>

        {/* Mobile layered parallax strip */}
        <div className="relative -mt-4 flex gap-3 overflow-hidden pb-2 lg:hidden" aria-hidden="true">
          <div data-depth="0.3" className="min-w-[210px] flex-1 rounded-2xl p-4 text-[var(--ok-ink)] shadow-lg will-change-transform" style={{ background: 'var(--ok-paper)' }}>
            <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--ok-ink-soft)' }}>APS comparison</p>
            <p className="font-display mt-1 text-2xl font-bold">26 methods</p>
          </div>
          <div data-depth="0.5" className="min-w-[210px] flex-1 rounded-2xl p-4 text-[var(--ok-ink)] shadow-lg will-change-transform" style={{ background: 'var(--ok-coral-soft)' }}>
            <p className="text-[10px] font-bold tracking-wider uppercase">NSC estimator</p>
            <p className="font-display mt-1 text-2xl font-bold">7 subjects</p>
          </div>
          <div data-depth="0.7" className="min-w-[190px] flex-1 rounded-2xl bg-white/10 p-4 text-white shadow-lg will-change-transform">
            <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--ok-amber)' }}>My Plan</p>
            <p className="font-display mt-1 text-xl font-bold">Track goals</p>
          </div>
        </div>
      </div>

      {/* Soft wave edge into the story section */}
      <div aria-hidden className="relative -mb-px leading-none">
        <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-8 w-full md:h-14">
          <path d="M0,32 C360,72 1080,-8 1440,32 L1440,64 L0,64 Z" fill="var(--ok-cream)" />
        </svg>
      </div>
    </header>
  )
}
