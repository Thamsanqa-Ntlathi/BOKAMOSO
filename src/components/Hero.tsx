interface Props {
  onStart: () => void
  onChat: () => void
  hasResults: boolean
}

export default function Hero({ onStart, onChat, hasResults }: Props) {
  return (
    <header className="relative overflow-hidden">
      {/* Soft blurred gradient blobs — signature visual */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 -left-24 h-96 w-96 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--ok-green), transparent 70%)' }}
        />
        <div
          className="absolute top-40 -right-16 h-80 w-80 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--ok-indigo), transparent 70%)' }}
        />
        <div
          className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--ok-amber), transparent 70%)' }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pt-14 pb-20 md:px-8 md:pt-20 md:pb-28">
        <p className="label-caps animate-rise">For South African learners · plan your next step</p>
        <h1
          className="font-display animate-rise mt-4 leading-[0.95] font-semibold tracking-tight"
          style={{ fontSize: 'clamp(3.2rem, 11vw, 9rem)' }}
        >
          Boka<span className="gradient-wordmark">moso</span>
        </h1>
        <p className="animate-rise mt-6 max-w-xl text-lg md:text-xl" style={{ color: 'var(--ok-ink-soft)' }}>
          <em className="font-display">Your future, mapped.</em> Enter your marks once — compare verified university
          APS methods (with unverified methods clearly flagged, never guessed), programme minimums and career routes.
        </p>

        <div className="animate-rise mt-9 flex flex-wrap items-center gap-4">
          <button
            onClick={onStart}
            className="cursor-pointer rounded-full px-8 py-4 text-base font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0"
            style={{ background: 'linear-gradient(120deg, var(--ok-teal), var(--ok-teal-deep))' }}
          >
            {hasResults ? 'Review my results' : 'Explore my options'}
          </button>
          <button
            onClick={onChat}
            className="cursor-pointer rounded-full border-2 px-8 py-4 text-base font-semibold transition-colors"
            style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}
          >
            Ask the guide
          </button>
        </div>

        <dl className="animate-rise mt-14 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {[
            ['26', 'public universities listed: 19 configured methods, 7 clearly marked pending'],
            ['519', 'source-linked university programme records for comparison'],
            ['50', 'public TVET colleges in the directory, with thousands of listed routes'],
          ].map(([num, label]) => (
            <div key={label} className="rounded-2xl border border-black/[0.06] bg-white/50 p-4">
              <dt className="font-display text-4xl font-semibold md:text-5xl" style={{ color: 'var(--ok-teal-deep)' }}>
                {num}
              </dt>
              <dd className="mt-1 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                {label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  )
}
