# Release, quality assurance and store-submission manual

## 1. Branch and release procedure

`main` is the GitHub Pages production branch. At the time of this work, PR #3 (`development/aps-accuracy-and-tvet-programmes` → `main`) is open and contains 1,000+ commits of APS and TVET audit work that must not be discarded. The completion work is delivered as a reviewable child branch/PR on top of that development branch rather than blind-merging `main` or unreviewed orphan branches.

Safe release sequence:

1. Review and merge the completion child PR into `development/aps-accuracy-and-tvet-programmes` after exact-head GitHub Actions pass. Do not use `npm audit fix --force` or overwrite conflicted files with old `main` versions.
2. Review PR #3 as a release candidate against `main`. Confirm unresolved APS methods remain unscored, confirm programme completeness caveats are still displayed, and check source links and package identity (`bokamoso`).
3. Merge PR #3 into `main` only with maintainer approval. The hardened `.github/workflows/deploy.yml` runs audits, data validation, ESLint and admissions/NSC/career/Guide tests before building and deploying to GitHub Pages.
4. Test the deployed GitHub Pages URL after Actions finishes: wizard marks and local persistence, invalid mark handling, results counted/excluded display, all seven pending university cards, NSC planner non-English LOIT, career expansion links, TVET search filters and pagination limits, planner compare/export/print, and Guide fallback or live API mode.
5. Link checking: run an automated HTTP link sample plus manual checks of CAO, NSFAS, university application portals and all external sources opened from the top course cards. HTTP 403 from bot protection is not proof a human-facing link is broken; inspect manually.

## 2. Automated and manual QA matrix

Automated CI covers data integrity, profile restoration/calculation validation, 17 percentage boundaries across all 26 institutions, incomplete and extra subjects, Life Orientation and subject alternatives, method-specific fixtures already in the large admissions suite, NSC endorsement rules, TVET curated and combined datasets, careers, planner privacy export, Guide server security/fallbacks, source-monitor audit history and mobile core offline/timeouts. Both mobile apps run strict TypeScript checks.

Required human QA before a public consumer release:

- **Real browsers and devices:** desktop Chrome/Firefox/Safari/Edge; Android Chrome on at least two screen widths (360 px and 412 px); iPhone Safari (small 375 px and larger Pro Max); tablet portrait/landscape. Verify keyboard tab order, visible focus, labels, screen-reader announcements and colour contrast.
- **Poor network/offline:** browser DevTools Slow 3G and offline mode after one online visit (PWA shell loads; never claim cached formulas are current). Mobile airplane-mode first launch (clean bundled university list and explicit refresh notice) and offline after cache (public search falls back with stale-data warning). Disable API for APS and verify no new unverified score is invented.
- **Mobile builds and navigation:** `eas build --profile development`, test Android APK preview on multiple sizes and iOS Simulator/TestFlight internal builds on iPhone SE-size and current large screens. Verify SecureStore persistence after app restart, back-button/tab navigation and clear-data controls.
- **Accessibility:** keyboard-only wizard through completion, VoiceOver on iOS and TalkBack on Android for course cards, Planner table alternative (horizontal scroll summary), Guide modal focus/close button and alert messages.
- **Learner usability research (cannot be simulated by automation):** moderated sessions with at least five Grade 11, five Grade 12 and three unsure/TVET-interested learners (with guardian consent and ethics/privacy care). Ask them to explain one APS result, distinguish national endorsement from APS, find a TVET campus requirement and identify why a pending university is unscored. Track misconceptions, fix UI wording, and repeat after major changes.
- **Load testing:** run API pagination at realistic traffic and verify 30/min per-IP Guide rate limiting and upstream timeouts. Catalogue endpoints return small paginated JSON pages (`limit` capped at 100).

## 3. Hosting the Guide and verified-data backend

GitHub Pages hosts only static files. Deploy `server/` to a Node 22/24 HTTPS host (Render, Fly.io, Railway, a container service or serverless wrapper supporting long-lived Node requests):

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
