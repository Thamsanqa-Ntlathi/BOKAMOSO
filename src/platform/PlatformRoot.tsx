import { useMemo } from 'react'
import { ClerkProvider, useAuth } from '@clerk/react'
import { createClient } from '@supabase/supabase-js'
import App from '@/App'
import { defaultPlatformState, PlatformContext } from './PlatformContext'

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

function ClerkAppBridge() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth()
  const supabase = useMemo(() => {
    if (!supabaseUrl || !supabasePublishableKey) return null
    return createClient(supabaseUrl, supabasePublishableKey, {
      accessToken: async () => getToken(),
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  }, [getToken])

  if (!isLoaded) {
    return <main className="grid min-h-screen place-items-center px-6" style={{ background: 'var(--ok-cream)', color: 'var(--ok-ink)' }}>
      <p role="status" className="text-sm font-medium">Preparing your BOKAMOSO account…</p>
    </main>
  }

  const platform = {
    clerkConfigured: true,
    authLoaded: isLoaded,
    userId: isSignedIn ? userId ?? null : null,
    signedIn: Boolean(isSignedIn && userId),
    supabase,
  }

  return (
    <PlatformContext.Provider value={platform}>
      <App key={platform.userId ?? 'guest'} storageScope={platform.userId ? `account-${platform.userId}` : 'guest'} />
    </PlatformContext.Provider>
  )
}

export default function PlatformRoot() {
  if (!clerkPublishableKey) {
    return (
      <PlatformContext.Provider value={defaultPlatformState}>
        <App storageScope="guest" />
      </PlatformContext.Provider>
    )
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <ClerkAppBridge />
    </ClerkProvider>
  )
}
