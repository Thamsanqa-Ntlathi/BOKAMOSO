# Release, quality assurance and store-submission manual

## 1. Branch and release procedure

`main` is the GitHub Pages production branch. At the time of this work, PR #3 (`development/aps-accuracy-and-tvet-programmes` → `main`) is open and contains 1,000+ commits of APS and TVET audit work that must not be discarded. The completion branch `completion/full-product-integration-2026-12-27` already contains `main`, the PR #3 development head and the completion commits (verified by `git merge-base --is-ancestor`), so its pull request targets `main` directly and consolidates PR #3 rather than discarding or orphaning history.

Safe release sequence:

1. Open the pull request from `completion/full-product-integration-2026-12-27` to `main` and confirm exact-head GitHub Actions (`Bokamoso build check`) passes. Do not use `npm audit fix --force` or overwrite conflicted files with old `main` versions.
2. Review the consolidated PR (and reconcile PR #3, which is a subset of its history). Confirm unresolved APS methods remain unscored, confirm programme completeness caveats are still displayed, and check source links and package identity (`bokamoso`).
3. Merge PR #3 into `main` only with maintainer approval. The current `ci.yml` and `deploy.yml` files are unchanged on this branch because the connected GitHub OAuth token lacks the `workflow` scope required to edit workflow YAML. To keep CI coverage strong without bypassing that scope, root `test:admissions` (already run by the existing `Bokamoso build check` workflow) now chains `test:nsc`, `test:platform`, `test:guide`, `test:mobile-api` and `test:mobile-core` after the admissions suite. Once a GitHub OAuth connection with `workflow` scope is available, also add `npm run typecheck:mobile` (after `npm install --prefix mobile` on Node 24), `npm audit --prefix mobile --audit-level=high`, the two Metro `expo export` commands and the Playwright E2E (`npm run test:e2e`) to `ci.yml` and `deploy.yml` before relying on them as hosted merge gates.
4. Test the deployed GitHub Pages URL after Actions finishes: wizard marks and local persistence, invalid mark handling, results counted/excluded display, all seven pending university cards, NSC planner non-English LOIT, career expansion links, TVET search filters and pagination limits, planner compare/export/print, and Guide fallback or live API mode.
5. Link checking: run an automated HTTP link sample plus manual checks of CAO, NSFAS, university application portals and all external sources opened from the top course cards. HTTP 403 from bot protection is not proof a human-facing link is broken; inspect manually.

## 2. Automated and manual QA matrix

Automated CI covers data integrity, profile restoration/calculation validation, 17 percentage boundaries across all 26 institutions, incomplete and extra subjects, Life Orientation and subject alternatives, method-specific fixtures already in the large admissions suite, NSC endorsement rules, TVET curated and combined datasets, careers, planner privacy export, Guide server security/fallbacks, source-monitor audit history and mobile core offline/timeouts. Both mobile apps pass strict TypeScript checks and compile Android Hermes bundles locally on Node 24. `node scripts/test-browser-e2e.mjs` (run via `npm run test:e2e`) runs real Chromium checks across 375/768/1024/1440px viewports: sequential six-subject/English wizard gates, -1/101 rejection and 0/100 acceptance, pending-university `Not verified` display, Results-to-Planner shortlisting, reload persistence, corrupt localStorage and throwing/quota-limited Storage APIs, live server-backed Guide AI with consent-on/off prompt boundaries and Escape-to-close, static-build Guide fallback with citations, career search/pathways, NSC LOIT selection and TVET filters. Manual assistive-technology screen-reader testing with NVDA/VoiceOver and physical touch-device testing remain human steps.

Required human QA before a public consumer release:

- **Real browsers and devices:** desktop Chrome/Firefox/Safari/Edge; Android Chrome on at least two screen widths (360 px and 412 px); iPhone Safari (small 375 px and larger Pro Max); tablet portrait/landscape. Verify keyboard tab order, visible focus, labels, screen-reader announcements and colour contrast.
- **Poor network/offline:** browser DevTools Slow 3G and offline mode after one online visit (PWA shell loads; never claim cached formulas are current). Mobile airplane-mode first launch (clean bundled university list and explicit refresh notice) and offline after cache (public search falls back with stale-data warning). Disable API for APS and verify no new unverified score is invented.
- **Mobile builds and navigation:** `eas build --profile development`, test Android APK preview on multiple sizes and iOS Simulator/TestFlight internal builds on iPhone SE-size and current large screens. Verify SecureStore persistence after app restart, back-button/tab navigation and clear-data controls.
- **Accessibility:** keyboard-only wizard through completion, VoiceOver on iOS and TalkBack on Android for course cards, Planner table alternative (horizontal scroll summary), Guide modal focus/close button and alert messages.
- **Learner usability research (cannot be simulated by automation):** moderated sessions with at least five Grade 11, five Grade 12 and three unsure/TVET-interested learners (with guardian consent and ethics/privacy care). Ask them to explain one APS result, distinguish national endorsement from APS, find a TVET campus requirement and identify why a pending university is unscored. Track misconceptions, fix UI wording, and repeat after major changes.
- **Load testing:** run API pagination at realistic traffic and verify 30/min per-IP Guide rate limiting and upstream timeouts. Catalogue endpoints return small paginated JSON pages (`limit` capped at 100).

## 3. Hosting the Guide and verified-data backend

GitHub Pages hosts only static files. Deploy `server/` to a Node 24 HTTPS host (Expo SDK 58 tooling requires Node ^22.13.0 or >=24.3.0; Node 24 is used in CI) (Render, Fly.io, Railway, a container service or serverless wrapper supporting long-lived Node requests):

```bash
npm ci
npm run build:server-snapshot
PORT=8787 AI_API_KEY='set-in-host-secret-manager' ALLOWED_ORIGINS='https://thamsanqa-ntlathi.github.io' node server/index.mjs
```

Health check: `GET /api/health`. Configure `ALLOWED_ORIGINS` to the exact production GitHub Pages origin (no trailing path) and local development origins. Set the static site’s build variable `VITE_GUIDE_API_URL` to `https://your-api-domain` in GitHub Actions repository variables (only public URL, never a secret). Without this variable the static Guide safely runs local verified fallback responses and tells the user live AI is not connected.

## 4. Android and iOS release preparation with EAS

In `mobile/explorer` and separately in `mobile/planner`:

1. Install EAS CLI and authenticate to the owner’s Expo account (`npm i -g eas-cli`, `eas login`). Run `eas init` in each app and replace/update the generated EAS `projectId` cleanly rather than sharing one project ID across two apps.
2. Set `EXPO_PUBLIC_API_URL=https://your-public-api-domain` in EAS environment variables for preview/production builds. Never put AI keys in `EXPO_PUBLIC_*`.
3. Internal preview builds: `eas build --profile preview --platform android` and `eas build --profile preview --platform ios` (iOS device profiles require Apple Developer membership). Run device QA before production profiles.
4. Production builds: `eas build --profile production --platform android` (Android App Bundle) and `eas build --profile production --platform ios` (IPA). EAS manages signing credentials under owner accounts.
5. Google Play Console: create two separate app listings with matching package IDs (`com.bokamoso.explorer`, `com.bokamoso.planner`), privacy policy URL, Data safety form accurately disclosing user-entered education/profile data stored locally and optional Guide transmission, target age/content rating (note: general audience vs child-directed declaration must be chosen deliberately), screenshots and closed testing track requirements. Submit for review after internal testing.
6. App Store Connect: create two bundle IDs/apps with matching iOS identifiers, App Privacy nutrition labels (education/profile data and optional user content linked or not linked according to final backend logs), age rating, screenshots, support URL and privacy URL. Review through TestFlight before App Review submission.

No `.aab`, signed `.ipa` or store approval can be truthfully produced in a Linux CI sandbox without owner signing, paid Apple/Google developer accounts and external service credentials. This repository supplies buildable Expo projects and exact submission gates, not fabricated store artifacts.
