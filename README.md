# BOKAMOSO

BOKAMOSO is a South African post-school planning tool that helps learners explore public universities and TVET colleges, estimate institution-specific APS scores where the method is verified, compare course pathways, and prepare for applications.

> **Important:** BOKAMOSO is a planning aid, not an admissions authority. Always confirm programme availability, entry requirements, campus, intake, deadlines and fees with the institution's current official material. A calculator result is not an admission offer.

## Current project coverage

The current development branch contains:

| Area | Current repository state |
|---|---|
| Public university directory | 26 institutions |
| Public TVET directory | 50 colleges |
| Configured university APS methods | 24 of 26; MUT and UMP remain pending for general calculations |
| University course catalogue | 102 programme records across 11 universities |
| Course records needing further verification | 29 |
| TVET programme catalogue | 1,927 source-linked listings across 27 colleges |
| TVET listing types | 1,086 NC(V), 660 NATED and 181 occupational listings |
| Exact programme/intake application schemas | 0 verified |
| Portal submission integrations | 0 |

The 1,927 TVET records are source-linked catalogue listings across 27 colleges (1,086 NC(V), 660 NATED and 181 occupational records). Every record remains marked with `intakeStatus: 'not_confirmed'`; they do not establish a current open intake, available seats or learner eligibility. Directory coverage of all 50 colleges does not mean programme coverage of all 50; 23 colleges still have no programme-level records in this catalogue.

## Main features in the development branch

- Learner profile and subject-mark entry.
- Institution-aware APS calculations, with general scoring withheld where the official rule is unresolved.
- Course discovery and subject/APS matching safeguards.
- Public university and TVET college directories.
- Source-linked TVET programme explorer for colleges with catalogue records, including visible teach-out caveats for legacy qualifications.
- Programme shortlist and local application-preparation drafts.
- Application workflow domain models with version-bound learner approval and evidence-gated status changes.
- UCT 2027 FPS/WPS and MBChB minimum-screening components. These are limited to the published 2027 criteria and must not be treated as a current application or admission prediction.

## Learner Guide: current capability and AI boundary

The in-app learner Guide is currently a deterministic, rule-based assistant in `src/lib/chat.ts`, not a connected large-language-model service. It can respond to recognised topics and use the learner's locally entered marks for selected comparisons, but it does not perform live web research, verify a new prospectus during a chat, or understand every free-form question. A successful build does not change that capability boundary.

Recent safeguards make the Guide distinguish published minimums met, close matches and incomplete programme/source checks. Those categories are planning signals only; they are not admission decisions. Some advice branches still contain fixed APS/NBT explanations and must be audited against current official rules before being treated as authoritative.

A real AI upgrade must run through a server-side endpoint, never a browser-exposed provider key. The endpoint should retrieve only relevant verified programme records, include source URLs and verification dates in its context, require the model to state when evidence is missing, and return structured claims with citations. It should not infer an open intake, admission chance, deadline, fee or funding outcome from an old catalogue row. Provider credentials, rate limits, logging, retention, consent and abuse controls must be designed before enabling it for learners. See `docs/LEARNER_GUIDE_AI_UPGRADE.md` for the implementation boundary.

## Application automation: current limits

The application workspace currently saves preparation drafts locally in the browser. It is not a secure learner account or cloud-synchronised application service.

No exact programme/intake application schemas have been verified yet. The app therefore does not claim to know the complete institutional form fields, conditional document requirements, fees or deadlines. It does not log into university/TVET portals, upload documents, process payments or submit applications.

Do not enter identity numbers, passwords, banking details or copies of sensitive documents into preparation notes.

## Data integrity and validation

Run the repository checks before proposing a release:

```bash
npm install
npm run validate:data
npm run lint
npm run build
```

- `validate:data` checks the 26-university and 50-college directories and the TVET programme catalogue.
- `lint` runs ESLint.
- `build` runs TypeScript project checks and creates the Vite production build.

A successful build confirms code compiles; it does not verify every admission rule, prove browser usability, or confirm that a live deployment contains the latest branch.

## Development and release status

Work is being developed in review branches and pull requests. The APS accuracy work and application-automation foundation must be reviewed and merged before they can be treated as part of the production branch. Do not assume a branch commit is live on the public website.

See:
- `docs/application-automation-phase-0-audit.md` — application workflow baseline and safety constraints.
- `docs/competitive-audit-2026-12-06.md` — product landscape review.
- `APS_AUDIT.md` — APS verification decisions and source notes.

## Project completion definition

BOKAMOSO should not be described as fully complete until all of the following are true:

1. APS methods and programme-specific rules are supported by current official sources, with unresolved cases clearly withheld.
2. University and TVET programme coverage is expanded and verified against exact qualifications, campuses and intakes.
3. Application schemas are populated only from official institutional sources and pass validation.
4. Application preparation, learner review and any approved submission pathway are tested end-to-end.
5. Automated data, lint, type-check and production-build checks pass on the release commit.
6. Browser/accessibility checks are completed and the intended release is deployed and smoke-tested.
7. Learner privacy, consent, document handling, account security and recovery are reviewed before collecting sensitive data.

Until these gates are met, the project is a working development build with clearly identified incomplete areas—not a finished nationwide application-submission platform.
