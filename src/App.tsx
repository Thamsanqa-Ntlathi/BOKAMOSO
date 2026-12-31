import { lazy, Suspense, useState } from 'react'
import BokamosoAccordion from '@/components/BokamosoAccordion'
import SpiralGallery from '@/components/SpiralGallery'
import Wizard from '@/components/Wizard'
import { BokamosoStory, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { usePlanner } from '@/hooks/usePlanner'
import { UNIVERSITY_MAP } from '@/data/universities'
import AccountControls from '@/components/AccountControls'
import AccountSyncNotice from '@/components/AccountSyncNotice'
import ApprovedLanding from '@/components/ApprovedLanding'

const Results = lazy(() => import('@/components/Results'))
const ChatDrawer = lazy(() => import('@/components/ChatDrawer'))
const NscEstimator = lazy(() => import('@/components/NscEstimator'))
const CareerExplorer = lazy(() => import('@/components/CareerExplorer'))
const TvetSection = lazy(() => import('@/components/TvetSection'))
const PlanningWorkspace = lazy(() => import('@/components/PlanningWorkspace'))

const DEFAULT_SELECTED = ['uct', 'wits', 'up', 'uj', 'ukzn', 'nwu', 'uwc', 'maties', 'ufs', 'ru', 'wsu', 'univen']
type Page = 'home' | 'story' | 'apply' | 'explore' | 'plan'
const NAV_ITEMS: { id: Page; label: string; number: string; description: string }[] = [
  { id: 'home', label: 'Home', number: '01', description: 'Your starting point' },
  { id: 'story', label: 'Our story', number: '02', description: 'Discover the Bokamoso journey' },
  { id: 'apply', label: 'APS & universities', number: '03', description: 'Enter marks and compare courses' },
  { id: 'explore', label: 'Explore options', number: '04', description: 'Careers and TVET colleges' },
  { id: 'plan', label: 'My plan', number: '05', description: 'Prepare your next steps' },
]
const SectionFallback = () => <p className="mx-auto max-w-6xl px-5 py-8 text-sm" style={{ color: 'var(--ok-ink-soft)' }} aria-live="polite">Loading your workspace…</p>

export default function App({ storageScope = 'guest' }: { storageScope?: string }) {
  const { profile, update, reset, replace } = useProfile(storageScope)
  const planner = usePlanner(storageScope)
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED)
  const [wizardInstance, setWizardInstance] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSession, setChatSession] = useState(0)
  const [showResults, setShowResults] = useState(false)
  const [page, setPage] = useState<Page>(() => {
    const initial = window.location.hash.replace('#', '')
    return NAV_ITEMS.some((item) => item.id === initial) ? initial as Page : 'home'
  })

  const openChat = () => {
    if (!chatOpen) setChatSession((current) => current + 1)
    setChatOpen(true)
  }
  const openCareerSearch = () => {
    navigate('explore')
    window.setTimeout(() => {
      const search = document.querySelector<HTMLInputElement>('input[aria-label="Search careers"]')
      search?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      search?.focus()
    }, 350)
  }
  const openTvet = () => {
    navigate('explore')
    window.setTimeout(() => document.getElementById('tvet')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
  }
  const navigate = (next: Page) => {
    setPage(next)
    window.history.replaceState(null, '', `#${next}`)
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const finishWizard = () => {
    setShowResults(true)
    navigate('apply')
    window.setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }
  const selectedUnis = selected.map((id) => UNIVERSITY_MAP[id]).filter(Boolean)

  return (
    <div className="min-h-screen overflow-x-clip">
      {page !== 'home' && (
        <nav aria-label="Main navigation" className="sticky top-0 z-40 border-b bg-[var(--ok-cream)]/95 backdrop-blur-xl" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <button type="button" onClick={() => navigate('home')} className="font-display text-xl font-bold tracking-tight" aria-label="Bokamoso home">
              Boka<span style={{ color: 'var(--ok-green)' }}>moso</span>
            </button>
            <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] lg:hidden" style={{ background: 'var(--ok-secondary, #F2E8F0)', color: 'var(--ok-ink-soft)' }}>
              {NAV_ITEMS.find((item) => item.id === page)?.label}
            </span>
          </div>
          <div className="flex max-w-full items-center gap-1 overflow-x-auto pb-0.5 lg:justify-end lg:gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-current={page === item.id ? 'page' : undefined}
                onClick={() => navigate(item.id)}
                className="min-h-11 shrink-0 cursor-pointer rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all"
                style={{
                  color: page === item.id ? 'var(--ok-paper)' : 'var(--ok-ink-soft)',
                  background: page === item.id ? 'var(--ok-ink)' : 'transparent',
                }}
              >
                {item.label}
              </button>
            ))}
            <button type="button" onClick={openChat} className="min-h-11 shrink-0 cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors hover:bg-white/70" style={{ borderColor: 'var(--ok-teal)', color: 'var(--ok-ink)' }}>Guide</button>
            <AccountControls />
            <button type="button" onClick={() => { reset(); setSelected(DEFAULT_SELECTED); setShowResults(false); setChatOpen(false); planner.clearPlanner(); setWizardInstance((current) => current + 1); navigate('apply') }} className="min-h-11 shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-white" style={{ background: 'var(--ok-ink)' }}>Start over</button>
          </div>
        </div>
        </nav>
      )}
      <AccountSyncNotice profile={profile} planner={planner.state} replaceProfile={replace} replacePlanner={planner.replaceState} />

      {page === 'home' && (
        <main>
          <ApprovedLanding
            onHome={() => navigate('home')}
            onStory={() => navigate('story')}
            onApsAndUniversities={() => navigate('apply')}
            onTvet={openTvet}
            onExplore={() => navigate('explore')}
            onSearch={openCareerSearch}
            onGuide={openChat}
            onGetStarted={() => navigate('apply')}
            onStartPlanning={() => navigate('apply')}
            onWatchVideo={() => navigate('story')}
            onChooseOptions={() => navigate('apply')}
            onCompareChoices={() => navigate('plan')}
            onPrepareToApply={() => navigate('plan')}
            onOpenPlanner={() => navigate('plan')}
          />
          <BokamosoStory />
        </main>
      )}

      {page === 'story' && (
        <main>
          <PageIntro eyebrow="02 / Our story" title="Every future starts somewhere." description="See how Bokamoso connects learners to study choices, careers and practical next steps." />
          <BokamosoAccordion />
          <SpiralGallery />
        </main>
      )}

      {page === 'apply' && (
        <main>
          <PageIntro eyebrow="03 / Admissions workspace" title="Your marks. Your options." description="A short guided setup, then a clear comparison of courses and admission requirements. You can return and edit your information at any time." />
          <Wizard key={wizardInstance} profile={profile} update={update} selected={selected} setSelected={setSelected} onComplete={finishWizard} />
          {showResults && (
            <div id="results" className="scroll-mt-28">
              <Suspense fallback={<SectionFallback />}>
                <Results profile={profile} selected={selected} onChat={openChat} onEdit={() => window.scrollTo({ top: 0, behavior: 'smooth' })} onUpdateProfile={update} savedProgrammeIds={planner.state.programmeIds} onToggleProgramme={planner.toggleProgramme} onOpenPlanner={() => navigate('plan')} />
              </Suspense>
            </div>
          )}
        </main>
      )}

      {page === 'explore' && (
        <main>
          <PageIntro eyebrow="04 / Discover" title="There is more than one way forward." description="Explore careers that match your interests, discover public TVET colleges and compare different study routes." />
          <Suspense fallback={<SectionFallback />}>
            <CareerExplorer
              profile={profile}
              onUpdateInterests={(interests) => update({ interests })}
              savedProgrammeIds={planner.state.programmeIds}
              onToggleSaveProgramme={planner.toggleProgramme}
              savedCareerIds={planner.state.careerIds}
              onToggleCareer={planner.toggleCareer}
              onOpenPlanner={() => navigate('plan')}
            />
            <TvetSection
              savedOfferingIds={planner.state.tvetOfferingIds}
              savedColleges={planner.state.tvetColleges}
              onToggleSaveOffering={planner.toggleTvetOffering}
              onToggleSaveCollege={planner.toggleTvetCollege}
            />
          </Suspense>
        </main>
      )}

      {page === 'plan' && (
        <main>
          <PageIntro eyebrow="05 / Prepare" title="Build a plan you can act on." description="Keep track of your NSC progress, saved courses, colleges, career ideas and application milestones in one place." />
          <Suspense fallback={<SectionFallback />}>
            <NscEstimator profile={profile} />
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
        </main>
      )}

      <Footer onChat={openChat} onNavigate={(target) => navigate(target)} />
      <PageScrollControls />
      {chatOpen && (
        <Suspense fallback={null}>
          <ChatDrawer key={`${wizardInstance}-${chatSession}`} open={chatOpen} onClose={() => setChatOpen(false)} profile={profile} selected={selected} unis={selectedUnis} />
        </Suspense>
      )}
    </div>
  )
}

function PageScrollControls() {
  const scrollTo = (edge: 'top' | 'bottom') => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    window.scrollTo({ top: edge === 'top' ? 0 : maxScroll, behavior })
  }

  return (
    <div className="page-scroll-controls no-print" role="group" aria-label="Page shortcuts">
      <button type="button" aria-label="Scroll to top" title="Scroll to top" onClick={() => scrollTo('top')}>
        <span aria-hidden="true">↑</span><small>Top</small>
      </button>
      <button type="button" aria-label="Scroll to bottom" title="Scroll to bottom" onClick={() => scrollTo('bottom')}>
        <span aria-hidden="true">↓</span><small>Bottom</small>
      </button>
    </div>
  )
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="border-b px-5 py-12 md:px-8 md:py-16" style={{ borderColor: 'var(--ok-border)', background: 'linear-gradient(125deg, rgba(50,22,63,.08), rgba(229,179,76,.10), rgba(40,124,112,.08))' }}>
      <div className="mx-auto max-w-6xl">
        <p className="label-caps">{eyebrow}</p>
        <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>{description}</p>
      </div>
    </section>
  )
}
