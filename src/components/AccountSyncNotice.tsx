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

  if (sync.status === 'loading') return <Notice>Loading your saved BOKAMOSO plan…</Notice>

  if (sync.status === 'needs-choice' && sync.choiceMode === 'guest-import') {
    return (
      <Notice>
        <p className="font-semibold">Bring your existing learner plan into this account?</p>
        <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Your guest plan remains on this device. Nothing is uploaded until you choose.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={sync.importGuestData} className="min-h-10 rounded-full px-4 text-xs font-semibold text-white" style={{ background: 'var(--ok-ink)' }}>Import my guest plan</button>
          <button type="button" onClick={sync.startFresh} className="min-h-10 rounded-full border px-4 text-xs font-semibold" style={{ borderColor: 'var(--ok-line)' }}>Start with a fresh plan</button>
        </div>
      </Notice>
    )
  }

  if (sync.status === 'needs-choice' && sync.choiceMode === 'local-vs-cloud') {
    return (
      <Notice>
        <p className="font-semibold">Two saved copies were found.</p>
        <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Choose which copy should be kept. BOKAMOSO will not overwrite either copy without your choice.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={sync.useCloudBackup} className="min-h-10 rounded-full px-4 text-xs font-semibold text-white" style={{ background: 'var(--ok-ink)' }}>Use cloud backup</button>
          <button type="button" onClick={sync.keepDeviceCopy} className="min-h-10 rounded-full border px-4 text-xs font-semibold" style={{ borderColor: 'var(--ok-line)' }}>Keep this device's copy</button>
        </div>
      </Notice>
    )
  }

  if (sync.status === 'error') {
    return (
      <Notice>
        <p className="font-semibold">Cloud sync needs attention.</p>
        <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Your browser copy is still saved. {sync.errorMessage}</p>
        <button type="button" onClick={sync.retry} className="mt-2 min-h-9 rounded-full border px-3 text-xs font-semibold" style={{ borderColor: 'var(--ok-line)' }}>Try again</button>
      </Notice>
    )
  }

  if (sync.status === 'syncing') return <Notice>Saving your latest profile and planning changes to your account…</Notice>
  if (sync.status === 'synced') return <Notice>Your learner profile and plan are backed up to your BOKAMOSO account.</Notice>
  if (sync.status === 'ready') return <Notice>Account storage is ready. Your changes are saved on this device and backed up to your account.</Notice>
  if (sync.status === 'local-only') return <Notice>Cloud storage is not configured yet. Your learner profile and plan remain saved on this device.</Notice>
  return null
}
