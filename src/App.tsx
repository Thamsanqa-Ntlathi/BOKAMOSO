import { lazy, Suspense, useState } from 'react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import BokamosoAccordion from '@/components/BokamosoAccordion'
import SpiralGallery from '@/components/SpiralGallery'
import Wizard from '@/components/Wizard'
import { HowItWorks, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { usePlanner } from '@/hooks/usePlanner'
import { UNIVERSITY_MAP } from '@/data/universities'
import AccountControls from '@/components/AccountControls'
import AccountSyncNotice from '@/components/AccountSyncNotice'

const Results = lazy(() => import('@/components/Results'))
const ChatDrawer = lazy(() => import('@/components/ChatDrawer'))
const NscEstimator = lazy(() => import('@/components/NscEstimator'))
const CareerExplorer = lazy(() => import('@/components/CareerExplorer'))
const TvetSection = lazy(() => import('@/components/TvetSection'))
const PlanningWorkspace = lazy(() => import('@/components/PlanningWorkspace'))

const DEFAULT_SELECTED = ['uct', 'wits', 'up', 'uj', 'ukzn', 'nwu', 'uwc', 'maties', 'ufs', 'ru', 'wsu', 'univen']
const SectionFallback = () => <p className="mx-auto max-w-6xl px-5 py-8 text-sm" style={{ color: 'var(--ok-ink-soft)' }} aria-live="polite">Loading planning tools…</p>

export default function App({ storageScope = 'guest' }: { storageScope?: string }) {
  const { profile, update, reset, replace } = useProfile(storageScope)
  const planner = usePlanner(storageScope)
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
      <nav aria-label="Main navigation" className="sticky top-0 z-40 border-b bg-[var(--ok-cream)]/92 backdrop-blur-md" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: scrollBehavior() }) }} className="font-display text-xl font-bold tracking-tight">
              Boka<span style={{ color: 'var(--ok-green)' }}>moso</span>
            </a>
          </div>
          <div className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 lg:flex-wrap lg:justify-end lg:gap-1.5 lg:overflow-visible">
            {[
              ['story', 'Story'], ['spiral', 'Spiral'], ['wizard', 'Universities'],
              ...(showResults ? [['results', 'Results']] : []),
              ['careers', 'Careers'], ['tvet', 'TVET'], ['nsc-planner', 'NSC'], ['planner', 'Planner'],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                onClick={() => scrollTo(id)}
                className="min-h-11 shrink-0 cursor-pointer rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap hover:bg-black/[0.05]"
                style={{ color: 'var(--ok-ink-soft)' }}
              >
                {label}
              </button>
            ))}
            <button type="button" onClick={openChat} className="min-h-11 shrink-0 cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors hover:bg-white/70" style={{ borderColor: 'var(--ok-teal)' }}>Guide</button>
            <AccountControls />
            <button type="button" onClick={() => { reset(); setSelected(DEFAULT_SELECTED); setShowResults(false); setChatOpen(false); planner.clearPlanner(); setWizardInstance((current) => current + 1); window.setTimeout(() => scrollTo('wizard'), 60) }} className="min-h-11 shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-white" style={{ background: 'var(--ok-ink)' }}>Start over</button>
          </div>
        </div>
      </nav>
      <AccountSyncNotice
        profile={profile}
        planner={planner.state}
        replaceProfile={replace}
        replacePlanner={planner.replaceState}
      />

      <Hero onStart={() => scrollTo(showResults ? 'results' : 'wizard')} onChat={openChat} onExploreSpiral={() => scrollTo('spiral')} hasResults={showResults} />
      <Marquee />
      <BokamosoAccordion />
      <SpiralGallery />
      <HowItWorks />
      <Wizard key={wizardInstance} profile={profile} update={update} selected={selected} setSelected={setSelected} onComplete={finishWizard} />

      {showResults && (
        <div id="results" className="scroll-mt-28">
          <Suspense fallback={<SectionFallback />}>
            <Results profile={profile} selected={selected} onChat={openChat} onEdit={() => scrollTo('wizard')} savedProgrammeIds={planner.state.programmeIds} onToggleProgramme={planner.toggleProgramme} onOpenPlanner={() => scrollTo('planner')} />
          </Suspense>
        </div>
      )}
      <Suspense fallback={<SectionFallback />}>
        <NscEstimator profile={profile} />
        <CareerExplorer
          profile={profile}
          onUpdateInterests={(interests) => update({ interests })}
          savedProgrammeIds={planner.state.programmeIds}
          onToggleSaveProgramme={planner.toggleProgramme}
          savedCareerIds={planner.state.careerIds}
          onToggleCareer={planner.toggleCareer}
          onOpenPlanner={() => scrollTo('planner')}
        />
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
          onToggleCareer={planner.toggleCareer}
          onSetApplicationStage={planner.setApplicationStage}
          onAddMilestone={planner.addMilestone}
          onRemoveMilestone={planner.removeMilestone}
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
