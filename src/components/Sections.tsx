import { useEffect, useRef, useState, type CSSProperties } from 'react'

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
    body: 'Compare South Africa’s 26 public universities, all with institution-wide APS/AP scoring methods configured. Qualifications with non-APS selection or programme-specific review notes are clearly labelled instead of guessed.',
    tint: 'var(--ok-amber)',
  },
  {
    n: '03',
    title: 'See courses & careers',
    body: 'Every course you meet, every course within reach, what’s missing for the rest — and the careers each qualification leads to. Then let the guide help you plan.',
    tint: 'var(--ok-indigo)',
  },
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <p className="label-caps">How it works</p>
      <h2 className="font-display mt-2 max-w-xl text-3xl font-semibold tracking-tight md:text-5xl">
        Three steps between you and a plan
      </h2>
      <div className="mt-10 grid gap-8 rounded-3xl p-8 md:grid-cols-3 md:gap-6 md:p-12" style={{ background: 'var(--ok-ink)' }}>
        {HOW_STEPS.map((s) => (
          <div key={s.n}>
            <span className="font-display text-5xl font-semibold" style={{ color: s.tint }}>
              {s.n}
            </span>
            <h3 className="mt-4 text-xl font-semibold text-white">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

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


const SIGNATURE_TEXT = 'THAMSANQA THAMI NTLATHI'

export function Footer({ onChat, onNavigate }: { onChat: () => void; onNavigate?: (page: 'home' | 'story' | 'apply' | 'explore' | 'plan') => void }) {
  const [signaturePhase, setSignaturePhase] = useState<'idle' | 'scattering' | 'reassembling'>('idle')
  const signatureBusy = useRef(false)
  const signatureTimers = useRef<number[]>([])

  useEffect(() => () => {
    signatureTimers.current.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const activateSignature = () => {
    if (signatureBusy.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    signatureBusy.current = true
    setSignaturePhase('scattering')
    const scatterTimer = window.setTimeout(() => setSignaturePhase('reassembling'), 850)
    const resetTimer = window.setTimeout(() => {
      setSignaturePhase('idle')
      signatureBusy.current = false
      signatureTimers.current = []
    }, 1800)
    signatureTimers.current.push(scatterTimer, resetTimer)
  }

  const signatureWords = SIGNATURE_TEXT.split(' ')
  const signatureLetterCount = signatureWords.reduce((total, word) => total + word.length, 0)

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
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-white/85">
              {[
                ['story', 'The Story'], ['story', 'Spiral Gallery'], ['apply', 'APS & Universities'],
                ['explore', 'Careers & TVET'], ['plan', 'NSC & My Plan'],
              ].map(([target, label]) => <button key={label} type="button" onClick={() => onNavigate?.(target as 'home' | 'story' | 'apply' | 'explore' | 'plan')} className="underline underline-offset-4 hover:text-white">{label}</button>)}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-white/85" aria-label="Policies">
              <a href="./privacy.html" className="underline underline-offset-4 hover:text-white">Privacy</a>
              <a href="./terms.html" className="underline underline-offset-4 hover:text-white">Terms of use</a>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/60">
              One unified BOKAMOSO mobile app for Android &amp; iOS (Home, Explore, My Plan, Guide, Profile) lives in this repository under <code>mobile/app</code>.
            </p>
          </div>
        </div>
        <p
          aria-hidden
          className="font-display mt-16 text-center leading-[0.85] font-bold tracking-tight select-none"
          style={{
            fontSize: 'clamp(2.7rem, 10vw, 8.5rem)',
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
        <button
          type="button"
          className={`thamsanqa-signature mt-5 mx-auto block text-center font-display font-bold tracking-[0.04em] ${signaturePhase === 'scattering' ? 'is-scattering' : signaturePhase === 'reassembling' ? 'is-reassembling' : ''}`}
          aria-label="Made by Thamsanqa Thami Ntlathi, established 2026. Activate the playful letter scatter and reassemble animation."
          aria-pressed={signaturePhase !== 'idle'}
          onClick={activateSignature}
          disabled={signaturePhase !== 'idle'}
        >
          <span className={`thamsanqa-signature-name ${signaturePhase === 'scattering' ? 'is-scattering' : signaturePhase === 'reassembling' ? 'is-reassembling' : ''}`} aria-hidden="true">
            {(() => {
              let letterIndex = 0
              return signatureWords.map((word, wordIndex) => (
                <span key={`word-${wordIndex}`} className="signature-word">
                  {Array.from(word).map((character) => {
                    const index = letterIndex++
                    const angle = (index / signatureLetterCount) * Math.PI * 2
                    const distance = 24 + (index % 4) * 9
                    const style = {
                      '--letter-index': index,
                      '--reverse-index': signatureLetterCount - index,
                      '--scatter-x': `${Math.round(Math.cos(angle) * distance)}px`,
                      '--scatter-y': `${Math.round(Math.sin(angle) * distance - (index % 3) * 8)}px`,
                      '--scatter-rotate': `${Math.round(Math.sin(angle * 1.7) * 165)}deg`,
                    } as CSSProperties
                    return <span key={`letter-${index}`} className="signature-letter" style={style}>{character}</span>
                  })}
                </span>
              ))
            })()}
          </span>
          <span className="thamsanqa-signature-est">EST. 2026</span>
        </button>
      </div>
    </footer>
  )
}
