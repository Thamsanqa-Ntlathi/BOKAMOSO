import { lazy, Suspense, useState } from 'react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import Wizard from '@/components/Wizard'
const Results = lazy(() => import('@/components/Results'))
const ChatDrawer = lazy(() => import('@/components/ChatDrawer'))
import { HowItWorks, TvetSection, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { UNIVERSITY_MAP } from '@/data/universities'

const DEFAULT_SELECTED = ['uct', 'wits', 'up', 'uj', 'ukzn', 'nwu', 'uwc', 'maties', 'ufs', 'ru', 'wsu', 'univen']

export default function App() {
  const { profile, update, reset } = useProfile()
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED)
  const [wizardInstance, setWizardInstance] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSession, setChatSession] = useState(0)
  const [showResults, setShowResults] = useState(false)

  const openChat = () => {
    if (!chatOpen) setChatSession((current) => current + 1)
    setChatOpen(true)
  }

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  const finishWizard = () => {
    setShowResults(true)
    // wait a tick so the section renders before scrolling
    window.setTimeout(() => scrollTo('results'), 60)
  }

  const selectedUnis = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <span className="font-display text-xl font-bold tracking-tight">
          Boka<span className="gradient-wordmark">moso</span>
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={openChat}
            className="cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/60"
            style={{ borderColor: 'rgba(0,0,0,0.15)', color: 'var(--ok-ink)' }}
          >
            Guide
          </button>
          <button
            onClick={() => {
              reset()
              setSelected(DEFAULT_SELECTED)
              setShowResults(false)
              setChatOpen(false)
              setWizardInstance((current) => current + 1)
              window.setTimeout(() => scrollTo('wizard'), 60)
            }}
            className="cursor-pointer rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{ background: 'var(--ok-ink)' }}
          >
            Start over
          </button>
        </div>
      </nav>

      <Hero
        onStart={() => scrollTo('wizard')}
        onChat={openChat}
        hasResults={showResults}
      />
      <Marquee />
      <HowItWorks />
      <Wizard
        key={wizardInstance}
        profile={profile}
        update={update}
        selected={selected}
        setSelected={setSelected}
        onComplete={finishWizard}
      />
      {showResults && (
        <div id="results">
          <Suspense fallback={<p className="mx-auto max-w-6xl px-5 py-8 text-sm" style={{ color: 'var(--ok-ink-soft)' }} aria-live="polite">Preparing your university results…</p>}>
            <Results profile={profile} selected={selected} onChat={openChat} onEdit={() => scrollTo('wizard')} />
          </Suspense>
        </div>
      )}
      <TvetSection />
      <Footer onChat={openChat} />

      {chatOpen && (
        <Suspense fallback={null}>
          <ChatDrawer
            key={`${wizardInstance}-${chatSession}`}
            open={chatOpen}
            onClose={() => setChatOpen(false)}
            profile={profile}
            selected={selected}
            unis={selectedUnis}
          />
        </Suspense>
      )}
    </div>
  )
}
