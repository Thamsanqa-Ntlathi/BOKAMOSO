# ADR-002: Two distinct mobile applications on one verified backend

**Status:** The two-app direction is re-adopted in part by [ADR-004](adr-004-two-distinct-mobile-applications.md) on 30 December 2026; ADR-004 is the current implementation decision and updates the tab split.

## Product distinction

| | **Bokamoso Explorer** (`com.bokamoso.explorer`) | **Bokamoso Planner** (`com.bokamoso.planner`) |
|---|---|---|
| Primary audience | Grades 8–11 learners and undecided school leavers exploring possibilities | Grade 12 learners and matriculants actively preparing applications |
| Primary question | “What careers and study routes might suit me?” | “What are my scored options, minimums, deadlines and next application steps?” |
| Core screens | Interests & careers; university/TVET discovery; saved ideas; Guide | Marks & local profile; server-verified APS; university/TVET discovery; shortlist, comparison and Guide |
| APS policy | Does not foreground an APS calculator; explains subjects and pathways | Calls `/api/v1/aps`, which runs the same tested TypeScript engine as the web app |
| Brand / identity | Teal-led discovery experience | Indigo-led application workspace |

## Shared principles

- Both applications consume `/api/v1/*` and `/api/guide` rather than bundling competing programme catalogues or admission formulas.
- Public discovery responses are cached in AsyncStorage for offline reading and explicitly marked stale/offline when used. Learner marks and saved shortlists are stored in `expo-secure-store` (iOS Keychain / Android Keystore-backed storage). No large catalogue is written to SecureStore.
- The only environment value bundled into the apps is `EXPO_PUBLIC_API_URL` (public server URL). AI provider keys never appear in mobile environment variables or code.
- Consent to send marks to the Guide is off by default. Secure local persistence does not imply cloud account sync.
- Release signing, Google Play Console and App Store Connect accounts, store review and real-device TestFlight/Play-track testing require owner-controlled external credentials and physical devices. `eas.json` and submission checklists are provided, but no fake store-release claim is made.

## Offline and error contract

1. Public GET responses carry timeouts and fall back to the last cached response with a visible offline notice.
2. First launch offline shows bundled institution choices and a clear message to connect for current programme listings rather than an empty, broken screen.
3. New APS calculations require the verified server engine; when offline, a previously cached summary is shown only for the exact same profile fingerprint and labelled as cached. Otherwise no score is invented.
4. Server error, malformed JSON, unknown university and non-200 responses never produce an eligibility claim.
