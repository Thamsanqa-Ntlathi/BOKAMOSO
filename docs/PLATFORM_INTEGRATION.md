# BOKAMOSO platform integration

This branch adds the account/cloud-storage foundation to the existing React/Vite website. It does not remove the GitHub Pages site or replace the current guest experience.

## Verified status — 30 December 2026

- **Vercel:** The bokamoso project exists in the NTLATHI team and is now linked to Thamsanqa-Ntlathi/BOKAMOSO on GitHub. The link is confirmed in Vercel's linked-project context. A new post-link Git push is still required to verify automatic preview deployment end to end.
- **Deployments:** The two earlier Vercel deployments reached READY, but they were manually triggered. Do not treat those earlier builds as proof of automatic Git deployment.
- **Supabase:** The active project is klhkbfssibdrnfxikjry in eu-west-2. It still has its default project name.
- **Database:** public.student_profiles and public.student_plans exist, both have Row Level Security enabled, and both were empty at the last check.
- **Database migrations:** Supabase reports bokamoso_platform_foundation and harden_bokamoso_rls_and_function as applied. The second migration is now recorded in this repository as 20261230113924_harden_bokamoso_rls_and_function.sql.
- **Database security:** The latest Supabase security advisor returned no findings. This is a point-in-time check, not a guarantee that future changes are safe.
- **Vercel environment:** VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are configured for production, preview and development. These are public client values. No Supabase service-role key is used by the browser.
- **Clerk:** No BOKAMOSO Clerk publishable key or verified Supabase third-party-auth connection has been configured yet. The account UI is intentionally disabled until VITE_CLERK_PUBLISHABLE_KEY is supplied in Vercel.
- **Student data:** Guest data remains in the existing localStorage keys. Account-scoped local keys are separate. No guest data is silently uploaded.

## What the code now provides

- Optional Clerk authentication for the Vite/React application.
- Supabase client requests authenticated with the current Clerk session token through the supported accessToken callback.
- Account-scoped local profile and planner keys, so a signed-in learner does not overwrite the guest profile on the same browser.
- Cloud reads and writes for learner profiles and saved plans, with per-user Row Level Security.
- An explicit import decision when a guest plan exists but the new account has no cloud copy.
- A conflict decision when both a device copy and cloud copy contain learner data. The application does not silently choose one.
- Local browser storage remains available if Clerk or Supabase is not configured or cloud sync fails.

The account layer is implemented but cannot be activated or fully tested until the Clerk application and Supabase third-party-auth connection are configured.

## Required activation steps

1. Create or select the Clerk application intended for BOKAMOSO.
2. In Clerk, enable the official Supabase integration for that application.
3. In Supabase, add that Clerk instance as an Auth → Third-Party Auth provider. Do not use the deprecated shared-JWT-secret/template setup.
4. Add the Clerk publishable key to the Vercel project as VITE_CLERK_PUBLISHABLE_KEY for production, preview and development, then redeploy.
5. Test sign-up/sign-in, sign-out, account switching, guest import, cloud restore, conflicting copies, and per-user isolation before enabling this for learners.

Official setup guides:
- Clerk: integrate Supabase with Clerk — https://clerk.com/docs/guides/development/integrations/databases/supabase
- Supabase: Clerk third-party authentication — https://supabase.com/docs/guides/auth/third-party/clerk

## Environment variables

Browser-visible values only:

- VITE_CLERK_PUBLISHABLE_KEY — optional Clerk publishable key.
- VITE_SUPABASE_URL — Supabase project URL.
- VITE_SUPABASE_PUBLISHABLE_KEY — Supabase publishable key.

Server-only AI credentials such as AI_API_KEY must never use the VITE_ prefix or be committed to Git.

## Database model

student_profiles stores the learner's display name, grade, province, broad interests, school-quintile selection and subject marks.

student_plans stores saved programme, university, TVET, career, comparison, application-stage and milestone selections.

Both tables are keyed by Clerk's user ID as text. RLS policies compare that key to the verified JWT sub claim. The student_plans row depends on the corresponding profile row and is written after it.

## Verification still outstanding

- Push a commit after linking GitHub and confirm Vercel creates a preview deployment automatically.
- Configure Clerk and connect its issuer/domain to Supabase Third-Party Auth.
- Run live account tests with two separate test users to verify isolation and switching.
- Test offline/failed-network behavior and the guest/cloud conflict choices in a browser.
- Add an account-data deletion flow and review privacy notices/consent requirements before opening account creation to school-age learners.
- Confirm the production deployment and the separate Android/iOS app release pipelines independently.
