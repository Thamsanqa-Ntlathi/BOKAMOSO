# BOKAMOSO platform integration

This branch prepares the existing Vite/React website for Vercel, Supabase and Clerk. The existing GitHub Pages site remains separate and has not been replaced.

## Verified status (30 December 2026)

- **Vercel:** Project `bokamoso` has been created in the NTLATHI team. A deployment from `feature/platform-integration-foundation` built successfully and reached READY. A second deployment was triggered after adding the Supabase public environment values; its final result must be checked before treating that rebuild as complete.
- **Supabase:** The connected project is active and healthy (project ref `klhkbfssibdrnfxikjry`, region `eu-west-2`). It still has its default project name; it has not been renamed to BOKAMOSO.
- **Database:** The profile/planner schema has been applied. `public.student_profiles` and `public.student_plans` exist with RLS enabled. Both tables currently contain zero rows.
- **Database hardening:** The update trigger has a fixed search path, and RLS policies use a scalar JWT lookup. Security, performance and health advisor checks returned no findings after the hardening migration.
- **Vercel environment:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` have been added for production, preview and development. These are public client configuration values; no service-role key or Clerk secret has been stored in the browser environment.
- **Clerk:** A working Clerk application, issuer/domain and Supabase third-party authentication registration have not yet been verified. No Clerk sign-in UI or active token bridge is enabled.
- **Student data:** Browser `localStorage` remains the active profile/planner store. No automatic upload or account-based sync has been enabled, so existing learner data is not silently moved.

## Remaining setup

### 1. Clerk and Supabase authentication

1. Confirm the intended Clerk application for BOKAMOSO and its publishable key.
2. Configure the Clerk instance for Supabase compatibility using the current Clerk dashboard flow.
3. Register Clerk as a Third-Party Auth provider in the existing Supabase project, using the issuer/domain for that exact Clerk application.
4. Verify that the Clerk session token includes the expected authenticated role and subject claim before enabling client queries.

Use the current official guides:
- Clerk React setup: https://clerk.com/docs/react/getting-started/quickstart
- Clerk + Supabase: https://supabase.com/docs/guides/auth/third-party/clerk

### 2. Vercel

1. The `bokamoso` Vercel project already exists and has been built from the repository branch.
2. The Vercel Git account connection is not yet established for automatic push-to-deploy. Manual deployments from a Git source were successful.
3. Once the Clerk application is confirmed, add only its publishable key as `VITE_CLERK_PUBLISHABLE_KEY`. Keep any Clerk secret key server-side only.
4. The current Supabase public environment values are already configured on Vercel.

### 3. React integration and sync

1. Add Clerk's React provider and visible sign-in/sign-up/profile controls.
2. Create a Supabase client that obtains its access token from the active Clerk session.
3. Load and save each student's profile and planner using the existing tables and RLS policies.
4. Keep local storage as a resilient offline cache and preserve it until import, conflict handling, logout, account deletion and cross-device tests pass.

## Security and data migration rules

- Clerk user IDs are text identifiers (for example, `user_...`), not UUIDs.
- Both student tables have RLS enabled. Policies compare the JWT subject (`sub`) with the row's `clerk_user_id`.
- The browser may use only Supabase's publishable key. Never put a Supabase service-role key, Clerk secret key or AI provider key in a `VITE_*` variable or Git.
- Public university, programme, TVET and career reference data must remain separate from private student records.
- Never trust an arbitrary user-supplied user ID for data ownership; rely on the verified Clerk JWT and RLS.
- Do not remove local storage until authenticated sync has passed tests and learners' existing data is preserved.

## Validation required before production auth rollout

- unauthenticated requests are rejected;
- one learner cannot read, update or delete another learner's rows;
- profile and planner round trips work;
- expired/sign-out sessions cannot continue syncing;
- local-to-cloud import preserves existing profile and planner values;
- offline changes reconcile safely when connectivity returns;
- account deletion follows the intended data-retention policy;
- Vercel production build and browser tests pass after Clerk is configured.
