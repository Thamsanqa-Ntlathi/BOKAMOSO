# ADR-004: Two distinct BOKAMOSO mobile applications

**Status:** Accepted (30 December 2026). Supersedes the one-app direction in ADR-003 and updates ADR-002.

## Context

The product owner explicitly asked for two different mobile apps. A single app with five tabs did not meet that product requirement. The product needs a discovery-oriented experience and a separate application-preparation experience, without duplicating the APS engine or verified admissions catalogue.

## Decision

Maintain two separately installable Expo applications in the `mobile/` npm workspace, sharing domain code and the same backend:

| | BOKAMOSO Explorer | BOKAMOSO Planner |
|---|---|---|
| Project path | `mobile/explorer` | `mobile/planner` |
| Android package | `com.bokamoso.explorer` | `com.bokamoso.planner` |
| iOS bundle ID | `com.bokamoso.explorer` | `com.bokamoso.planner` |
| URL scheme | `bokamoso-explorer` | `bokamoso-planner` |
| Main tabs | Explore, Saved ideas, Guide, Profile | Home, Explore, My Plan, Guide, Profile |
| Main job | Explore careers, CAPS subjects, universities, TVET routes and save discoveries | Enter marks, request verified APS, compare programmes and organise personal application preparation |

- `mobile/shared/src/core.ts` and `mobile/shared/src/plannerCore.ts` remain the single shared source for data types, validation, offline/cache helpers, recommendation logic and Planner domain operations.
- `mobile/shared/src/unifiedApp.tsx` exports the reusable `BokamosoMobileApp` UI shell with explicit `mode="explorer"` / `mode="planner"` navigation and content rules. The shared component name refers to a shared implementation, not one shared store app.
- Explorer does not show the My Plan marks/APS workspace or a score-check action. Where an item needs an APS calculation, it directs the learner to Planner. Saved ideas remain available in Explorer without creating a planner mark profile.
- Planner owns mark entry, server-verified institution APS, national NSC estimation, comparison, application-stage tracking, deadlines, reminders and report export.
- The apps have independent native application IDs, app icons, SecureStore and AsyncStorage namespaces. Their data is not synchronised between apps or devices.
- Both apps use the same public catalogue endpoints and optional Guide endpoint. The Guide's mark/profile consent stays off by default. AI provider credentials remain server-only.

## Quality gates

- Mobile workspace strict TypeScript check covers the shared library and both Expo app projects.
- `scripts/test-mobile-core.mjs` asserts the two bundle/package IDs are distinct, the correct app-specific tab sets are configured, each app has different icon artwork and neither client contains server secrets.
- Hosted CI exports Android and iOS Hermes bundles for **both** apps and applies the high/critical mobile dependency audit.
- Manual owner testing must cover both install identities, SecureStore persistence per app, navigation, offline fallback and app-to-app separation.

## Release constraints

Each project requires its own EAS project ID and its own Play Store / App Store record. The signed Android `.aab`, signed iOS `.ipa`, Apple Developer account, Google Play developer account, real-device review and store approval require owner-controlled external credentials and are not created by GitHub CI. The two apps are separate products but are not different backends or different admissions formula implementations.
