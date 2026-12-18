# BOKAMOSO — Product delivery plan

Status date: 18 December 2026  
Working branch: `product/website-first-delivery`  
Baseline commit: `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`

## Product outcome

Build a dependable South African post-school planning service for Grade 11 and Grade 12 learners. The product has three independently deliverable channels:

1. **Website** — a responsive browser product.
2. **Android app** — its own native Android application and release artifact.
3. **iOS app** — its own native iOS application and release artifact.

The Android and iOS apps are two different apps, not one web app wrapped twice, not a single cross-platform binary, and not merely responsive website shortcuts. Each has its own native project, UI implementation, platform behavior, build, test suite, signing, and store submission. They may share a backend, API contracts, admissions source data, product requirements, design tokens, and common test vectors. Shared services must not erase platform-specific product quality.

## Repository facts checked on 18 December 2026

- The default branch is `main`; its latest commit at the time of the baseline check was `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`.
- The main-branch README is still the generic React/Vite starter README. Its appended directory section says eight APS methods active and eighteen pending, and warns that course explorer entries are discovery prompts rather than verified institution-specific offerings. Treat the README as stale documentation, not a reliable live coverage dashboard.
- The admissions development branch `development/aps-accuracy-and-tvet-programmes` is a separate, substantially advanced line. Its reported recent head had passing validation/lint/TypeScript/build checks, but its large divergence must be reconciled file-by-file; do not merge it wholesale based on commit count.
- Six open pull requests were observed in the repository during the baseline review. They include overlapping admissions and application-automation work; each must be reviewed against current branch heads before integration decisions.
- The main-branch `package.json` identifies a React 19, TypeScript and Vite web application. It has web build/lint scripts, but no native Android or iOS project or native build scripts in the package manifest.
- The previously reviewed learner profile hook on the admissions development branch stores the profile in browser `localStorage`. This is device-local persistence, not secure account storage, encrypted server persistence, or cross-device sync.
- No verified native Android or native iOS build, signed install artifact, physical-device test, or store submission is established by this baseline.
- A request to `.github/workflows/ci.yml` on `main` returned 404 during this review; the development branch contains a different CI workflow. Confirm workflows branch-by-branch rather than assuming that the development workflow protects `main`.

## Delivery gates

### Gate 0 — One trustworthy integration baseline

1. Reconcile `main`, the admissions development branch, and open PRs using commit ancestry, changed-file inventories, overlapping file ownership, and exact-head CI.
2. Select one integration route; avoid parallel, contradictory sources of truth.
3. Generate APS, university-programme, and TVET coverage figures from actual structured records and explicit verification states. Remove manually copied, conflicting counts.
4. Confirm which exact commit is deployed and add a production smoke test.
5. Add CI protection for the selected integration branch and pull requests.

**Pass condition:** documented integration branch, clear owners for overlapping changes, generated data counts, exact-head CI green, and deployment SHA known.

### Gate 1 — Website learner journey

1. Grade 11 and Grade 12 profiles, subject/mark entry, helpful validation, and clear estimate labeling.
2. Institution selection and institution-specific APS/AP calculations. Unverified methods stay unavailable for eligibility decisions.
3. Programme matching that checks the score, subject prerequisites, qualification type, year, campus, and source freshness separately.
4. Results explain why a route is a match, near match, review-only, or not currently supported.
5. Alternatives and TVET pathways when the chosen programme is not suitable.
6. Save, edit, reset, and restore learner work. Clearly explain whether data stays on the device or is synced to an account.
7. Responsive accessible layouts plus loading, empty, error, and offline states.
8. Student-friendly guidance that explains options without presenting an algorithmic result as an admission offer.

**Pass condition:** end-to-end browser scenarios pass at desktop and mobile viewport sizes, including incomplete marks, invalid marks, unknown methods, conflicting sources, and unavailable programmes.

### Gate 2 — Admissions correctness

- Every enabled APS method has official evidence, applicable academic year, subject selection, Life Orientation treatment, score boundaries, and regression tests.
- Programme prerequisites are evaluated independently of the general institutional score.
- Historical, undated, conflicting, and unverified requirements are visibly labelled and excluded from confirmed eligibility.
- Grade 11 scores are clearly estimates based on current marks, never final NSC results.
- No score is presented as a guarantee of admission.

**Pass condition:** the admissions source audit and regression tests pass; unresolved methods remain disabled.

### Gate 3 — Independent native Android application

Build a standalone Android app, with a native project under `apps/android/` (or a separately maintained repository if the team chooses that boundary). Preferred native direction: Kotlin + Jetpack Compose, subject to a small technical spike.

Required work:
- Native Android navigation, screens, accessibility, keyboard behavior, and adaptive layouts.
- Android-specific secure storage for any locally retained sensitive profile data.
- API integration against the same documented admissions and programme services as the website and iOS app.
- Deliberate offline behavior and clear data freshness indicators.
- Unit, UI, integration, and physical-device tests.
- Independent versioning, signing, release configuration, and Play Store submission.

**Pass condition:** independently installable signed Android build, reproducible build instructions, and a passing device test report. This is not satisfied by a PWA or a WebView wrapper.

### Gate 4 — Independent native iOS application

Build a separate standalone iOS app, with a native project under `apps/ios/` (or a separately maintained repository if the team chooses that boundary). Preferred native direction: Swift + SwiftUI, subject to a small technical spike.

Required work:
- Native iOS navigation, screens, accessibility, safe-area, keyboard, and device behavior.
- iOS Keychain and platform-appropriate storage for any locally retained sensitive profile data.
- API integration against the same documented admissions and programme services as the website and Android app.
- Deliberate offline behavior and clear data freshness indicators.
- Unit, UI, integration, and physical-device tests.
- Independent versioning, signing, release configuration, and App Store submission.

**Pass condition:** independently installable signed iOS test build, reproducible build instructions, and a passing device test report. This is not satisfied by a PWA or a WebView wrapper.

### Shared platform foundation — API, data and calculation contracts

The three clients should use one authoritative source of admissions data and consistent rules. Before implementing client-specific admissions logic:
- Define versioned API contracts for learner profiles, institutions, programme requirements, score calculations, source evidence, and result explanations.
- Decide which operations require a server and which need offline/local support.
- Keep the same official-source evidence and academic-year metadata across all channels.
- Maintain shared, language-neutral APS test vectors covering boundary marks, subject selection, Life Orientation, bonuses, and pending methods. Run equivalent tests in each client or against the authoritative calculation service.
- Use `docs/product/aps-calculation-contract-v1.md` as the current transport-neutral v1 draft and `contracts/aps/aps-test-vectors.json` as the initial common fixtures. This is not yet a deployed HTTP API.
- Never allow separate clients to silently drift into different eligibility rules.

### Gate 5 — Security, privacy and release

Security/privacy review, data minimization, access control, retention/deletion behavior, API abuse protection, accessibility audit, performance checks, error monitoring, backups/recovery for server data, production smoke tests, support information, rollback plan, and human-approved release checklist.

**Pass condition:** all release blockers closed independently for website, Android, and iOS.

## Non-negotiable student safeguards

- Never invent an APS formula, subject prerequisite, programme, campus, intake, or deadline.
- Never equate a general APS score with admission or an offer.
- Never claim an institutional application has been submitted unless the institution confirms it.
- Collect the minimum learner data required and explain where it is stored.
- AI guidance may explain verified rules but may not override them.
- Every displayed admission requirement must carry provenance, academic year, and verification status.
- Keep learners in control: clear explanations, no shame-based language, and no pressure to share unnecessary personal information.

## Immediate execution order

1. Complete Gate 0: reconcile branch/PR divergence and establish trustworthy CI.
2. Complete and browser-test the website learner journey before expanding catalogue volume.
3. Define the shared API and admissions test contracts.
4. Build and test the standalone Android app.
5. Build and test the standalone iOS app.
6. Complete independent release gates for each product channel.

This is a delivery baseline, not a claim that any gate has passed or that either native app has been implemented.

## Contract and cross-client test foundation — 18 December 2026

- Drafted the transport-neutral APS calculation contract v1 at `docs/product/aps-calculation-contract-v1.md`. It defines request fields, readiness states, the rule that blocked scores serialize as null, official-source evidence, and the separation between institution APS and programme eligibility.
- Added portable 2027 UP and NWU calculation vectors at `contracts/aps/aps-test-vectors.json`. The root website's Node regression suite reads the same JSON fixture and asserts the totals, counted points, and excluded subjects against the TypeScript calculators.
- This is a contract and regression-test foundation only. There is no backend endpoint or native Android/iOS application yet.


## Production HTTP smoke gate — 18 December 2026

The root CI workflow now starts Vite's production preview after the build and runs `npm run smoke:web`. The smoke test confirms HTTP 200 for the production HTML, bundled JavaScript and stylesheet, PWA manifest, all declared manifest icons, and the service worker, and checks key HTML/manifest markers. The exact-head run #268 passed this gate. This increases confidence in the built artifact's static delivery but does not replace real browser interaction, responsive/mobile acceptance, or a post-deployment check against GitHub Pages.


### Dependency security gate — completed 18 December 2026

- Production dependency audit: zero findings after patching Lodash to 4.18.1 and Zod to 4.6.7.
- Full dependency tree: zero low, moderate, high and critical findings after updating the TypeScript ESLint toolchain to 8.76.0 and applying semver-compatible lockfile fixes without a force upgrade.
- Exact PR head `38bc11f16aa538447661b2f936c651ee58def5eb`: push run #297 and pull-request run #298 passed; 49/49 tests, lint, type-check/build, production HTTP smoke and both dependency audits passed.
- Temporary one-time remediation workflows were removed; the ongoing quality workflow retains production and full-tree audit reporting.
- Keep the audit gate active because dependency advisory databases change over time.
