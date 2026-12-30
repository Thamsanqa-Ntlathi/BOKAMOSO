# BOKAMOSO mobile application (Expo SDK 58 — one unified app)

BOKAMOSO ships as **one native mobile project** in `mobile/app`, shared with Android and iOS through one configuration, one icon/splash system and one store identity per platform:

- **App name:** `BOKAMOSO`
- **Android package:** `com.bokamoso.app`
- **iOS bundle identifier:** `com.bokamoso.app`
- **URL scheme:** `bokamoso`
- **Single EAS configuration:** `mobile/app/eas.json`

The former separate `mobile/explorer` and `mobile/planner` projects and their `com.bokamoso.explorer` / `com.bokamoso.planner` identities have been retired after migrating their features into the unified experience. Do not create separate Explorer or Planner store listings (see `docs/product/adr-003-one-unified-mobile-application.md`, superseding ADR-002).

## Privacy and terms

The unified app's Profile tab links to the public [Privacy](https://thamsanqa-ntlathi.github.io/BOKAMOSO/privacy.html) and [Terms of use](https://thamsanqa-ntlathi.github.io/BOKAMOSO/terms.html) release-draft pages. The pages are marked as drafts pending the operating organisation's legal/contact and hosting-provider review.

## Five main tabs and one shared profile

All five sections render from `UnifiedBokamosoApp` in `mobile/shared/src/unifiedApp.tsx`, backed by pure, unit-tested helpers in `mobile/shared/src/core.ts` and `plannerCore.ts`:

1. **Home** — grade-adaptive welcome and guidance (Grades 8–10, Grade 11, Grade 12 and matriculants; the grade changes guidance emphasis and never locks features), APS/career/Guide shortcuts, saved shortlist snapshot, routes to research next (never presented as guaranteed admission), upcoming milestones and non-sensitive recent activity.
2. **Explore** — Universities, Courses, TVET colleges, TVET programmes, Careers and Subjects in one catalogue browser. Careers show why they matched selected interests/subjects and link to related programme searches and official sources. University courses can be saved, compared or sent straight to the institutional APS checker with their published threshold attached. TVET cards separate source-listing status from intake status so a listing never reads as an open intake.
3. **My Plan** — private marks entry (0% and 100% valid, out-of-range and duplicates rejected), server-verified institutional APS using the exact shared backend engine with counted-subject points and review notes, local 7-point reference clearly labelled as non-APS, explicit seven-subject national NSC estimator with explicit LOIT (never assumes English; Grade 11 and school-level marks labelled provisional), shortlist, up-to-four qualification comparison matrix, seven-stage personal application tracker, classified deadline calendar with personal reminders and PDF export (marks omitted by default). Personal tracking never submits applications automatically.
4. **Guide** — consent-gated `POST /api/guide` requests (marks, grade and interests omitted unless the learner switches consent on for that request; API keys stay on the server) plus a clearly labelled offline verified-data fallback grounded in platform records.
5. **Profile** — grade, optional preferred province, interests, transparent “what is stored on this device” summary, clear marks only, delete-all private data with confirmation, and summary export.

Android hardware back navigation unwinds cross-section links back to the originating tab/section and then Home. Secure local profile storage uses `expo-secure-store`; public catalogue responses and exact-fingerprint last-verified APS responses cache in `AsyncStorage` with stale/offline warnings. Changing marks offline never invents a fresh institutional APS score.

## Install and type-check

Requirements: **Node.js 24** recommended (Expo SDK 58 requires Node `^22.13.0 || ^24.3.0 || >=26`). Following the repository convention, `mobile/package-lock.json` is gitignored and mobile dependencies install into the `shared` + `app` workspace with `npm install --prefix mobile`.

```bash
# From the repository root:
node scripts/generate-mobile-icons.mjs   # writes mobile/app/assets/icon.png and adaptive-icon.png
npm install --prefix mobile
npm run typecheck:mobile                 # strict tsc --noEmit on shared and mobile/app
```

## Run in Expo

Set `EXPO_PUBLIC_API_URL` to your deployed `server/` origin (Android emulator uses `http://10.0.2.2:8787` to reach host localhost; physical devices need your LAN IP or an HTTPS server URL):

```bash
# Repository root terminal: build snapshot and start API (port 8787)
# npm run build:server-snapshot && PORT=8787 ALLOWED_ORIGINS=http://localhost:3000 node server/index.mjs

cd mobile/app && EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
```

Without `EXPO_PUBLIC_API_URL`, the app still opens cleanly with a visible local/offline notice, the bundled 26-university name list, private profile editing, shortlist/tracker storage and the offline Guide fallback; it never invents programme, TVET or career catalogue rows.

## Verify native JS/Hermes bundles without signing credentials

```bash
cd mobile/app
EXPO_PUBLIC_API_URL=https://your-api-domain npx expo export --platform android --output-dir /tmp/expo-android
EXPO_PUBLIC_API_URL=https://your-api-domain npx expo export --platform ios --output-dir /tmp/expo-ios
```

Strict TypeScript checks and Metro Hermes exports for **both Android and iOS** pass on Node 24. The deterministic brand icon generator writes one icon set into `mobile/app/assets/` and is verified by `scripts/test-mobile-core.mjs`.

## Privacy, offline and API contract

- Private profile, shortlist/tracker stages and personal reminders live in `expo-secure-store` (Keychain / Keystore-backed on device). Public catalogue responses cache in `AsyncStorage` with request timeouts and visible offline/out-of-date warnings. A separate storage-warning flag is used when secure persistence is unavailable (for example in web previews) so it never overwrites action feedback.
- Institutional APS requests send `{ uniId, profile: { grade, subjects: [{ subject, mark }] } }` to `POST /api/v1/aps`. Only `status === "estimated"` displays a numeric score; `incomplete`, `pending-unverified`, `review-required` and `invalid` never display a score. Offline cached results are only shown for the exact matching profile fingerprint and university and are labelled cached.
- Public endpoints consumed by the unified app: `GET /api/v1/universities`, `/api/v1/programmes` (supports `q`, `uni`, `province`, `page`, `limit`), `/api/v1/tvet-colleges` (supports `q`, `province`), `/api/v1/tvet` (supports `q`, `status`, `province`; defaults to `status=non-discovery`), `/api/v1/careers` and `GET /api/health`.
- Guide requests use `POST /api/guide` with `consentToUseMarks` (default `false`) and empty `subjects` when consent is off, and render `{ text, mode, sources }` with official source links.

## Store submission (owner steps)

One app means **one Google Play listing** and **one App Store Connect app record** for `com.bokamoso.app`, built from **one Expo/EAS project ID** initialized inside `mobile/app`. Follow `docs/RELEASE_AND_QA_MANUAL.md`. Signing `.aab` / `.ipa` files, EAS project creation on your Expo account, physical-device testing and store review require the owner's Expo/EAS, Apple Developer and Google Play accounts.
