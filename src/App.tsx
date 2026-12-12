import { useState } from 'react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import Wizard from '@/components/Wizard'
import Results from '@/components/Results'
import ApplicationShortlist from '@/components/ApplicationShortlist'
import ProjectProgress from '@/components/ProjectProgress'
import ChatDrawer from '@/components/ChatDrawer'
import { HowItWorks, TvetSection, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { useApplicationShortlist } from '@/hooks/useApplicationShortlist'
import { useApplicationDrafts } from '@/hooks/useApplicationDrafts'
import { UNIVERSITY_MAP } from '@/data/universities'

export default function App() {
  const { profile, update, reset } = useProfile()
  const { programmeIds, toggleProgramme, removeProgramme } = useApplicationShortlist()
  const { drafts, createDraft, updateDraft, removeDraft } = useApplicationDrafts()
  const [selected, setSelected] = useState<string[]>(['uct', 'wits', 'up', 'uj'])
  const [chatOpen, setChatOpen] = useState(false)
  const [showResults, setShowResults] = useState(false)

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
          <a
            href="#project-progress"
            className="rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/60"
            style={{ borderColor: 'rgba(0,0,0,0.15)', color: 'var(--ok-ink)' }}
          >
            Project progress
          </a>
          <button
            onClick={() => setChatOpen(true)}
            className="cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/60"
            style={{ borderColor: 'rgba(0,0,0,0.15)', color: 'var(--ok-ink)' }}
          >
            Guide
          </button>
          <button
            onClick={() => {
              reset()
              setShowResults(false)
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
        onChat={() => setChatOpen(true)}
        hasResults={showResults}
      />
      <Marquee />
      <HowItWorks />
      <Wizard
        profile={profile}
        update={update}
        selected={selected}
        setSelected={setSelected}
        onComplete={finishWizard}
      />
      {showResults && (
        <Results
          profile={profile}
          selected={selected}
          onChat={() => setChatOpen(true)}
          onEdit={() => scrollTo('wizard')}
          shortlistedProgrammeIds={programmeIds}
          onToggleShortlist={toggleProgramme}
        />
      )}
      {(showResults || programmeIds.length > 0 || drafts.length > 0) && (
        <ApplicationShortlist
          programmeIds={programmeIds}
          drafts={drafts}
          onRemove={removeProgramme}
          onCreateDraft={createDraft}
          onUpdateDraft={updateDraft}
          onRemoveDraft={removeDraft}
        />
      )}
      <TvetSection />
      <ProjectProgress />
      <Footer onChat={() => setChatOpen(true)} />

      {chatOpen && (
        <ChatDrawer
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          profile={profile}
          selected={selected}
          unis={selectedUnis}
        />
      )}
    </div>
  )
}
