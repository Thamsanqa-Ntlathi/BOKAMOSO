# Release, quality assurance and store-submission manual

## 1. Branch and release procedure

`main` is the GitHub Pages production branch. Repository state was rechecked on 28 December 2026:

- PR #3 (`development/aps-accuracy-and-tvet-programmes` → `main`) was merged on 27 December 2026. Its APS/TVET development history is already incorporated into `main`; it is not an open pull request or a pending release gate.
- PR #13 integrated the website, NSC estimator, Careers/Planner, Guide and separate Explorer/Planner mobile applications. PR #15 then configured the seven previously pending university APS methods. Both are merged.
- PR #14 remains a separate open pull request for Guide trust/consent and APS source-monitoring work; it does not include the new development delta described below.
- The historical development branch was fast-forwarded to the current `main` head (`2088098d2ea3da77835671afd8d66cc7d725fab0`) and now contains additional development commits for malformed-profile fail-closed handling, APS audit consistency and CI maintenance-test coverage. Those commits are not yet in `main`. No new pull request was created in this work session.

Safe release sequence:

1. Review the exact feature-branch diff against `main`; preserve the current branch history and do not push directly to `main`.
2. Require the exact-head `Bokamoso build check` run to complete successfully. The workflow must include data validation, lint, admissions/NSC/platform/Guide/mobile/maintenance tests, service-worker tests, TVET directory tests and the production build.
3. A maintainer must decide the appropriate review/release path for the development delta. PR #3 is already merged and must not be treated as open or reused as though it were an active review.
4. Do not merge or deploy without owner approval. The Pages deployment workflow runs from `main`; a successful branch build is not evidence that the new commits have been deployed.
5. After an approved deployment, test the live GitHub Pages URL: wizard marks and local persistence, invalid mark handling, results counted/excluded display, configured and review-only university cards, NSC planner non-English LOIT, career pathways, TVET search filters/pagination, planner compare/export/print, and Guide fallback or live API mode.
6. Run automated HTTP link sampling plus manual checks of CAO, NSFAS, university application portals and external sources opened from top course cards. An HTTP 403 caused by bot protection is not proof a human-facing link is broken; inspect manually.

The current `ci.yml` and `deploy.yml` workflow files have not been changed in this update. The connected GitHub OAuth token has previously lacked the `workflow` scope required to edit workflow YAML. Instead, root `test:admissions` (already invoked by the existing pull-request workflow) now chains `test:nsc`, `test:platform`, `test:guide`, `test:mobile-api`, `test:mobile-core` and `test:maintenance`. This brings the source-monitor regression suite into hosted CI without changing workflow permissions. Once the OAuth connection supports the `workflow` scope, consider adding `npm run typecheck:mobile` (after `npm install --prefix mobile` on Node 24), `npm audit --prefix mobile --audit-level=high`, the two Metro `expo export` commands and the Playwright E2E (`npm run test:e2e`) to `ci.yml` and `deploy.yml` before relying on them as hosted merge gates.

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

GitHub Pages hosts only static files. Deploy `server/` to a Node 24 HTTPS host (Expo SDK 58 tooling requires Node ^22.13.0 or >=24.3.0; Node 24 is used in CI) (Render, Fly.io, Railway, a container service or serverless wrapper supporting long-lived Node requests). The hosting process must bind to `0.0.0.0`; the local development default is loopback and is not reachable by the public service router:

```bash
npm ci
npm run build:server-snapshot
HOST=0.0.0.0 AI_API_KEY='set-in-host-secret-manager' ALLOWED_ORIGINS='https://thamsanqa-ntlathi.github.io' node server/index.mjs
```

Health check: `GET /api/health`. Configure `ALLOWED_ORIGINS` to the exact production GitHub Pages origin (no trailing path) and local development origins. Set the static site’s build variable `VITE_GUIDE_API_URL` to `https://your-api-domain` in GitHub Actions repository variables (only public URL, never a secret). Without this variable the static Guide safely runs local verified fallback responses and tells the user live AI is not connected.

### Free pilot backend blueprint

The repository root now contains `render.yaml`, a Render Blueprint for the Node API. It uses the Free web-service plan, binds to `0.0.0.0`, builds the verified data snapshot, exposes `/api/health` as the health check, and sets `autoDeployTrigger: off`. This file does not create a Render service by itself and does not deploy anything.

To create the test service, the repository owner must connect the GitHub repository in Render, select the Blueprint flow, inspect the proposed service, and explicitly confirm creation. The Blueprint marks `AI_API_KEY` as an unsynchronised secret; the owner should enter it only in the Render secret/environment-variable screen. Without this key, the Guide uses its clearly labelled retrieval fallback rather than live AI. Keep any API spending limit under the account owner's control.

The Free web service is for testing only: Render spins it down after 15 minutes without inbound traffic and the next request can take about one minute to wake it. It has an ephemeral filesystem, no persistent disk, and is not suitable for a reliable public launch. See the [Render Free instance limits](https://render.com/docs/free). The Blueprint deliberately has automatic deploys turned off so later Git pushes cannot trigger a backend deployment without a separate owner action.

After the owner has deployed the service and copied its assigned HTTPS `.onrender.com` URL:
- Set the GitHub Pages build variable `VITE_GUIDE_API_URL` to that URL, then run the approved website deployment workflow.
- Set the EAS environment variable `EXPO_PUBLIC_API_URL` to the same URL for both mobile apps before building new previews.
- Verify `GET /api/health`, CORS from the actual published web origin, APS round trips and Guide fallback/live mode before inviting learners to test.

No API URL exists until the owner creates the service. Do not write a guessed URL into a mobile or website build.

## 4. Android and iOS release preparation with EAS

In `mobile/explorer` and separately in `mobile/planner`:

1. Install EAS CLI and authenticate to the owner’s Expo account (`npm i -g eas-cli`, `eas login`). Run `eas init` in each app and replace/update the generated EAS `projectId` cleanly rather than sharing one project ID across two apps.
2. Set `EXPO_PUBLIC_API_URL=https://your-public-api-domain` in EAS environment variables for preview/production builds. Never put AI keys in `EXPO_PUBLIC_*`.
3. Internal preview builds: `eas build --profile preview --platform android` and `eas build --profile preview --platform ios` (iOS device profiles require Apple Developer membership). Run device QA before production profiles.
4. Production builds: `eas build --profile production --platform android` (Android App Bundle) and `eas build --profile production --platform ios` (IPA). EAS manages signing credentials under owner accounts.
5. Google Play Console: create two separate app listings with matching package IDs (`com.bokamoso.explorer`, `com.bokamoso.planner`), privacy policy URL, Data safety form accurately disclosing user-entered education/profile data stored locally and optional Guide transmission, target age/content rating (note: general audience vs child-directed declaration must be chosen deliberately), screenshots and closed testing track requirements. Submit for review after internal testing.
6. App Store Connect: create two bundle IDs/apps with matching iOS identifiers, App Privacy nutrition labels (education/profile data and optional user content linked or not linked according to final backend logs), age rating, screenshots, support URL and privacy URL. Review through TestFlight before App Review submission.

No `.aab`, signed `.ipa` or store approval can be truthfully produced in a Linux CI sandbox without owner signing, paid Apple/Google developer accounts and external service credentials. This repository supplies buildable Expo projects and exact submission gates, not fabricated store artifacts.
