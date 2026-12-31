const HOW_STEPS = [
  {
    n: '01',
    title: 'Enter your marks once',
    body: 'Your subjects and percentages — from your final Grade 11 or matric report. Grade 11 results are what universities use for provisional offers.',
    tint: 'var(--ok-green)',
  },
  {
    n: '02',
    title: 'Choose your institutions',
    body: 'Compare South Africa’s 26 public universities. Where an official APS method has been verified, we calculate it; where it has not, we clearly direct you to the official prospectus instead of guessing.',
    tint: 'var(--ok-amber)',
  },
  {
    n: '03',
    title: 'See courses & careers',
    body: 'Every course you meet, every course within reach, what’s missing for the rest — and the careers each qualification leads to. Then let the guide help you plan.',
    tint: 'var(--ok-indigo)',
  },
]

export function BokamosoStory() {
  return (
    <section id="story" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-14 md:px-8 md:py-20">
      <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-end">
        <div>
          <p className="label-caps">Our story</p>
          <h2 className="font-display mt-2 max-w-lg text-3xl font-semibold tracking-tight md:text-5xl">
            A clearer path after school.
          </h2>
        </div>
        <p className="max-w-2xl text-base leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
          Choosing what comes after matric can feel overwhelming. BOKAMOSO brings reliable
          admission information, university and TVET pathways, career exploration and practical
          planning tools together, so learners can make informed decisions with confidence.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Evidence first', text: 'Admission methods and requirements should be traceable to official institutional information.' },
          { title: 'More than one route', text: 'Explore universities, TVET colleges and career pathways side by side.' },
          { title: 'Your plan, your pace', text: 'Save options, compare choices and organise the next steps that matter to you.' },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border bg-white/80 p-5" style={{ borderColor: 'var(--ok-border)' }}>
            <h3 className="font-display text-xl font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}


export function Footer({ onChat }: { onChat: () => void }) {
  return (
    <footer className="overflow-hidden" style={{ background: 'var(--ok-ink)' }}>
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-8 md:px-8">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-sm">
            <p className="label-caps" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Bokamoso · built for every learner
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Your marks are the start of the conversation, not the end of it. Every “not yet” on this page has a
              route around it — ask the guide to walk you through yours.
            </p>
            <button
              onClick={onChat}
              className="mt-5 cursor-pointer rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--ok-amber)', color: 'var(--ok-ink)' }}
            >
              Talk to the guide
            </button>
          </div>
          <div className="text-sm text-white/70">
            <p className="label-caps mb-3" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Sources
            </p>
            <p className="max-w-xs leading-relaxed">
              APS methods and entry requirements are indicative and must be checked against each institution’s latest official prospectus before applying.
            </p>
          </div>
        </div>
        <p
          aria-hidden
          className="font-display mt-16 text-center leading-[0.85] font-bold tracking-tight select-none"
          style={{
            fontSize: 'clamp(3.5rem, 14vw, 12rem)',
            background: 'linear-gradient(92deg, var(--ok-green), var(--ok-teal) 30%, var(--ok-indigo) 58%, var(--ok-violet) 78%, var(--ok-amber-deep))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          Bokamoso
        </p>
        <p className="mt-6 text-center text-xs text-white/50">
          Marks stay on this device unless you explicitly enable Guide mark sharing ·{' '}
          <a href="https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/issues/new" target="_blank" rel="noreferrer" className="underline underline-offset-4 text-white/80">
            Report incorrect information (do not post personal marks)
          </a>
        </p>
      </div>
    </footer>
  )
}
