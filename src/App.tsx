import { lazy, Suspense, useState } from 'react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import Wizard from '@/components/Wizard'
import { HowItWorks, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { usePlanner } from '@/hooks/usePlanner'
import { UNIVERSITY_MAP } from '@/data/universities'

const Results = lazy(() => import('@/components/Results'))
const ChatDrawer = lazy(() => import('@/components/ChatDrawer'))
const NscEstimator = lazy(() => import('@/components/NscEstimator'))
const CareerExplorer = lazy(() => import('@/components/CareerExplorer'))
const TvetSection = lazy(() => import('@/components/TvetSection'))
const PlanningWorkspace = lazy(() => import('@/components/PlanningWorkspace'))

const DEFAULT_SELECTED = ['uct', 'wits', 'up', 'uj', 'ukzn', 'nwu', 'uwc', 'maties', 'ufs', 'ru', 'wsu', 'univen']
const SectionFallback = () => <p className="mx-auto max-w-6xl px-5 py-8 text-sm" style={{ color: 'var(--ok-ink-soft)' }} aria-live="polite">Loading planning tools…</p>

export default function App() {
  const { profile, update, reset } = useProfile()
  const planner = usePlanner()
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED)
  const [wizardInstance, setWizardInstance] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSession, setChatSession] = useState(0)
  const [showResults, setShowResults] = useState(false)

  const openChat = () => {
    if (!chatOpen) setChatSession((current) => current + 1)
    setChatOpen(true)
  }
  const scrollBehavior = (): ScrollBehavior => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() })
  const finishWizard = () => {
    setShowResults(true)
    window.setTimeout(() => scrollTo('results'), 60)
  }
  const selectedUnis = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)

  return (
    <div className="min-h-screen overflow-x-clip">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 md:px-8">
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }} className="font-display text-xl font-bold tracking-tight">
          Boka<span className="gradient-wordmark">moso</span>
        </a>
        <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:gap-2">
          {[
            ...(showResults ? [['results', 'Results']] : []),
            ['careers', 'Careers'], ['tvet', 'TVET'], ['nsc-planner', 'NSC'], ['planner', 'Planner'],
          ].map(([id, label]) => <button type="button" key={id} onClick={() => scrollTo(id)} className="min-h-11 rounded-full px-3 py-2 text-xs font-semibold hover:bg-black/[0.04]" style={{ color: 'var(--ok-ink-soft)' }}>{label}</button>)}
          <button type="button" onClick={openChat} className="cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/60" style={{ borderColor: 'rgba(0,0,0,0.15)', color: 'var(--ok-ink)' }}>Guide</button>
          <button type="button" onClick={() => { reset(); setSelected(DEFAULT_SELECTED); setShowResults(false); setChatOpen(false); planner.clearPlanner(); setWizardInstance((current) => current + 1); window.setTimeout(() => scrollTo('wizard'), 60) }} className="cursor-pointer rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: 'var(--ok-ink)' }}>Start over</button>
        </div>
      </nav>

      <Hero onStart={() => scrollTo('wizard')} onChat={openChat} hasResults={showResults} />
      <Marquee />
      <HowItWorks />
      <Wizard key={wizardInstance} profile={profile} update={update} selected={selected} setSelected={setSelected} onComplete={finishWizard} />

      {showResults && (
        <div id="results">
          <Suspense fallback={<SectionFallback />}>
            <Results profile={profile} selected={selected} onChat={openChat} onEdit={() => scrollTo('wizard')} savedProgrammeIds={planner.state.programmeIds} onToggleProgramme={planner.toggleProgramme} onOpenPlanner={() => scrollTo('planner')} />
          </Suspense>
        </div>
      )}
      <Suspense fallback={<SectionFallback />}>
        <NscEstimator profile={profile} />
        <CareerExplorer profile={profile} onUpdateInterests={(interests) => update({ interests })} savedProgrammeIds={planner.state.programmeIds} onToggleSaveProgramme={planner.toggleProgramme} onOpenPlanner={() => scrollTo('planner')} />
        <TvetSection
          savedOfferingIds={planner.state.tvetOfferingIds}
          savedColleges={planner.state.tvetColleges}
          onToggleSaveOffering={planner.toggleTvetOffering}
          onToggleSaveCollege={planner.toggleTvetCollege}
        />
        <PlanningWorkspace
          profile={profile}
          planner={planner.state}
          onToggleProgramme={planner.toggleProgramme}
          onToggleCompare={planner.toggleCompare}
          onToggleUniversity={planner.toggleUniversity}
          onToggleTvetCollege={planner.toggleTvetCollege}
          onClear={planner.clearPlanner}
        />
      </Suspense>
      <Footer onChat={openChat} />

      {chatOpen && (
        <Suspense fallback={null}>
          <ChatDrawer key={`${wizardInstance}-${chatSession}`} open={chatOpen} onClose={() => setChatOpen(false)} profile={profile} selected={selected} unis={selectedUnis} />
        </Suspense>
      )}
    </div>
  )
}
