# Bokamoso mobile applications (Expo SDK 58)

Two **separate native applications** sharing tested logic and server API contracts in `shared/`:

- **Bokamoso Explorer** (`explorer/`, `com.bokamoso.explorer`, scheme `bokamoso-explorer`) — interest-led career discovery (Grades 8–11 and undecided learners), university programme and TVET exploration, subject exploration and the Guide. It does not foreground an institutional APS calculator.
- **Bokamoso Planner** (`planner/`, `com.bokamoso.planner`, scheme `bokamoso-planner`) — Grade 12 / matriculant workspace with private marks entry, verified server-side institutional APS checks, local 7-point and national NSC reference patterns (clearly separated), shortlists, up-to-four option comparison and private PDF export.

## Install and type-check

Requirements: **Node.js 24** recommended (Expo SDK 58 requires Node `^22.13.0 || ^24.3.0 || >=26`). Following the repository's existing mobile convention, `mobile/package-lock.json` is gitignored and installed with `npm install` on Node 24; root web dependencies use `npm ci` with the committed root lockfile.

```bash
# From the repository root:
node scripts/generate-mobile-icons.mjs   # creates deterministic brand PNG icons (Node built-ins only)
npm install --prefix mobile              # runs mobile postinstall icon generation automatically
npm run typecheck:mobile                 # strict tsc --noEmit on shared, explorer and planner
```

## Run in Expo

Set `EXPO_PUBLIC_API_URL` to your deployed `server/` origin (Android emulator uses `http://10.0.2.2:8787` to reach host localhost; physical devices need your LAN IP or an HTTPS server URL):

```bash
# Repository root terminal: build snapshot and start API (port 8787)
# npm run build:server-snapshot && PORT=8787 ALLOWED_ORIGINS=http://localhost:3000 node server/index.mjs

cd mobile/explorer && EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
cd mobile/planner  && EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
```

Without `EXPO_PUBLIC_API_URL`, both apps open cleanly with a visible configuration notice, bundled 26-university list and local profile editing; they never invent catalogue records.

## Verify native JS/Hermes bundles without signing credentials

```bash
cd mobile/explorer && npx expo export --platform android --output-dir /tmp/expo-explorer
cd ../planner && npx expo export --platform android --output-dir /tmp/expo-planner
```

Both apps were compiled this way on Node 24 during the 28 December 2026 verification pass (see `docs/RELEASE_AND_QA_MANUAL.md`).

## Privacy, offline and API contract

- Private profiles and saved shortlists live in `expo-secure-store` (Keychain / Keystore-backed). Public catalogue responses cache in `AsyncStorage` with request timeouts and visible offline warnings.
- Institutional APS requests send `{ uniId, profile: { grade, subjects: [{ subject, mark }] } }` to `POST /api/v1/aps`. Only `status === "estimated"` displays a numeric score; `incomplete`, `pending-unverified`, `review-required` and `invalid` never display a score. Offline cached results are only shown for the exact matching profile fingerprint and university and are labelled cached.
- Public endpoints: `GET /api/v1/universities`, `/api/v1/programmes`, `/api/v1/tvet` (supports `status` and `province`), `/api/v1/careers` and `GET /api/health`. TVET defaults to `status=non-discovery`.
- Guide requests use `POST /api/guide` with `profile: { grade, interests, subjects }`, `history` and `consentToUseMarks` (default `false`), and render `{ text, mode, sources }` with official source links. AI keys never appear in mobile code or `EXPO_PUBLIC_*` values.

## Store submission (owner steps)

Brand icons and adaptive icons are generated deterministically into each app's `assets/` folder (verified by `scripts/test-mobile-core.mjs`), and `app.json` declares bundle identifiers, schemes, `expo-secure-store` and iOS encryption export compliance (`ITSAppUsesNonExemptEncryption: false`). Signing `.aab` / `.ipa` files and submitting to Google Play Console or App Store Connect requires the owner's Expo/EAS, Apple Developer and Google Play accounts and physical-device testing. Follow `docs/RELEASE_AND_QA_MANUAL.md`.
