# ADR 001: Separate native Android and iOS applications

- **Status:** Accepted as the product direction; implementation pending
- **Date:** 18 December 2026
- **Branch:** `product/website-first-delivery`

## Context

BOKAMOSO's product promise includes a website and two mobile apps. The mobile requirement is specifically two different applications: one Android app and one iOS app. A single responsive website, PWA, WebView, or shared cross-platform binary does not meet that requirement.

The existing repository's main branch is a React/TypeScript/Vite web application. Its package manifest does not establish a native Android or iOS project. Therefore, simply adding a mobile wrapper would create a misleading impression of delivery without meeting the native-app requirement.

At the same time, separate native clients must not implement admissions rules independently without controls: APS and programme eligibility could drift and give learners different answers on different devices.

## Decision

Maintain three client experiences:
- Web client: existing React/TypeScript/Vite application.
- Android client: independent native Android application, preferred implementation Kotlin + Jetpack Compose.
- iOS client: independent native iOS application, preferred implementation Swift + SwiftUI.

Android and iOS must have distinct native source projects, navigation and UI layers, platform storage integrations, CI build jobs, test suites, version numbers, signing configurations, and distributable artifacts.

They may share:
- A versioned backend API and domain contract.
- Official institutional/programme source records and their verification metadata.
- Design principles, content guidelines, and design tokens where appropriate.
- Language-neutral calculation test vectors and acceptance scenarios.
- Authentication and account services, provided the security design is reviewed.

Sharing a service or contract does not make them one app. Platform-specific usability and testing remain mandatory.

## Proposed repository boundaries

Preferred monorepo layout, subject to the integration review:
```text
apps/
  web/                 # migrate current Vite client here only in a separate reviewed change
  android/             # native Kotlin / Jetpack Compose project
  ios/                 # native Swift / SwiftUI project
services/
  admissions-api/      # authoritative admissions and programme API
contracts/
  openapi/              # versioned API schema
  admissions-vectors/   # portable score/prerequisite test fixtures
docs/
  admissions/           # official source audit and verification register
  product/              # product requirements and architecture decisions
```

Do not move the existing source tree into `apps/web/` as part of the initial architecture-document change. First establish CI, deploy path, and branch ownership; then perform any monorepo restructuring as its own tested PR. A split-repository arrangement is also acceptable if ownership, API contracts, and CI are explicit.

## Data and calculation ownership

1. Official programme records carry institution, programme identifier, qualification, campus where known, academic year, official source URL, last-checked date, and verification state.
2. An institution-specific APS method must identify eligible subjects, number of subjects, subject selection logic, Life Orientation handling, achievement bands, bonus rules, exceptions, and source evidence.
3. The shared calculation contract must represent a result as one of: confirmed calculation, incomplete input, unsupported/unverified method, or review-required source conflict. Do not collapse these states into a numeric score alone.
4. The API is the source of truth for current admission data. Clients may cache data only with a visible freshness timestamp and a safe invalidation/version policy.
5. Offline calculation is permitted only where the client has a versioned, verified rule set and can identify its academic year. Otherwise show a clear offline limitation rather than using stale or guessed rules.
6. Maintain common fixtures for all score-band boundaries and programme prerequisite combinations. Android and iOS tests must consume the same fixtures. Web tests should do the same.
7. A learner match is informational and not an admission offer. The result UI must explain missing or unverified requirements.

## Security and privacy constraints

- Treat school marks, learner profiles, and any identity details as personal information.
- Use platform-appropriate secure storage for local credentials/tokens (Android Keystore-backed storage; iOS Keychain).
- Do not store authentication secrets in plain preferences or web localStorage.
- Minimize personal data; do not require full legal name or date of birth merely to calculate an APS.
- Use TLS for all API traffic, enforce server-side authorization, and avoid logging learner marks or credentials.
- Document retention, export, correction, and deletion behavior before introducing cloud profiles.
- AI guidance must receive only the data needed for the current interaction and must not override structured admissions rules.

## Build and release separation

Android CI should independently run formatting/static checks, unit tests, Compose UI tests, API contract tests, and produce a signed artifact only in a protected release workflow.

iOS CI should independently run Swift formatting/static checks, unit tests, SwiftUI UI tests, API contract tests, and produce a signed artifact only in a protected release workflow.

Store submission is not automatic merely because CI succeeds. It requires a verified developer account, signing assets, store metadata, privacy disclosures, device testing, and explicit release approval.

## Alternatives considered

### Capacitor / WebView wrapper

Rejected as the implementation target. It may be useful for a temporary prototype, but would not satisfy the stated requirement for two distinct native applications and independent platform behavior.

### React Native / single cross-platform client

Not selected for this requirement. It can create separate Android and iOS binaries, but the product direction is explicitly independent native Android and iOS applications rather than one shared UI codebase. Reconsider only if the product owner changes that requirement.

### Separate native clients with duplicated admissions rules

Rejected. It risks inconsistent scores and recommendations. Rules must be driven by the shared contract, service, and common test vectors.

## Consequences

Positive:
- Each app can follow platform conventions and deliver native accessibility, navigation, storage, and lifecycle behavior.
- Android and iOS releases can be tested and shipped independently.
- A shared service/data contract keeps admission evidence consistent across website and mobile channels.

Costs:
- More implementation and maintenance work than a hybrid wrapper.
- Separate native development expertise and build/signing infrastructure are required.
- API design, compatibility, authentication, privacy, and offline synchronization become explicit workstreams.

## Acceptance checklist

- [ ] Android source project exists and builds independently.
- [ ] iOS source project exists and builds independently.
- [ ] Android and iOS are not WebView wrappers of the website.
- [ ] Each app has platform-specific navigation and accessible UI.
- [ ] Both apps consume the same versioned admissions API/contract.
- [ ] Both apps run the shared APS and eligibility test vectors.
- [ ] Offline behavior and cached-data freshness are documented and tested.
- [ ] Secure local storage and account/session handling are reviewed.
- [ ] Physical-device tests pass on supported Android and iOS devices.
- [ ] Separate signed release artifacts and store checklists exist.

No implementation item above is marked complete by this ADR.