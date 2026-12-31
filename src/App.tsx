import { lazy, Suspense, useState } from 'react'
import ApprovedLanding from '@/components/ApprovedLanding'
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
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  const openCareerSearch = () => {
    scrollTo('careers')
    window.setTimeout(() => document.querySelector<HTMLInputElement>('input[aria-label="Search careers"]')?.focus(), 500)
  }
  const finishWizard = () => {
    setShowResults(true)
    window.setTimeout(() => scrollTo('results'), 60)
  }
  const selectedUnis = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)

  return (
    <div className="min-h-screen overflow-x-clip">
      <ApprovedLanding
        onHome={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
        onStory={() => scrollTo('story')}
        onApsAndUniversities={() => scrollTo('wizard')}
        onTvet={() => scrollTo('tvet')}
        onExplore={openCareerSearch}
        onSearch={openCareerSearch}
        onGetStarted={() => scrollTo('wizard')}
        onStartPlanning={() => scrollTo('wizard')}
        onWatchVideo={() => scrollTo('story')}
        onChooseOptions={() => scrollTo('wizard')}
        onCompareChoices={() => scrollTo('planner')}
        onPrepareToApply={() => scrollTo('planner')}
        onOpenPlanner={() => scrollTo('planner')}
      />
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
