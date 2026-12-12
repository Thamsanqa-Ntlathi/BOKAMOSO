# BOKAMOSO Progress Register

Last repository inspection: 12 December 2026 (Africa/Johannesburg)  
Working branch: `application-automation-foundation`  
Data snapshot inspected before this progress-register refresh: `b0a83846a5345f35623d734c4cfe3510f9d94d1d`.  
Production branch: `main`  
PR #1 — [APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1): open, draft and unmerged.  
PR #2 — [Application automation foundation](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/2): open, draft, unmerged and undeployed.

## Verified repository coverage

| Area | Current checked state | Limitation |
|---|---:|---|
| Public universities | 26 | Directory complete; programme-level admission requirements incomplete |
| Public TVET colleges | 50 | Directory complete; programme-level coverage partial |
| General university APS methods | 24 configured; 2 pending | MUT and UMP general scores intentionally withheld |
| University course catalogue | 102 records across 11 universities | Indicative discovery catalogue, not a completed verified national registry |
| University course records held for verification | 29 | Must remain incomplete until exact programme evidence is sufficient |
| TVET programme catalogue | 2,063 listings across 29 colleges | 21 colleges have no programme-level rows in the catalogue |
| TVET NC(V) listings | 1,170 | Published programme rows; intake unconfirmed |
| TVET NATED listings | 702 | Published programme rows; some are historical/phase-out records with caveats |
| TVET occupational listings | 191 | Published programme rows; only source-backed campus/level rows added |
| Exact programme/intake application schemas | 0 verified | Registry intentionally empty pending exact official field/document rules |
| Portal submission integrations | 0 | Not implemented |

All TVET listings retain `intakeStatus: 'not_confirmed'`. The catalogue is not a vacancy list, open-intake confirmation, learner-eligibility result or admission offer.

## Recent completed work

### TVET catalogue and performance
- Expanded official-source programme coverage to 29 colleges and 2,063 rows; 21 directory colleges remain without programme-level rows.
- Added 45 King Hintsa programme records and 62 Ikhala programme records with campus-specific source notes and discrepancy warnings.
- Added Maluti TVET College's eight academic campuses from its current college site and the DHET institution register.
- Verified Flavius Mareka's three active campuses and added 25 source-linked NC(V) rows across Generic Management, Office Administration, Civil & Engineering Construction, Education and Development, Transport and Logistics, Engineering & Related Design, Electrical Infrastructure & Construction, and IT Programming and Robotics. The course-to-campus discrepancies for Education and Development, dated Transport level records, and Civil programme naming are explicitly documented; Mphohadi is included as a college campus but no NC(V) rows are assigned to it pending clearer campus evidence.
- Added four Maluti occupational listings with explicit NQF level and campus mappings: Early Childhood Development (NQF 4, Main), Computer Technician (NQF 5, Kwetlisong), Bricklayer (NQF 4, Sefikeng) and Electrician (NQF 4, Kwetlisong).
- Did not infer Maluti NC(V) campus assignments from broad programme-family pages or historical mappings; exact current campus/course mapping remains outstanding. All four occupational rows remain intake-unconfirmed.
- Added 100 Orbit TVET College programme/campus/level rows from its official 2026/2027 prospectus: 48 NC(V), 42 NATED and 10 occupational. NATED engineering entries with no new enrolments from 2027 and occupational options without a clear NQF level were excluded.
- Added 36 Taletso NC(V) programme/campus/level rows from its official programme page, using only Active and New 2027 badges. Phasing-out NATED entries and QCTO occupational options without a stated NQF level were excluded.
- Motheo programme research was deliberately held at a campus/evidence review: official Motheo pages identify eight entries on the Campuses page but a nine-campus count on the Profile/homepage (including a Centre for Entrepreneurship and Rapid Incubator). The directory is marked `needs_review`. DHET's 2026 occupational list confirms Motheo as a participating provider for numerous qualifications, but it does not supply Motheo-specific campus mappings; no programme rows were inferred.
- Replaced the single 778.13 kB TVET catalogue chunk with 29 college-specific lazy chunks generated at build time. Each college's catalogue remains separate from a confirmed current intake.
- Added safety checks to the generator so it fails rather than emit partial college files if it cannot parse all source rows or detects duplicate IDs.
- Added consistency checks so README and inventory totals cannot silently drift from the actual catalogue.

### University programme and APS safeguards
- Added two official-source-backed MUT Management Sciences discovery records: National Diploma: Office Management & Technology and National Diploma: Public Administration.
- Both MUT records remain `needsVerification: true`; no MUT APS or eligibility result is calculated while the university-wide subject pool and Life Orientation treatment remain unresolved.
- Updated MUT and UMP notes and the APS audit. UMP's seven-subject structure is supported by the 2026 Almanac, while the Life Orientation halving rule is confined to BEd Foundation Phase and must not be generalised.
- Added per-course source URL, title and last-checked metadata and displayed those sources on programme cards.
- The university course catalogue remains indicative. The canonical source-verified institution/programme/intake registry is still empty.

### Quality assurance and workflow maintenance
- Standard data validation now runs three suites: institution directory (including APS method/switch-case/max/pending guards), university course catalogue and TVET programme catalogue.
- Course validation checks unique IDs, institution references, course fields, explicit reasons for verification holds, source metadata and documentation totals.
- TVET validation checks programme row parsing, unique IDs, campus/institution references, qualification details, provenance and intake status.
- Upgraded validation and deployment workflows to Node 24 with `actions/checkout@v5` and `actions/setup-node@v5`.
- Latest fully successful national-data/lint/type-check/build run before this documentation refresh: [GitHub Actions run #48984223164](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48984223164). It validated 26 universities, 50 TVET colleges, 102 university course records (29 held incomplete) and 2,063 TVET listings across 29 colleges. It passed institution/course/TVET validation, APS and course-matching regression tests, lint, TypeScript and the production build.

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | APS verification | 24 general methods configured; MUT and UMP pending; programme-level checks incomplete | Finish programme-specific verification, then add calculation boundary/edge-case tests before enabling either pending calculator |
| 2 | TVET programme coverage | 2,063 listings across 29 colleges; 21 directory entries still have no programme rows | Prioritise the 21 missing colleges using current college pages and prospectuses; preserve campus-level source evidence and NATED/NC(V) transition caveats |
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
