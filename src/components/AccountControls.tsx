import { SignInButton, SignUpButton, UserButton } from '@clerk/react'
import { usePlatform } from '@/platform/PlatformContext'

const actionClass = 'min-h-10 rounded-full px-3 py-2 text-xs font-semibold transition-colors'

export default function AccountControls() {
  const platform = usePlatform()
  if (!platform.clerkConfigured) return null
  if (!platform.authLoaded) return <span className="text-xs">Checking account…</span>

  if (platform.signedIn) {
    return (
      <div className="flex shrink-0 items-center gap-2" aria-label="Account controls">
        <span className="hidden text-xs font-medium sm:inline" style={{ color: 'var(--ok-ink-soft)' }}>
          {platform.supabase ? 'Account' : 'Account · local save'}
        </span>
        <UserButton />
      </div>
    )
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5" aria-label="Account controls">
      <SignInButton mode="modal">
        <button type="button" className={actionClass} style={{ color: 'var(--ok-ink)', border: '1px solid var(--ok-line)' }}>Sign in</button>
      </SignInButton>
      <SignUpButton mode="modal">
        <button type="button" className={actionClass} style={{ color: 'white', background: 'var(--ok-ink)' }}>Create account</button>
      </SignUpButton>
    </div>
  )
}
