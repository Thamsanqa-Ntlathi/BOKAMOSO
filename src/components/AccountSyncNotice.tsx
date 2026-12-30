import type { ReactNode } from 'react'
import type { LearnerProfile } from '@/types'
import type { PlannerState } from '@/hooks/usePlanner'
import { usePlatform } from '@/platform/PlatformContext'
import { useStudentCloudSync } from '@/hooks/useStudentCloudSync'

function Notice({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto mb-5 max-w-6xl px-5" aria-live="polite">
      <div className="rounded-2xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--ok-line)', background: 'var(--ok-cream)', color: 'var(--ok-ink)' }}>
        {children}
      </div>
    </section>
  )
}

export default function AccountSyncNotice({
  profile,
  planner,
  replaceProfile,
  replacePlanner,
}: {
  profile: LearnerProfile
  planner: PlannerState
  replaceProfile: (value: LearnerProfile) => void
  replacePlanner: (value: PlannerState) => void
}) {
  const platform = usePlatform()
  const sync = useStudentCloudSync({
    supabase: platform.supabase,
    userId: platform.userId,
    profile,
    planner,
    replaceProfile,
    replacePlanner,
  })

  if (!platform.clerkConfigured || !platform.signedIn) return null

  if (!platform.supabase) {
    return <Notice>Your account is signed in, but cloud storage is not configured yet. Your learner profile and plan are still saved on this device.</Notice>
  }

  if (sync.status === 'loading') return <Notice>Loading your saved BOKAMOSO planâ€¦</Notice>

  if (sync.status === 'needs-choice' && sync.choiceMode === 'guest¶»§q«^