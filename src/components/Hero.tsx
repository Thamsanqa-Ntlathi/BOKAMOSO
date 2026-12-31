interface Props {
  onStart: () => void
  onChat: () => void
  hasResults: boolean
}

export default function Hero({ onStart, onChat, hasResults }: Props) {
  return (
    <header className="relative isolate min-h-[680px] overflow-hidden bg-[#18265b] text-white md:min-h-[740px]">
      <picture aria-hidden="true" className="pointer-events-none absolute inset-0">
        <source
          srcSet="/images/bokamoso-mountain-hero-4k.webp 3840w"
          sizes="100vw"
          type="image/webp"
        />
        <img
          src="/images/bokamoso-mountain-hero.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center brightness-[1.08] contrast-[1.08] saturate-[1.12]"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = '/images/bokamoso-mountain-hero.jpg'
          }}
        />
      </picture>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[#111d4b]/95 via-[#1b2b60]/72 to-[#1b2b60]/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10204b]/10 via-transparent to-[#24184d]/65" />
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="absolute right-[16%] top-12 h-72 w-72 rounded-full bg-amber-200/15 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.10]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.5) .65px, transparent .65px)', backgroundSize: '5px 5px' }} />
      </div>

      <div className="relative mx-auto flex min-h-[680px] max-w-6xl flex-col px-5 pb-10 pt-16 md:min-h-[740px] md:px-8 md:pb-14 md:pt-24">
        <div className="max-w-xl">
          <p className="label-caps animate-rise inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-2 text-cyan-50 shadow-sm backdrop-blur-md">
            Plan · Compare · Achieve
          </p>
          <h1 className="font-display animate-rise mt-6 text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl md:text-7xl">
            Plan your <span className="text-cyan-300">future.</span>
            <br />
            Find your way forward.
          </h1>
          <p className="animate-rise mt-6 max-w-lg text-lg leading-relaxed text-white/90 md:text-xl">
            Explore your options, compare institutions and plan your post-school journey with clear, carefully sourced guidance.
          </p>

          <div className="animate-rise mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="cursor-pointer rounded-full bg-gradient-to-r from-cyan-300 to-teal-300 px-8 py-4 text-base font-semibold text-slate-950 shadow-xl shadow-cyan-950/30 transition-all hover:-translate-y-0.5 hover:shadow-cyan-300/20 active:translate-y-0"
            >
              {hasResults ? 'Review my results' : 'Start planning'} <span aria-hidden>→</span>
            </button>
            <button
              onClick={onChat}
              className="cursor-pointer rounded-full border border-white/50 bg-white/10 px-8 py-4 text-base font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/20"
            >
              ✧ Ask the guide
            </button>
          </div>
        </div>

        <div className="animate-rise mt-auto grid max-w-3xl grid-cols-1 gap-3 pt-14 sm:grid-cols-3 sm:gap-4 md:pt-20">
          {[
            ['26', 'public universities'],
            ['519', 'university programme records'],
            ['50', 'public TVET colleges'],
          ].map(([num, label]) => (
            <div key={label} className="rounded-2xl border border-white/25 bg-[#101b48]/45 p-4 shadow-xl shadow-slate-950/15 backdrop-blur-lg">
              <div className="font-display text-4xl font-semibold text-amber-300 md:text-5xl">{num}</div>
              <div className="mt-1 text-sm text-white/90">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
