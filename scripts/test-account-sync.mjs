import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const platformRoot = read('../src/platform/PlatformRoot.tsx')
const context = read('../src/platform/PlatformContext.ts')
const accountControls = read('../src/components/AccountControls.tsx')
const notice = read('../src/components/AccountSyncNotice.tsx')
const sync = read('../src/hooks/useStudentCloudSync.ts')
const profile = read('../src/hooks/useProfile.ts')
const planner = read('../src/hooks/usePlanner.ts')
const initialSql = read('../supabase/migrations/20261230113900_bokamoso_platform_foundation.sql')
const hardenedSql = read('../supabase/migrations/20261230113924_harden_bokamoso_rls_and_function.sql')
const envExample = read('../.env.example')

assert.match(platformRoot, /VITE_CLERK_PUBLISHABLE_KEY/)
assert.match(platformRoot, /accessToken:\s*async\s*\(\)\s*=>\s*getToken\(\)/)
assert.match(platformRoot, /VITE_SUPABASE_PUBLISHABLE_KEY/)
assert.match(platformRoot, /<ClerkProvider/)
assert.match(context, /SupabaseClient/)
assert.match(accountControls, /SignInButton/)
assert.match(accountControls, /SignUpButton/)
assert.match(profile, /profileStorageKey\(scope = 'guest'\)/)
assert.match(profile, /return scope === 'guest' \? PROFILE_STORAGE_KEY/)
assert.match(planner, /plannerStorageKey\(scope = 'guest'\)/)
assert.match(sync, /\.eq\('clerk_user_id', userId\)/)
assert.match(sync, /upsert\(profilePayload/)
assert.match(sync,¶»§q«^