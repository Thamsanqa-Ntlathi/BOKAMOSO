import { useRef } from 'react'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import { useParallaxScope } from '@/hooks/useParallax'

interface Props {
  onStart: () => void
  onChat: () => void
  onExploreSpiral?: () => void
  hasResults?: boolean
}

const PATHWAYS = [
  { label: 'University', detail: 'Compare courses', Icon: GraduationCap },
  { label: 'TVET', detail: 'Explore practical routes', Icon: Compass },
  { label: 'Careers', detail: 'Connect interests to work', Icon: BriefcaseBusiness },
]

const REACH = [
  ['26', 'public universities · APS methods configured'],
  ['519', 'source-linked university programme records'],
  ['50', 'public TVET colleges in the directory'],
  ['46', 'career profiles with study-route links'],
]

export default function Hero({ onStart, onChat, onExploreSpiral, hasResults }: Props) {
  const heroRef = useRef<HTMLElement>(null)
  useParallaxScope(heroRef, 1)

  return (
    <header ref={heroRef} className="bokamoso-hero relative overflow-hidden">
      {/* Atmospheric depth, a fine technical grid and orbital route lines. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-depth="0.2"
          className="absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl will-change-transform"
          style={{ background: 'radial-gradient(circle, var(--ok-amber), transparent 68%)' }}
        />
        <div
          data-depth="-0.18"
          className="absolute -right-28 top-20 h-[35rem] w-[35rem] rounded-full opacity-35 blur-3xl will-change-transform"
          style={{ background: 'radial-gradient(circle, var(--ok-coral), transparent 68%)' }}
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.28) 1px, transparent 1px)',
            backgroundSize: '54px 54px',
            maskImage: 'linear-gradient(to bottom, black, transparent 92%)',
          }}
        />
        <div data-depth="0.1" className="absolute inset-0 opacity-[0.12] will-change-transform">
          <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
            {Array.from({ length: 8 }).map((_, index) => (
              <ellipse
                key={index}
                cx="1100"
                cy="390"
                rx={180 + index * 74}
                ry={95 + index * 43}
                stroke="var(--ok-paper)"
                strokeWidth="1"
                transform="rotate(-22 1100 390)"
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pt-12 pb-14 sm:gap-10 md:px-8 md:pt-16 lg:grid-cols-12 lg:gap-5 lg:pt-20 lg:pb-16">
        <div className="relative z-10 lg:col-span-7">
          <p
            className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/85 shadow-lg backdrop-blur-md sm:text-[11px]"
          >
            <span className="h-2 w-2 rounded-full shadow-[0_0_14px_var(--ok-amber)]" style={{ background: 'var(--ok-amber)' }} aria-hidden />
            Your South African post-school compass
          </p>

          <h1
            className="font-display animate-rise mt-7 max-w-4xl font-semibold leading-[0.91] tracking-[-0.065em]"
            style={{ fontSize: 'clamp(3.25rem, 7.4vw, 6.7rem)' }}
          >
            There’s more than
            <br />
            one way <span style={{ color: 'var(--ok-amber)' }}>forward.</span>
          </h1>

          <div className="animate-rise mt-7 max-w-2xl">
            <p className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
              Your future is bigger than one result.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/78 sm:text-lg">
              Turn your school marks and interests into a clearer picture of what comes next. Discover university courses, TVET routes and careers, then start shaping a plan that feels like yours.
            </p>
          </div>

          <div className="animate-rise mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[var(--ok-ink)] shadow-[0_14px_36px_rgba(229,179,76,.22)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(229,179,76,.3)] active:translate-y-0 sm:text-base"
              style={{ background: 'linear-gradient(110deg, var(--ok-amber), #FFF0C8)' }}
            >
              {hasResults ? 'Review my results' : 'Explore my options'}
              <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden />
            </button>
            <button
              type="button"
              onClick={onChat}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[var(--ok-coral)] px-7 py-3.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/10 active:translate-y-0 sm:text-base"
            >
              <Sparkles size={17} aria-hidden />
              Ask the guide
            </button>
            {onExploreSpiral && (
              <button
                type="button"
                onClick={onExploreSpiral}
                className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-[var(--ok-paper)] underline decoration-2 decoration-[var(--ok-coral)] underline-offset-8 transition-colors hover:text-white"
              >
                Explore the journey ↓
              </button>
            )}
          </div>

          <p className="mt-5 max-w-xl text-xs leading-relaxed text-white/55 sm:text-sm">
            Start with what you know. Rules that still need confirmation stay clearly labelled; estimates are guidance, not admission guarantees.
          </p>

          <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {REACH.map(([number, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/15 bg-white/[0.07] px-3 py-3.5 backdrop-blur-sm transition-colors hover:bg-white/[0.11] sm:px-4"
              >
                <dt className="font-display text-3xl font-semibold tracking-tight sm:text-4xl" style={{ color: 'var(--ok-amber)' }}>
                  {number}
                </dt>
                <dd className="mt-1.5 text-[10px] leading-snug text-white/75 sm:text-[11px]">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* A layered pathway showcase: a little like a moving design gallery, but built around learner choices. */}
        <div
          className="relative mx-auto h-[410px] w-full max-w-[560px] sm:h-[480px] lg:col-span-5 lg:h-[540px]"
          style={{ perspective: '1200px' }}
          aria-label="Illustration of university, TVET and career pathways"
          role="img"
        >
          <div data-depth="0.12" className="absolute left-1/2 top-1/2 aspect-square w-[88%] max-w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 will-change-transform">
            <div className="absolute inset-[9%] rounded-full border border-dashed border-white/20" />
            <div className="absolute inset-[22%] rounded-full border border-white/10" />
            <div className="absolute left-[8%] top-[22%] h-2.5 w-2.5 rounded-full shadow-[0_0_20px_var(--ok-amber)]" style={{ background: 'var(--ok-amber)' }} />
            <div className="absolute bottom-[19%] right-[12%] h-2 w-2 rounded-full shadow-[0_0_18px_var(--ok-coral)]" style={{ background: 'var(--ok-coral)' }} />
            <div className="absolute right-[17%] top-[11%] h-1.5 w-1.5 rounded-full bg-white/80" />
          </div>

          <div data-depth="0.35" className="absolute left-1/2 top-1/2 z-10 w-[73%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 will-change-transform">
            <div
              className="overflow-hidden rounded-[2rem] border border-white/35 p-5 text-[var(--ok-ink)] shadow-[0_35px_100px_rgba(9,4,18,.42)] backdrop-blur-xl sm:p-6"
              style={{ background: 'linear-gradient(145deg, rgba(255,252,246,.98), rgba(247,228,232,.95))' }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-extrabold uppercase tracking-[0.2em]" style={{ color: 'var(--ok-ink-soft)' }}>
                  Bokamoso · Pathway studio
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider" style={{ background: 'rgba(40,124,112,.12)', color: 'var(--ok-green)' }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--ok-green)' }} />
                  Ready to explore
                </span>
              </div>

              <div className="mt-6 flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg" style={{ background: 'linear-gradient(145deg, var(--ok-coral), #8F315A)' }}>
                  <Compass size={25} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--ok-ink-soft)' }}>
                    Your next move
                  </p>
                  <p className="font-display mt-1 text-xl font-bold leading-tight sm:text-2xl">
                    One start.
                    <br />
                    Many possibilities.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                {PATHWAYS.map(({ label, detail, Icon }, index) => (
                  <div key={label} className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white/75 px-3 py-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: index === 1 ? 'rgba(40,124,112,.12)' : 'rgba(198,90,119,.12)', color: index === 1 ? 'var(--ok-green)' : 'var(--ok-coral)' }}>
                      <Icon size={18} strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold">{label}</p>
                      <p className="text-[10px]" style={{ color: 'var(--ok-ink-soft)' }}>{detail}</p>
                    </div>
                    <ArrowUpRight size={15} style={{ color: 'var(--ok-ink-soft)' }} />
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4 text-[9px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--ok-ink-soft)' }}>
                <span>Explore · Compare · Plan</span>
                <span style={{ color: 'var(--ok-coral)' }}>01 / 03</span>
              </div>
            </div>
          </div>

          <div data-depth="0.62" className="absolute right-0 top-[7%] z-20 w-[42%] max-w-[178px] will-change-transform sm:right-1">
            <div className="rounded-2xl border border-white/25 bg-[#32163F]/90 p-3.5 text-white shadow-[0_18px_45px_rgba(0,0,0,.3)] backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between">
                <GraduationCap size={20} style={{ color: 'var(--ok-amber)' }} />
                <span className="text-[9px] font-bold tracking-[0.16em] text-white/55">01</span>
              </div>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.14em]">University</p>
              <p className="mt-1 text-[10px] leading-snug text-white/65">Compare courses and entry routes.</p>
            </div>
          </div>

          <div data-depth="-0.42" className="absolute left-0 top-[43%] z-20 w-[40%] max-w-[170px] will-change-transform">
            <div className="rounded-2xl border border-white/25 bg-[#FFF7EA]/95 p-3.5 text-[var(--ok-ink)] shadow-[0_18px_45px_rgba(0,0,0,.25)] backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between">
                <Compass size={19} style={{ color: 'var(--ok-green)' }} />
                <span className="text-[9px] font-bold tracking-[0.16em]" style={{ color: 'var(--ok-ink-soft)' }}>02</span>
              </div>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.14em]">TVET routes</p>
              <p className="mt-1 text-[10px] leading-snug" style={{ color: 'var(--ok-ink-soft)' }}>Explore skills-first options.</p>
            </div>
          </div>

          <div data-depth="0.78" className="absolute bottom-[5%] right-[1%] z-20 w-[43%] max-w-[180px] will-change-transform sm:bottom-[3%]">
            <div className="rounded-2xl border border-white/25 bg-[#8F315A]/95 p-3.5 text-white shadow-[0_18px_45px_rgba(0,0,0,.3)] backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between">
                <BriefcaseBusiness size={19} style={{ color: 'var(--ok-amber)' }} />
                <span className="text-[9px] font-bold tracking-[0.16em] text-white/60">03</span>
              </div>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.14em]">Career paths</p>
              <p className="mt-1 text-[10px] leading-snug text-white/70">Connect what you enjoy to what’s possible.</p>
            </div>
          </div>

          <div data-depth="0.5" className="absolute bottom-[10%] left-[5%] z-30 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[8px] font-bold uppercase tracking-[0.18em] text-white/80 shadow-xl backdrop-blur-md will-change-transform">
            South Africa · 2027
          </div>
        </div>
      </div>

      <div aria-hidden className="relative border-y border-white/10 bg-black/10 py-3">
        <div className="animate-marquee flex w-max items-center gap-8">
          {[...Array(2)].flatMap((_, row) => ['UNIVERSITY', 'TVET COLLEGE', 'CAREER DISCOVERY', 'APS GUIDANCE', 'YOUR NEXT CHAPTER'].map((item, index) => (
            <span key={`${row}-${index}`} className="inline-flex items-center gap-8 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/65 sm:text-xs">
              {item}
              <span className="text-lg" style={{ color: 'var(--ok-coral)' }}>✳</span>
            </span>
          )))}
        </div>
      </div>

      <div aria-hidden className="relative -mb-px leading-none">
        <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-8 w-full md:h-14">
          <path d="M0,32 C360,72 1080,-8 1440,32 L1440,64 L0,64 Z" fill="var(--ok-cream)" />
        </svg>
      </div>
    </header>
  )
}
