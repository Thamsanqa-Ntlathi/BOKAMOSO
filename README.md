# BOKAMOSO

BOKAMOSO is a South African post-school planning project for Grade 11 and Grade 12 learners. It is intended to help learners understand study routes, compare institutions, and interpret their marks without presenting incomplete or unverified admissions information as a decision.

## Product channels

The product is planned as three separately deliverable experiences:

- **Website:** the existing React, TypeScript and Vite application in the repository root.
- **Android:** a separate native Kotlin and Jetpack Compose application.
- **iOS:** a separate native Swift and SwiftUI application.

The Android and iOS applications are product requirements, not completed implementations. The architecture decision is documented in the product ADR for separate native mobile apps. The mobile apps will share data contracts and test cases with the website, but will not be web wrappers or one cross-platform UI.

## Current website capabilities

The root website includes a learner profile and marks wizard, an institution directory, APS calculation modules, a course/career catalogue, a guide chat, and a public TVET college directory. Marks can be retained in the browser's local storage; this is not an online account or cloud backup.

The admissions safety work is deliberately conservative:

- Learner marks are checked for known CAPS subject keys, duplicates, finite values, and the 0–100 range.
- Incomplete, invalid, unverified, and review-required states are kept separate from confirmed eligibility outcomes.
- A numeric institution APS is displayed only when the learner profile is complete and the method has a secure official source record for the selected intake year.
- The UP and NWU general APS methods have been source-checked for the 2027 intake in the current delivery branch. This does not verify every programme's threshold or compulsory subjects.
- UCT and Wits remain blocked from an institution-wide numeric score until programme-specific subject-slot rules can be applied.
- Programme matches require their own dated official source metadata. Existing catalogue entries should not be treated as verified admission requirements unless the result explicitly confirms that status.

## Important limitations

This is an active development project, not a completed admissions service.

- The current catalogue does not yet have dated official verification for every programme.
- APS formulas for other institutions must be checked against their own current official prospectuses; one university's formula must never be copied to another.
- The NSC certificate-pattern estimate is separate from higher-education admission. Each institution may have its own language-of-learning and teaching requirement and programme-specific subject rules.
- Local browser storage does not provide authentication, server-side storage, cross-device sync, or account recovery.
- Native Android and native iOS projects have not yet been built.
- The production GitHub Pages workflow deploys the repository root from main. Changes on a feature branch are not live until reviewed, merged, and successfully deployed.

See the website delivery plan and baseline audit for implementation gates and outstanding work. The draft cross-client APS contract is in `docs/product/aps-calculation-contract-v1.md`; its portable 2027 regression vectors are in `contracts/aps/aps-test-vectors.json`. These define a shared interface and test data, not a deployed API.

## Run locally

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
```

## Quality checks

```bash
npm test
npm run lint
npm run build
```

The root web-quality GitHub Actions workflow runs these checks and a production HTTP smoke test on the product delivery branch and pull requests targeting main. It also audits production dependencies for high/critical findings and records a full dependency-tree advisory summary; the current lockfile was checked with zero findings across all severities on 18 December 2026. It also audits production dependencies for high/critical findings and records a full dependency-tree advisory summary; the current lockfile was checked with zero findings across all severities on 18 December 2026. To run that smoke test locally, start the production preview with `npm run preview -- --host 127.0.0.1 --port 4173` and, in another terminal, run `npm run smoke:web`. It checks the built HTML, JavaScript/CSS assets, PWA manifest, app icons and service worker; it is not a browser interaction or end-to-end test.

## Repository structure

- src/components/ — website interface and learner journey
- src/data/ — subject, institution, course and directory records
- src/lib/ — APS, profile validation, matching and guide logic
- src/hooks/ — profile state and browser persistence
- tests/ — regression tests for profile validation, APS readiness, and subject-point calculations
- docs/product/ — product decisions, delivery plan, API contract, and audit trail
- contracts/aps/ — portable APS test vectors for web, Android and iOS
- .github/workflows/ — quality checks and GitHub Pages deployment

## Admissions disclaimer

BOKAMOSO is an educational planning aid, not an admissions authority. An APS or catalogue comparison does not guarantee an offer. Always confirm the selected programme, campus, intake year, subject requirements, deadlines and selection rules using the institution's official prospectus or admissions office.
