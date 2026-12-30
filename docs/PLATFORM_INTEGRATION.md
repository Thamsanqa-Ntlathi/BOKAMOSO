# BOKAMOSO platform integration

This branch adds the account/cloud-storage foundation to the existing React/Vite website. It does not remove the GitHub Pages site or replace the current guest experience.

## Verified status — 30 December 2026

- **Brand:** The public site title and installed-app name are now simply **Bokamoso**.
- **Vercel:** The project is linked to Thamsanqa-Ntlathi/BOKAMOSO on GitHub. A push after linking triggered preview deployments automatically.
- **Deployment verification:** Git-triggered preview deployment for commit 765af9cd49d61cee65ed53310e7d4aaf6c00129e reached READY after lint, TypeScript build, account-sync checks, platform checks, data validation, service-worker checks and TVET-directory checks passed. The feature branch has not been merged. The current production deployment remains separate.
- **Clean temporary URL:** bokamoso-za.vercel.app is verified and currently assigned to the latest reviewed feature-branch preview. The previous generated URL bokamoso-nine.vercel.app remains attached as a separate project domain.
- **Custom domain research:** bokamoso.com and bokamoso.co.za were unavailable in the registry lookup. bokamoso.app and getbokamoso.com were reported available on 30 December 2026; neither has been registered or purchased. A paid custom domain can be connected later, once the project owner has arranged registration.
- **Supabase:** The active project is klhkbfssibdrnfxikjry in eu-west-2. It still has its default project name.
- **Database:** public.student_profiles and public.student_plans exist, both have Row Level Security enabled, and both were empty at the last check.
- **Database migrations:** Supabase reports bokamoso_platform_foundation and harden_bokamoso_rls_and_function as applied. The hardening migration is recorded in this repository.
- **Database security:** The latest Supabase security advisor returned no findings. This is a point-in-time check, not a guarantee that future changes are safe.
- **Vercel environment:** VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are configured for production, preview and development. No VITE_CLERK_PUBLISHABLE_KEY is configured yet. No Supabase service-role key is used by the browser.
- **Clerk:** The code integration is present, but no Clerk publishable key or verified Supabase third-party-auth connection has been configured yet.
- **Student data:** Guest data remains in the existing localStorage keys. Account-scoped local keys are separate. No guest data is silently uploaded.

## What the code now provides

- Optional Clerk authentication for the Vite/React application.
- Supabase client requests authenticated with the current Clerk session token through the supported accessToken callback.
- Account-scoped local profile and planner keys, so a signed-in learner does not overwrite the guest profile on the same browser.
- Cloud reads and writes for learner profiles and saved plans, with per-user Row Level Security.
- An explicit import decision when a guest plan exists but the new account has no cloud copy.
- A deliberate fresh start that resets the account's local plan before syncing.
- Exact cloud restore behavior: a missing profile or planner row is restored as an empty/default copy instead of accidentally retaining stale device data.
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

## Additional verification — 30 December 2026

- Web production build: passed (TypeScript and Vite).
- Full repository test suite: passed.
- Browser end-to-end suite: passed after installing Chromium's system libraries in the test sandbox. Covered wizard validation, APS display, planner persistence, malformed/quota storage, Guide consent boundaries, careers, NSC checks, TVET filters, responsive layouts and console/overflow checks.
- Mobile TypeScript checks: passed for the shared library, Explorer and Planner.
- Expo export: both Explorer and Planner successfully bundled for Android and iOS. These are JavaScript/native asset exports, not signed installable store packages.
- Mobile dependency audit: three moderate findings remain through Expo's transitive `@expo/fingerprint → minimatch` dependency. The available automated fix proposes downgrading Expo to 52, which is a breaking change; that downgrade was not applied. Review a compatible upstream Expo/fingerprint update before store release.

## Vercel Guide API — deployed verification

- Added a Vercel catch-all serverless function at `api/[...path].js`, reusing the same tested Guide/API server implementation instead of duplicating business logic.
- Vercel build now generates the verified catalogue snapshot and shared APS module before building the site.
- The Guide client defaults to the same-origin `/api/guide` endpoint on Vercel. Static hosts without that route retain the safe local fallback.
- The deployed `/api/health` endpoint returned HTTP 200 and reported the expected catalogue revision. The deployment currently reports `liveModelConfigured: false` because no AI provider credential is configured.
- A local integration test exercises the Vercel function adapter through HTTP: health route, POST Guide fallback, source payload, no secret exposure and shared APS endpoint. It passes alongside lint and the Vercel build.
- The fallback API is live; **live generative AI is not yet activated**. Configure an approved AI Gateway/provider credential and verify a real response before describing the Guide as AI-model powered.

## Verification still outstanding

- Configure Clerk and connect its issuer/domain to Supabase Third-Party Auth.
- Run live account tests with two separate test users to verify isolation and switching.
- Test offline/failed-network behavior and the guest/cloud conflict choices in a browser.
- Add an account-data deletion flow and review privacy notices/consent requirements before opening account creation to school-age learners.
- Confirm the production deployment and the separate Android/iOS app release pipelines independently.
