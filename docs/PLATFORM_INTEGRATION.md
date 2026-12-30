# BOKAMOSO platform integration

This branch adds the account/cloud-storage foundation to the existing React/Vite website. It does not remove the GitHub Pages site or replace the current guest experience.

## Verified status — 30 December 2026

- **Brand:** The public site title and installed-app name are now simply **Bokamoso**.
- **Vercel:** The project is linked to Thamsanqa-Ntlathi/BOKAMOSO on GitHub. A push after linking triggered preview deployments automatically.
- **Deployment verification:** The latest feature-branch preview for commit `c720b1c80880109e2aeb5dc1380848de7c9b969c` reached READY. GitHub Actions run 2194 passed all 19 build-check steps, including root dependency audit, data validation, ESLint, the complete test suite, Explorer and Planner TypeScript checks and Expo exports, Chromium browser journeys and the production web build. The feature branch has not been merged; production remains separate.
- **Preview URL and access:** `https://bokamoso-za.vercel.app` is assigned to the latest feature-branch preview. Vercel Deployment Protection is still enabled for preview deployments, so this is not yet a permanently public learner launch URL; the shareable access link is temporary. The previous generated URL bokamoso-nine.vercel.app remains attached as a separate project domain.
- **Custom domain research:** bokamoso.com and bokamoso.co.za were unavailable in the registry lookup. bokamoso.app and getbokamoso.com were reported available on 30 December 2026; neither has been registered or purchased. A paid custom domain can be connected later, once the project owner has arranged registration.
- **Supabase:** The active project is klhkbfssibdrnfxikjry in eu-west-2. It still has its default project name.
- **Database:** public.student_profiles and public.student_plans exist, both have Row Level Security enabled, and both were empty at the last check.
- **Database migrations:** Supabase reports bokamoso_platform_foundation and harden_bokamoso_rls_and_function as applied. The hardening migration is recorded in this repository.
- **Database security:** The latest Supabase security advisor returned no findings. This is a point-in-time check, not a guarantee that future changes are safe.
- **Vercel environment:** VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are configured for production, preview and development. VITE_CLERK_PUBLISHABLE_KEY is configured for Preview and Development only, using a Clerk `pk_test_` key. Production is deliberately left without the test key; add a Clerk `pk_live_` key only after the live Clerk instance is configured. No Supabase service-role key is used by the browser.
- **Clerk:** The code integration is present. The supplied test publishable key identifies the Clerk instance domain `glad-hen-3654.clerk.accounts.dev` and is stored in Vercel Preview/Development. The official Clerk Supabase integration and hosted Supabase Third-Party Auth provider are still not verified or activated.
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

1. The BOKAMOSO Clerk test application has been identified from its publishable key; its instance domain is `glad-hen-3654.clerk.accounts.dev`.
2. In Clerk, enable the official Supabase integration for that application so signed-in session tokens carry the required `role: authenticated` claim.
3. In the hosted Supabase Dashboard, add Clerk under Authentication → Sign In / Providers → Third-Party Auth and use the domain above. Do not use the deprecated shared-JWT-secret/template setup. This hosted dashboard step remains outstanding.
4. Vercel Preview and Development now have VITE_CLERK_PUBLISHABLE_KEY set to the `pk_test_` key. Production intentionally has no test key; add a `pk_live_` key only after the live Clerk application is ready, then redeploy.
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

- Added a shared serverless adapter at `server/vercel-api.mjs` and explicit Vercel filesystem routes for `/api/health`, `/api/guide`, `/api/v1/aps`, `/api/v1/universities`, `/api/v1/programmes`, `/api/v1/tvet-colleges`, `/api/v1/tvet` and `/api/v1/careers`. These routes reuse the same tested Guide/API server implementation instead of duplicating business logic. The catch-all route remains only as a compatibility fallback.
- Vercel build now generates the verified catalogue snapshot and shared APS module before building the site.
- The Guide client defaults to the same-origin `/api/guide` endpoint on Vercel. Static hosts without that route retain the safe local fallback.
- The deployed `/api/health` endpoint returned HTTP 200 and reported the expected catalogue revision. The deployment currently reports `liveModelConfigured: false` because no AI provider credential is configured.
- The integration test exercises the explicit Vercel route handlers through HTTP. The deployed preview was also checked directly: homepage, health, all five catalogue routes, POST Guide and POST APS each returned HTTP 200; partial APS input correctly returned `incomplete` and the Guide clearly reported its verified-data fallback. GitHub Actions and Vercel both passed for this commit.
- The fallback API is live; **live generative AI is not yet activated**. The Vercel team currently has no AI Gateway key, virtual model or configured spend budget, and the project reports `liveModelConfigured: false`. Do not enable paid model usage or add billing credentials without explicit approval from the account owner.

## Verification still outstanding

- Activate the Clerk Supabase integration and add `glad-hen-3654.clerk.accounts.dev` under the hosted Supabase project's Authentication → Third-Party Auth. The Vercel test publishable key is already configured for Preview/Development only. Never place a Clerk secret key or Supabase service-role key in a browser-visible variable.
- Run live account tests with two separate test users to verify isolation and switching.
- Test offline/failed-network behavior and the guest/cloud conflict choices in a browser.
- Add an account-data deletion flow and review privacy notices/consent requirements before opening account creation to school-age learners.
- Configure an approved AI Gateway authentication path and model, with an owner-approved spend policy, before any live AI test.
- Confirm the production deployment and the separate Android/iOS app release pipelines independently.
