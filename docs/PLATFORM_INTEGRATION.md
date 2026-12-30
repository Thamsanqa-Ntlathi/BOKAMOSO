# BOKAMOSO platform integration

This branch prepares the existing Vite/React website for Vercel, Supabase and Clerk without changing the live production branch.

## Current status

- Vercel: SPA rewrite configuration added. The project still needs to be imported in the Vercel dashboard and environment configured.
- Supabase: initial student profile and planner schema added in `supabase/migrations/202612300001_initial_platform_schema.sql`.
- Clerk: account exists, but application creation and allowed redirect URLs still need owner-side setup.
- React integration: not yet activated. Do not deploy authentication UI until the Clerk and Supabase project values are supplied through secure dashboard environment variables.
- Existing browser storage remains the current source of student profile/planner data until a tested migration and sync flow is implemented.

## Required dashboard setup

### 1. Supabase

1. Create a project named `bokamoso`.
2. Open SQL Editor and run the migration file in this repository.
3. In Authentication / Third-Party Auth, configure Clerk using the Clerk issuer/domain shown in the Clerk dashboard (follow the current Supabase Clerk integration guide).
4. Copy the Project URL and publishable/anon key for the frontend environment. Never expose the service-role key in browser code.

### 2. Clerk

1. Create an application named `BOKAMOSO`.
2. Configure the production and local development redirect URLs.
3. Enable the Supabase third-party integration using the current Clerk dashboard flow.
4. Add the Clerk publishable key to the frontend environment. Keep secret keys server-side only.

### 3. Vercel

1. Import `Thamsanqa-Ntlathi/BOKAMOSO` from GitHub.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add only public frontend values as Vite variables, e.g. `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Add server secrets only to server-side Vercel functions or the separately hosted API service. Never use a `VITE_` prefix for secrets.

## Security and data migration rules

- Clerk user IDs are text identifiers, not UUIDs.
- Supabase Row Level Security is enabled on student-owned tables. Policies compare the authenticated JWT `sub` claim to the row's `clerk_user_id`.
- Public university, programme, TVET and career reference data should remain separate from private student records.
- Never place Supabase service-role keys, Clerk secret keys, or AI provider keys in client-side code or Git.
- Do not remove localStorage persistence until account sign-in, initial import, conflict handling, offline behaviour and cross-device sync have passed tests.
- A student must only be able to read or modify rows belonging to their own Clerk identity.

## Validation still required

Run the existing repository checks and add integration tests for unauthenticated access, cross-user access denial, profile round trips, planner round trips, account deletion, and migration from existing local storage before production rollout.
