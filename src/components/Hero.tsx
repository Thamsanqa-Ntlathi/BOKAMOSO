import { useRef } from 'react'
import { ArrowUpRight, Compass, Sparkles } from 'lucide-react'
import { useParallaxScope } from '@/hooks/useParallax'

interface Props {
  onStart: () => void
  onChat: () => void
  onExploreSpiral?: () => void
  hasResults?: boolean
}

const REACH = [
  ['26', 'public universities'],
  ['519', 'university programme records'],
  ['50', 'public TVET colleges'],
  ['46', 'career profiles'],
]

export default function Hero({ onStart, onChat, onExploreSpiral, hasResults }: Props) {
  const heroRef = useRef<HTMLElement>(null)
  useParallaxScope(heroRef, 0.7)

  return (
    <header ref={heroRef} className="bokamoso-hero relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-depth="0.12"
          className="absolute -left-40 -top-48 h-[38rem] w-[38rem] rounded-full opacity-25 blur-3xl will-change-transform"
          style={{ background: 'radial-gradient(circle, #9BB7D4, transparent 68%)' }}
        />
        <div
          data-depth="-0.1"
          className="absolute -right-32 top-0 h-[35rem] w-[35rem] rounded-full opacity-25 blur-3xl will-change-transform"
          style={{ background: 'radial-gradient(circle, var(--ok-coral), transparent 70%)' }}
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'linear-gradient(to bottom, black, transparent 90%)',
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pt-12 pb-9 sm:px-7 sm:pt-16 md:px-8 lg:pt-20">
        <div className="relative z-10">
          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/85 shadow-lg backdrop-blur-md sm:text-[11px]">
            <span className="h-2 w-2 rounded-full shadow-[0_0_14px_var(--ok-amber)]" style={{ background: 'var(--ok-amber)' }} aria-hidden="true" />
            Your South African post-school compass
          </p>

          <h1
            className="font-display animate-rise mt-6 max-w-full font-bold uppercase leading-[0.82] tracking-[-0.09em]"
            style={{ fontSize: 'clamp(3.5rem, 11.5vw, 9.25rem)' }}
          >
            <span className="text-white">BOKA</span><span style={{ color: 'var(--ok-amber)' }}>MOSO</span>
          </h1>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.34em] text-white/55 sm:text-xs">
            A future with more than one direction
          </p>
        </div>

        <div className="mt-8 grid items-center gap-5 md:mt-10 lg:grid-cols-12 lg:gap-8">
          <div className="relative z-10 lg:col-span-5">
            <h2 className="font-display max-w-xl text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
              Your future is bigger than one result.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/78 sm:text-lg">
              Start with your marks and interests. Explore university courses, TVET routes and careers, then shape a plan for the next chapter.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[var(--ok-ink)] shadow-[0_14px_36px_rgba(229,179,76,.22)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(229,179,76,.3)] active:translate-y-0 sm:text-base"
                style={{ background: 'linear-gradient(110deg, var(--ok-amber), #FFF0C8)' }}
              >
                {hasResults ? 'Review my results' : 'Explore my options'}
                <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onChat}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/50 px-6 py-3.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-1 hover:border-[var(--ok-amber)] hover:bg-white/10 active:translate-y-0 sm:text-base"
              >
                <Sparkles size={17} aria-hidden="true" />
                Ask the guide
              </button>
              {onExploreSpiral && (
                <button
                  type="button"
                  onClick={onExploreSpiral}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-semibold text-[var(--ok-amber)] underline decoration-1 underline-offset-8 transition-colors hover:text-white"
                >
                  <Compass size={15} aria-hidden="true" />
                  Explore the journey
                </button>
              )}
            </div>

            <p className="mt-5 max-w-lg text-xs leading-relaxed text-white/55 sm:text-sm">
              Programme rules that still need confirmation are clearly labelled. Results are guidance, not admission guarantees.
            </p>
          </div>

          {/* An original, locally-inspired mountain illustration: a calm horizon and one learner looking ahead. */}
          <div
            className="relative mx-auto h-[310px] w-full max-w-[680px] sm:h-[390px] lg:col-span-7 lg:h-[485px]"
            aria-hidden="true"
          >
            <div data-depth="0.12" className="absolute inset-x-0 bottom-0 top-2 overflow-hidden rounded-[2rem] border border-white/15 shadow-[0_35px_90px_rgba(10,8,25,.28)] will-change-transform sm:rounded-[2.5rem]">
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #8FAFD0 0%, #C0C9D8 38%, #F0CDAA 72%, #5A456C 100%)' }} />
              <div className="absolute inset-0 opacity-35" style={{ background: 'radial-gradient(ellipse at 72% 27%, rgba(255,239,197,.9), transparent 28%), linear-gradient(125deg, transparent 48%, rgba(40,31,67,.14) 100%)' }} />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 760 540" preserveAspectRatio="xMidYMid slice" fill="none">
                <defs>
                  <linearGradient id="bokamoso-ridge-back" x1="380" y1="150" x2="380" y2="450" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F1E6E0" />
                    <stop offset="1" stopColor="#8C7899" />
                  </linearGradient>
                  <linearGradient id="bokamoso-ridge-mid" x1="350" y1="245" x2="350" y2="530" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#746789" />
                    <stop offset="1" stopColor="#473451" />
                  </linearGradient>
                  <linearGradient id="bokamoso-ridge-front" x1="360" y1="335" x2="360" y2="540" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#4D385B" />
                    <stop offset="1" stopColor="#21192F" />
                  </linearGradient>
                  <radialGradient id="bokamoso-sun-glow">
                    <stop stopColor="#FFF0C8" stopOpacity=".95" />
                    <stop offset="1" stopColor="#E5B34C" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle cx="565" cy="145" r="116" fill="url(#bokamoso-sun-glow)" />
                <circle cx="565" cy="145" r="43" fill="#FFEBC2" fillOpacity=".9" />
                <path d="M72 130c31-24 66-24 97 0 20-17 48-17 67 0" stroke="#FFF9F0" strokeOpacity=".48" strokeWidth="2" strokeLinecap="round" />
                <path d="M420 82c27-19 57-19 84 0 18-13 39-13 57 0" stroke="#FFF9F0" strokeOpacity=".38" strokeWidth="2" strokeLinecap="round" />

                <path d="M0 350 105 263 157 305 259 157 335 252 423 177 505 274 590 197 760 337V540H0V350Z" fill="url(#bokamoso-ridge-back)" />
                <path d="m211 225 48-68 37 47-25-9-16-19-18 32-26 17Zm211-48 81 97-47-31-34-66Zm168 20 31 37-40-22-20-18 29 3Z" fill="#FFF9F2" fillOpacity=".68" />
                <path d="M0 400 92 330 171 370 285 245 363 330 470 250 554 344 650 266 760 374V540H0V400Z" fill="url(#bokamoso-ridge-mid)" />
                <path d="m285 245 78 85-58-29-24-56-31 41 35-41Zm185 5 84 94-59-39-25-55-28 36 28-36Z" fill="#DCCBD8" fillOpacity=".42" />
                <path d="m0 454 116-80 90 55 125-91 89 74 115-66 105 70 120-44v168H0V454Z" fill="url(#bokamoso-ridge-front)" />
                <path d="M0 500c122-42 208-34 300-2 98 34 182 31 273-4 74-29 125-26 187 0v46H0v-40Z" fill="#20182D" fillOpacity=".75" />

                {/* A winding golden route leading toward the open horizon. */}
                <path d="M120 540c69-75 97-98 164-108 49-7 64-27 91-56 29-32 59-47 93-59 24-9 42-29 55-52" stroke="#F8D98F" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 10" strokeOpacity=".85" />
                <circle cx="523" cy="265" r="5" fill="#FFF0C8" />

                {/* Small hiker silhouette, standing on the ridge and looking out. */}
                <g transform="translate(554 328)" fill="#21192F">
                  <circle cx="0" cy="0" r="9" />
                  <path d="M-7 12c5-5 12-4 16 1l7 43-10 4-5-27-4 29h-11l4-33-7-13 6-4Z" />
                  <path d="m-8 15-14 24 5 4 17-19 3-8-11-1Zm17 1 13 18-5 4-15-14-2-7 9-1Z" />
                  <path d="m-12 52-5 37h8l9-32 5 32h8L10 52H-12Z" />
                  <path d="M-10 16c-3-8-1-12 5-15l10 2c5 4 7 9 6 17l-5 3-13-2-3-5Z" fill="#563A60" />
                </g>
                <path d="M0 540h760" stroke="#E5B34C" strokeOpacity=".32" />
              </svg>

              <div className="absolute bottom-4 left-4 rounded-full border border-white/25 bg-[#24152F]/35 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur-md sm:bottom-5 sm:left-5 sm:px-4 sm:text-[10px]">
                Find your own way forward
              </div>
            </div>
            <div data-depth="0.45" className="absolute right-0 top-0 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/85 shadow-lg backdrop-blur-lg will-change-transform sm:text-[10px]">
              Explore · Compare · Plan
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 border-t border-white/15 pt-5 sm:grid-cols-4 lg:mt-10">
          {REACH.map(([number, label], index) => (
            <div
              key={label}
              className={`px-3 py-2 sm:px-5 ${index > 0 ? 'border-l border-white/15' : ''}`}
            >
              <dt className="font-display text-3xl font-semibold tracking-tight text-[var(--ok-amber)] sm:text-4xl">{number}</dt>
              <dd className="mt-1 text-[10px] leading-snug text-white/65 sm:text-xs">{label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div aria-hidden="true" className="relative -mb-px leading-none">
        <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-8 w-full md:h-14">
          <path d="M0,32 C360,72 1080,-8 1440,32 L1440,64 L0,64 Z" fill="var(--ok-cream)" />
        </svg>
      </div>
    </header>
  )
}
