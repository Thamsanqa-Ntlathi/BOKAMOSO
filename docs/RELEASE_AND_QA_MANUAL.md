# Release, quality assurance and store-submission manual

## 1. Branch and release procedure

`main` is the GitHub Pages production branch. The two-app release PR #40 is merged at main commit `dfffd396f8ae6c09414117f1f38283574d448a93`. The push-to-main full CI run [52654931788](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/52654931788) passed, including the separate Explorer/Planner Android+iOS exports, high/critical mobile dependency audit and Chromium browser journey. GitHub Pages build and deploy both passed for this commit in run [52654931780](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/52654931780). This verifies publication of the static website; it does **not** deploy the separate Guide API or publish signed Android/iOS store binaries.

Safe release sequence:

1. Create a feature branch from the latest `main` and keep each change focused.
2. Open a pull request to `main`. Confirm the exact pull-request head has a successful `Bokamoso build check`; review its file list, source changes and learner-facing limitations.
3. For admissions changes, verify the official source date, intake year, full subject basket, conversion boundaries, exclusions, compulsory subjects, bonus rules and affected course overrides. Keep unresolved routes in `review`.
4. Merge only after the exact head has passed checks. After the merge, confirm the Pages workflow for the resulting `main` commit completes both build and deploy jobs.
5. Smoke-test the live site on supported desktop/mobile layouts, update the release record and check the deployed commit against `main`.

Hosted workflow coverage as of 30 December 2026:

- `.github/workflows/ci.yml` runs on pull requests targeting `main` and pushes to `main` and `development/aps-accuracy-and-tvet-programmes`. It uses Node 24 and a 30-minute job limit.
- The hosted build check runs `npm audit --audit-level=moderate`, institutional/TVET data validation, ESLint, the chained admissions/NSC/platform/Guide/mobile API/mobile core tests, service-worker tests, TVET directory tests and maintenance/source-monitor checks.
- It also installs both native app workspaces, blocks high/critical mobile dependency advisories with `npm audit --prefix mobile --audit-level=high`, runs strict `npm run typecheck:mobile`, exports Android and iOS Hermes bundles, runs the Chromium `npm run test:e2e` browser journey and performs a final `npm run build`. Three moderate advisories in Expo's native build/fingerprint tooling remain documented and risk-scoped in `docs/security/issue-9-dependency-audit.md`; no forced cross-major override is applied.
- `.github/workflows/deploy.yml` runs on pushes to `main`, uses Node 24 with `actions/checkout@v5` and `actions/setup-node@v5`, then builds and deploys the static GitHub Pages site.
- Neither workflow deploys `server/` or publishes signed mobile-store binaries. Those remain separate owner-controlled releases requiring external hosting/secrets and Expo/EAS, Apple Developer and Google Play credentials.

## Verified two-app release record — 30 December 2026

PR #40 re-established the two separately installable mobile products:

- Explorer: `mobile/explorer`, Android package / iOS bundle ID `com.bokamoso.explorer`, Jade visual identity, Explore / Saved ideas / Guide / Profile.
- Planner: `mobile/planner`, Android package / iOS bundle ID `com.bokamoso.planner`, Plum visual identity, Home / Explore / My Plan / Guide / Profile.
- Both use the shared mobile domain and UI layer, verified catalogue/API, and the same institution-specific APS engine. The apps have independent app identities and local data stores.

Verification evidence:
- PR exact-head CI: [52654541075](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/52654541075) — all checks passed, including both native app type-check/export and web browser E2E.
- Main push CI: [52654931788](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/52654931788) — all checks passed on merged commit `dfffd396`.
- GitHub Pages build + deploy: [52654931780](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/52654931780) — success.

The two Expo projects are buildable, but their EAS project IDs must be initialized by the owner and signed Android/iOS store builds, real-device testing and store approval remain external release steps.

## 2. Automated and manual QA matrix

The hosted CI workflow now runs the automated data, lint, admissions, NSC/integrity, career/planner, Guide, mobile API/core, service-worker, TVET directory, maintenance/source-monitor, native type-check, Android/iOS export and Chromium browser journey suites on each pull-request head and main push. The browser suite exercises the six-subject/English wizard gates, invalid and boundary marks, programme-level review states, Results-to-Planner shortlisting, reload persistence, Guide consent/fallback behaviour, career pathways, NSC LOIT selection and TVET filters across supported viewport sizes. The remaining release gates are human: physical-device review, screen-reader/accessibility review, moderated learner usability sessions and live API/load testing.

Required human QA before a public consumer release:

- **Real browsers and devices:** desktop Chrome/Firefox/Safari/Edge; Android Chrome on at least two screen widths (360 px and 412 px); iPhone Safari (small 375 px and larger Pro Max); tablet portrait/landscape. Verify keyboard tab order, visible focus, labels, screen-reader announcements and colour contrast.
- **Poor network/offline:** browser DevTools Slow 3G and offline mode after one online visit (PWA shell loads; never claim cached formulas are current). Mobile airplane-mode first launch (clean bundled university list and explicit refresh notice) and offline after cache (public search falls back with stale-data warning). Disable API for APS and verify no new unverified score is invented.
- **Mobile builds and navigation:** run EAS build and preview testing separately from `mobile/explorer` and `mobile/planner`. Install both applications side by side on Android and iOS devices; verify the two app names/icons/package identities, separate SecureStore data, Explorer discovery/Saved ideas flows, Planner marks/APS/compare/tracker flows, Guide consent, offline cache, Android back navigation and clear-data controls.
- **Accessibility:** keyboard-only wizard through completion, VoiceOver on iOS and TalkBack on Android for course cards, Planner comparison cards and alert messages.
- **Learner usability research (cannot be simulated by automation):** moderated sessions with at least five Grade 11, five Grade 12 and three unsure/TVET-interested learners (with guardian consent and ethics/privacy care). Ask them to explain one APS result, distinguish national endorsement from APS, find a TVET campus requirement and check a course's official requirements. Track misconceptions, fix UI wording, and repeat after major changes.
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

Run EAS and store steps **separately** inside `mobile/explorer` and `mobile/planner`. Each is a different product identity and requires its own Expo/EAS project and store listing:

1. Install EAS CLI and authenticate to the owner’s Expo account (`npm i -g eas-cli`, `eas login`). Run `eas init` separately in `mobile/explorer` and `mobile/planner`; each project must have its own EAS `projectId` and owner-controlled build credentials.
2. Confirm the two app identities in their respective `app.json` files: Explorer uses `com.bokamoso.explorer` / scheme `bokamoso-explorer`; Planner uses `com.bokamoso.planner` / scheme `bokamoso-planner`. Keep each app's own icon/splash assets and store listing.
3. Set `EXPO_PUBLIC_API_URL=https://your-public-api-domain` in EAS environment variables for preview/production builds. Never put AI keys in `EXPO_PUBLIC_*`.
4. Internal preview builds: from each project directory, run `eas build --profile preview --platform android` and `eas build --profile preview --platform ios` (iOS device profiles require Apple Developer membership). Test Explorer discovery and saved ideas separately from Planner marks/APS, four-way comparison, tracker/deadlines, Guide consent, SecureStore isolation, Android back navigation and offline fallbacks.
5. Production builds: `eas build --profile production --platform android` (Android App Bundle `.aab`, configured in `eas.json`) and `eas build --profile production --platform ios` (IPA). EAS manages signing credentials under owner accounts. Distribute iOS internal builds through TestFlight first.
6. **Two Google Play listings:** create one listing for `com.bokamoso.explorer` and another for `com.bokamoso.planner`. Provide screenshots and store descriptions for their distinct purposes, privacy policy URL, accurate Data safety forms, target age/content rating chosen deliberately and closed-testing track details.
7. **Two App Store Connect records:** register separate apps for `com.bokamoso.explorer` and `com.bokamoso.planner`, with matching App Privacy nutrition labels, age ratings, distinct screenshots/descriptions, support URL and privacy URL. Review both through TestFlight before App Review submission.

No `.aab`, signed `.ipa` or store approval can be truthfully produced in a Linux CI sandbox without owner signing, paid Apple/Google developer accounts and external service credentials. This repository supplies buildable Expo projects and exact submission gates, not fabricated store artifacts.


### Current hosted mobile gates

The current `.github/workflows/ci.yml` already installs both native app workspaces, runs `npm audit --prefix mobile --audit-level=high`, type-checks the shared library plus Explorer and Planner, and separately exports Android/iOS Hermes bundles from `mobile/explorer` and `mobile/planner`. These are merge-gated checks, not future steps.

## Historical single-app release verification record — v1.0.0 (29 December 2026, Node v24.13.0)

> This record documents the preceding single-app release and is retained as historical evidence. It does not verify the current two-app candidate.

Verified locally on the prior release branch before merging to `main`:
- `npm run test:all` — data validation (26 universities, 519 programme records, 50 TVET colleges, 3,106 TVET rows), ESLint, admissions/NSC/integrity, career/planner + `test-experience-content.mjs` (exact 8-letter BOKAMOSO titles/stories and spiral targets), Guide service (forged APS rejection, consent/history gating, server recomputation, rate limits), mobile API contract, mobile core, service worker, TVET directory and source-monitoring tests — **all passed**.
- `npm run typecheck:mobile` — strict `tsc --noEmit` for `@bokamoso/mobile-shared` and the former `@bokamoso/app` workspace — **passed on the historical one-app release**.
- `cd mobile/app && npx expo export --platform android --platform ios` — Android and iOS Hermes bundles compiled for the historical one-app release — **passed**.
- `npm run build` — `tsc -b && vite build` production website build — **passed**.
- `npm run test:e2e` and dedicated Playwright browser checks for parallax motion and reduced-motion fallback, accordion keyboard/touch interaction, spiral carousel controls, career save + comparison, planner tracker and milestone persistence after reload, marks-free default export and zero horizontal overflow at 375/390/768/1024/1440px — **all passed**.
