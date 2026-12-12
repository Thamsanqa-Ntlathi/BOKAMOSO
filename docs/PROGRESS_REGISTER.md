# BOKAMOSO Progress Register

Last repository inspection: 12 December 2026 (Africa/Johannesburg)  
Working branch: `application-automation-foundation`  
Audited head before this register refresh: `01e809118acaf00b1c4dd545c8e26c13c969ce4d`  
Production branch: `main`  
PR #1 — [APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1): open, draft, unmerged.  
PR #2 — [Application automation foundation](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/2): open, draft, unmerged and undeployed.

## Verified repository coverage

| Area | Current checked state | Limitation |
|---|---:|---|
| Public universities | 26 | Directory complete; programme-level admission requirements incomplete |
| Public TVET colleges | 50 | Directory complete; programme-level coverage partial |
| General university APS methods | 24 configured; 2 pending | MUT and UMP general scores intentionally withheld |
| University course catalogue | 102 records across 11 universities | Indicative discovery catalogue, not a completed verified national registry |
| University course records held for verification | 29 | Must remain incomplete until exact programme evidence is sufficient |
| TVET programme catalogue | 1,801 listings across 22 colleges | 28 colleges have no programme-level rows in the catalogue |
| TVET NC(V) listings | 984 | Published programme rows; intake unconfirmed |
| TVET NATED listings | 644 | Published programme rows; some are historical/phase-out records with caveats |
| TVET occupational listings | 173 | Published programme rows; only source-backed campus/level rows added |
| Exact programme/intake application schemas | 0 verified | Registry intentionally empty pending exact official field/document rules |
| Portal submission integrations | 0 | Not implemented |

All TVET listings retain `intakeStatus: 'not_confirmed'`. The catalogue is not a vacancy list, open-intake confirmation, learner-eligibility result or admission offer.

## Recent completed work

### TVET catalogue and performance
- Expanded official-source programme coverage to 22 colleges and 1,801 rows, adding 45 King Hintsa records and 62 Ikhala records.
- Verified King Hintsa's five campuses and Ikhala's seven academic campus units. Campus/programme discrepancies are documented and visible as warnings; Ikhala's Report 191 section is explicitly described as phased out and is not presented as live intake.
- Added three Ekurhuleni East Benoni Safety in Society NC(V) rows, Levels 2–4.
- Replaced the single 778.13 kB TVET catalogue chunk with 22 college-specific lazy chunks generated at build time. The largest individual college chunk is 88.27 kB; opening a college loads only its catalogue chunk.
- Added a safety check to the generator so it fails rather than emit partial college files if it cannot parse all source rows or detects duplicate IDs.
- Added consistency checks so the README and TVET inventory cannot silently drift from actual catalogue counts.

### University programme and APS safeguards
- Added two official-source-backed MUT Management Sciences discovery records: National Diploma: Office Management & Technology and National Diploma: Public Administration.
- Both MUT records remain `needsVerification: true`; no MUT APS or eligibility result is calculated while the university-wide subject pool and Life Orientation treatment remain unresolved.
- Updated MUT and UMP notes and the APS audit. UMP's seven-subject structure is supported by the 2026 Almanac, while the Life Orientation halving rule is confined to BEd Foundation Phase and must not be generalised.
- Added per-course source URL, title and last-checked metadata and displayed those sources on programme cards.
- The university course catalogue remains indicative. The canonical source-verified institution/programme/intake registry is still empty.

### Quality assurance and workflow maintenance
- Standard data validation now runs three suites: institution directory, university course catalogue and TVET programme catalogue.
- Course validation checks unique IDs, institution references, course fields, explicit reasons for verification holds, source metadata and documentation totals.
- TVET validation checks programme row parsing, unique IDs, campus/institution references, qualification details, provenance and intake status.
- Upgraded validation and deployment workflows to Node 24 with `actions/checkout@v5` and `actions/setup-node@v5`.
- Last fully successful end-to-end national validation/lint/type-check/build at the time of this register refresh: [GitHub Actions run #499](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48968555122). It passed validation for 26 universities, 50 TVET colleges, 102 university programme records (29 held incomplete), and 1,801 TVET listings (22 colleges); lint and production build passed.

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | APS verification | 24 general methods configured; MUT and UMP pending; programme-level checks incomplete | Finish programme-specific verification, then add calculation boundary/edge-case tests before enabling either pending calculator |
| 2 | TVET programme coverage | 1,801 listings across 22 colleges | Research remaining 28 colleges from official campus/course pages and current prospectuses; reconcile NC(V), NATED phase-out and occupational levels |
| 3 | University programme requirements | 102 indicative records across 11 universities; 29 held incomplete | Expand exact source-backed programmes across the remaining universities, resolve current verification flags and populate canonical programme registry only where evidence meets the verification contract |
| 4 | Application preparation/automation | Workflow models exist; 0 verified schemas and 0 portal integrations | Verify exact programme/intake forms and documents; do not build portal submission without an institution-permitted route and explicit learner approval |
| 5 | Release quality | CI validation, lint and build pass; per-college loading implemented | Browser interaction and accessibility smoke tests, inspect dependency advisories, then request human review of PRs |

## Current limitations and release gate
- The in-app Guide remains rule-based, not a connected live-research LLM.
- Application drafts and shortlists are local browser data; there is no secure server-side account/document storage.
- No institution-specific application schema is verified, and no portal submission integration exists.
- Browser-level testing of lazy chunk loading, retry states, mobile behaviour and application shortlist flows remains outstanding.
- Dependency advisories need package-by-package review; do not run a blanket `npm audit fix`.
- Do not merge either draft PR, deploy to `main`, or describe BOKAMOSO as production-complete without user approval and evidence that all release gates passed.

## Reporting rule
Only changes since the previous checkpoint count as new. Report exact commit SHAs and CI run links, distinguish catalogue listings from confirmed intake, and never state that a build or test passed for a commit unless the exact commit has a successful run.
