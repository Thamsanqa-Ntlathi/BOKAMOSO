interface Props {
  onStart: () => void
  onChat: () => void
  hasResults: boolean
}

export default function Hero({ onStart, onChat, hasResults }: Props) {
  return (
    <header
      className="relative isolate overflow-hidden text-white"
      style={{
        backgroundColor: '#17275f',
        backgroundImage:
          'linear-gradient(90deg, rgba(18, 31, 79, .97) 0%, rgba(24, 39, 91, .82) 40%, rgba(24, 39, 91, .16) 100%), url("/images/bokamoso-mountain-hero.jpg")',
        backgroundPosition: 'center, right center',
        backgroundSize: 'cover',
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#10204b]/10 via-transparent to-[#24184d]/75" />
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-16 md:px-8 md:pb-20 md:pt-24">
        <div className="max-w-2xl">
          <p className="label-caps animate-rise text-cyan-100">For South African learners · plan your next step</p>
          <h1 className="font-display animate-rise mt-5 max-w-2xl text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl md:text-7xl">
            Plan your <span className="text-cyan-300">future.</span>
            <br />
            Find your way forward.
          </h1>
          <p className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
            Explore your options, compare institutions and plan your post-school journey with clear, carefully sourced guidance.
          </p>

          <div className="animate-rise mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="cursor-pointer rounded-full bg-gradient-to-r from-cyan-300 to-teal-300 px-8 py-4 text-base font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {hasResults ? 'Review my results' : 'Start planning'} <span aria-hidden>→</span>
            </button>
            <button
              onClick={onChat}
              className="cursor-pointer rounded-full border border-white/45 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              ✧ Ask the guide
            </button>
          </div>
        </div>

        <div className="animate-rise mt-14 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {[
            ['26', 'public universities'],
            ['519', 'university programme records'],
            ['50', 'public TVET colleges'],
          ].map(([num, label]) => (
            <div key={label} className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-md">
              <div className="font-display text-4xl font-semibold text-amber-300 md:text-5xl">{num}</div>
              <div className="mt-1 text-sm text-white/75">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
