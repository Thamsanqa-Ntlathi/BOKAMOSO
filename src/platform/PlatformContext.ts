import { createContext, useContext } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

export interface PlatformState {
  clerkConfigured: boolean
  authLoaded: boolean
  userId: string | null
  signedIn: boolean
  supabase: SupabaseClient | null
}

export const defaultPlatformState: PlatformState = {
  clerkConfigured: false,
  authLoaded: true,
  userId: null,
  signedIn: false,
  supabase: null,
}

export const PlatformContext = createContext<PlatformState>(defaultPlatformState)

export function usePlatform(): PlatformState {
  return useContext(PlatformContext)
}
