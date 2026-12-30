# BOKAMOSO mobile applications (Expo SDK 58)

BOKAMOSO has **two distinct native applications** for Android and iOS. They share one verified-data API and a common tested TypeScript codebase, but use different application identities, navigation and purpose.

| | BOKAMOSO Explorer | BOKAMOSO Planner |
|---|---|---|
| Audience | Grades 8–11 learners and school leavers exploring possibilities | Grade 11/12 learners and matriculants actively planning applications |
| Main purpose | Discover careers, subjects, public universities and TVET routes | Enter marks, calculate verified APS, compare programmes and organise applications |
| Main navigation | Explore · Saved ideas · Guide · Profile | Home · Explore · My Plan · Guide · Profile |
| Android package | `com.bokamoso.explorer` | `com.bokamoso.planner` |
| iOS bundle ID | `com.bokamoso.explorer` | `com.bokamoso.planner` |
| URL scheme | `bokamoso-explorer` | `bokamoso-planner` |
| Expo project | `mobile/explorer` | `mobile/planner` |

The applications use a shared component and domain layer under `mobile/shared`; they do not duplicate the APS calculation engine or programme catalogue. They are two installable apps with independent store identities and app data storage.

## 1. BOKAMOSO Explorer

Explorer is for discovery, not marks-based admission calculations. It provides career matching and pathways, public university and programme discovery, TVET colleges and programme listings, CAPS subject exploration, locally saved ideas and a consent-aware Guide. Its course cards direct learners to BOKAMOSO Planner for marks-based APS checks. Explorer does not show the My Plan marks/APS interface.

## 2. BOKAMOSO Planner

Planner is the application-preparation workspace. It provides private marks entry, institution-specific server-verified APS, counted/excluded subject explanations, review flags, national NSC pattern estimation, programme shortlist, up-to-four comparison, seven-stage personal application tracker, deadline classification, personal reminders, export and the Guide. It does not submit applications automatically.

## Privacy and terms

Both apps link to the public [Privacy](https://thamsanqa-ntlathi.github.io/BOKAMOSO/privacy.html) and [Terms of use](https://thamsanqa-ntlathi.github.io/BOKAMOSO/terms.html) release-draft pages. The policies remain drafts until the operating organisation supplies its legal identity, privacy contact/Information Officer, hosting and processor details, and completes South African legal/privacy review.

## Shared technical boundaries

- Both applications call the same read-only `/api/v1/*` catalogue endpoints and optional `/api/guide` service.
- Both keep private profile information on the device using `expo-secure-store`; public catalogue responses are cached separately in AsyncStorage.
- The Guide consent control defaults off. Marks/profile data should only be transmitted when the learner deliberately enables the consent control.
- AI provider credentials stay on the server and must never be placed in an `EXPO_PUBLIC_*` variable or app bundle.
- Explorer and Planner have distinct package IDs and app-local storage. Profiles and saved ideas do not automatically synchronise between the two apps or across devices.
- GitHub Pages hosts only the website. The Guide API needs separate HTTPS hosting and server-only secrets.

## Install and type-check

Requirements: Node.js 24 (Expo SDK 58 requires Node `^22.13.0 || ^24.3.0 || >=26`). From the repository root:

```bash
npm install --prefix mobile
npm run typecheck:mobile
```

The workspace's postinstall script generates separate icon and adaptive-icon assets for Explorer and Planner.

## Run either app locally

Set `EXPO_PUBLIC_API_URL` to the deployed BOKAMOSO API origin. For local Android emulator development, `http://10.0.2.2:8787` reaches the host machine's localhost.

```bash
# Explorer
cd mobile/explorer
EXPO_PUBLIC_API_URL=https://your-api-domain npx expo start

# Planner (in a second terminal)
cd mobile/planner
EXPO_PUBLIC_API_URL=https://your-api-domain npx expo start
```

Without an API URL both apps open in clearly labelled local/offline mode; they do not invent catalogue records or fresh institutional APS scores.

## Verify Android and iOS bundles without signing credentials

```bash
cd mobile/explorer
npx expo export --platform android --platform ios --output-dir /tmp/bokamoso-explorer

cd ../planner
npx expo export --platform android --platform ios --output-dir /tmp/bokamoso-planner
```

The exact-head CI run is configured to type-check the shared library and both apps, and export Android/iOS Hermes bundles for each app. Bundle export is not a signed store release.

## EAS build and store submission

Run `eas init` separately in `mobile/explorer` and `mobile/planner` using the owner's Expo account, creating a distinct EAS project for each. Then create internal preview builds before production builds. iOS device distribution requires Apple Developer credentials; Android Play release requires a Google Play developer account.

A signed `.aab` and signed iOS `.ipa`, real-device review, TestFlight/Play testing and store approval are external owner-controlled steps. They are not fabricated by this repository or CI.
