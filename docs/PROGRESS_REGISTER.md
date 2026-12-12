# BOKAMOSO Progress Register

Last repository inspection: 12 December 2026 (Africa/Johannesburg)  
Working branch: `application-automation-foundation`  
Latest code/data head: `f1aacb61964e9ac6af2badec9142123bbfbee9b6`. The 2,547-row / 39-college Mnambithi catalogue and its bracketed campus identifiers are in the branch; the validator regex has been corrected, and the final CI failure was a documentation count mismatch (occupational total 255, not 233). The corrected coverage documentation is committed next and its CI run will be the release check.  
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
| TVET programme catalogue | 2,547 listings across 40 colleges | 10 colleges have no programme-level rows in the catalogue |
| TVET NC(V) listings | 1,590 | Published programme rows; intake unconfirmed |
| TVET NATED listings | 702 | Published programme rows; some are historical/phase-out records with caveats |
| TVET occupational listings | 233 | Published programme rows; only source-backed campus/level rows added |
| Exact programme/intake application schemas | 0 verified | Registry intentionally empty pending exact official field/document rules |
| Portal submission integrations | 0 | Not implemented |

All TVET listings retain `intakeStatus: 'not_confirmed'`. The catalogue is not a vacancy list, open-intake confirmation, learner-eligibility result or admission offer.

## Recent completed work

### TVET catalogue and performance
- Expanded official-source programme coverage to 40 colleges and 2,547 rows; 10 directory colleges remain without programme-level rows.
- Added 45 King Hintsa programme records and 62 Ikhala programme records with campus-specific source notes and discrepancy warnings.
- Added Maluti TVET College's eight academic campuses from its current college site and the DHET institution register.
- Verified Flavius Mareka's three active campuses and added 25 source-linked NC(V) rows across Generic Management, Office Administration, Civil & Engineering Construction, Education and Development, Transport and Logistics, Engineering & Related Design, Electrical Infrastructure & Construction, and IT Programming and Robotics. The course-to-campus discrepancies for Education and Development, dated Transport level records, and Civil programme naming are explicitly documented; Mphohadi is included as a college campus but no NC(V) rows are assigned to it pending clearer campus evidence.
- Added four Maluti occupational listings with explicit NQF level and campus mappings: Early Childhood Development (NQF 4, Main), Computer Technician (NQF 5, Kwetlisong), Bricklayer (NQF 4, Sefikeng) and Electrician (NQF 4, Kwetlisong).
- Did not infer Maluti NC(V) campus assignments from broad programme-family pages or historical mappings; exact current campus/course mapping remains outstanding. All four occupational rows remain intake-unconfirmed.
- Added 100 Orbit TVET College programme/campus/level rows from its official 2026/2027 prospectus: 48 NC(V), 42 NATED and 10 occupational. NATED engineering entries with no new enrolments from 2027 and occupational options without a clear NQF level were excluded.
- Added 36 Taletso NC(V) programme/campus/level rows from its official programme page, using only Active and New 2027 badges. Phasing-out NATED entries and QCTO occupational options without a stated NQF level were excluded.
- Added 60 Vuselela TVET College campus/programme listings: 27 NC(V) rows at Levels 2–4 and 33 occupational records at NQF Levels 4/5, mapped to five official campuses. The College's live site says applications are closed; all catalogue intake flags remain unconfirmed, and learnerships are excluded rather than misclassified.
- Verified Westcol's five official campuses and added four source-linked occupational listings: Electrician NQF 4 at Carletonville and Krugersdorp West, Welder NQF 4 at Randfontein, and Chef NQF 5 at Randfontein. Ambiguous Hairdressing classification and the Fitter and Turner “NFQ” typo were held out; broader campus-by-programme coverage remains outstanding.
- Motheo programme research was deliberately held at a campus/evidence review: official Motheo pages identify eight entries on the Campuses page but a nine-campus count on the Profile/homepage (including a Centre for Entrepreneurship and Rapid Incubator). The directory is marked `needs_review`. DHET's 2026 occupational list confirms Motheo as a participating provider for numerous qualifications, but it does not supply Motheo-specific campus mappings; no programme rows were inferred.
- Replaced the single 778.13 kB TVET catalogue chunk with 31 college-specific lazy chunks generated at build time. Each college's catalogue remains separate from a confirmed current intake.
- Added safety checks to the generator so it fails rather than emit partial college files if it cannot parse all source rows or detects duplicate IDs.
- Added consistency checks so README and inventory totals cannot silently drift from the actual catalogue.

### University programme and APS safeguards
- Added two official-source-backed MUT Management Sciences discovery records: National Diploma: Office Management & Technology and National Diploma: Public Administration.
- Both MUT records remain `needsVerification: true`; no MUT APS or eligibility result is calculated while the university-wide subject pool and Life Orientation treatment remain unresolved.
- Updated MUT and UMP notes and the APS audit. UMP's seven-subject structure is supported by the 2026 Almanac, while the Life Orientation halving rule is confined to BEd Foundation Phase and must not be generalised.
- Added per-course source URL, title and last-checked metadata and displayed those sources on programme cards.
- The university course catalogue remains indicative. The canonical source-verified institution/programme/intake registry is still empty.

### Application workflow research and safeguards
- Recorded Vuselela's official application process and document-preparation requirements in `docs/application-schema-research.md`: South African and foreign applicant document groups, certification/PDF rules, and the programme-page-to-Apply-Now flow.
- The Vuselela application page currently reports applications closed. Its notification form is not treated as an application form, and no programme/intake schema was added because the active application fields and conditional upload rules cannot yet be reviewed. The verified schema registry remains at zero.

### Quality assurance and workflow maintenance
- Standard data validation now runs three suites: institution directory (including APS method/switch-case/max/pending guards), university course catalogue and TVET programme catalogue.
- Course validation checks unique IDs, institution references, course fields, explicit reasons for verification holds, source metadata and documentation totals.
- TVET validation checks programme row parsing, unique IDs, campus/institution references, qualification details, provenance and intake status.
- Upgraded validation and deployment workflows to Node 24 with `actions/checkout@v5` and `actions/setup-node@v5`.
- Latest successful application-workflow audit test run: [GitHub Actions run 49007011166](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/49007011166), passing all 10 application-workflow tests, the 7 APS tests, 3 course-matching tests, data validation, lint, TypeScript and production build on 9e6607de92c09d2e022e5b9213f3ae9434912a74. The subsequent South Cape catalogue commits are awaiting their own CI result.

### South Cape TVET College — campus and NC(V) catalogue expansion — 12 December 2026
- Verified six campus records from the College's current campus/contact pages and updated South Cape's directory status from unverified to verified.
- Added 24 NC(V) programme/campus/level records covering eight combinations: Office Administration at Beaufort West, Bitou and George; Engineering & Related Design, Electrical Infrastructure Construction and Tourism at Mossel Bay; Hospitality and Safety in Society at Oudtshoorn. Each combination is represented at NC(V) Levels 2–4.
- Programme-to-campus mapping comes from the College's individual programme pages, not the older 2020 campus pamphlet alone. The official 2027 apply page describes the general application process, but it does not confirm that each programme/campus combination will run in the next intake; all 24 rows remain intakeStatus: not_confirmed.
- National catalogue checkpoint: 2,547 listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Sixteen college directory entries still have no programme-level rows.


### Latest end-to-end validation — 12 December 2026
- The TVET validator now checks that the inventory's remaining-college names and count match the actual directory entries and programme catalogue, not just the headline programme totals.
- Latest validated head: `0b66393b9d1aa34906ee2f978dc2a8a079efe023`. GitHub Actions run [49007481226](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/49007481226) passed: 26 university/50 TVET directory validation, 102 course records with 29 held for verification, 2,547 source-linked TVET rows across 40 colleges, APS tests (7/7), matching tests (3/3), application-workflow tests (10/10), lint, TypeScript and production build. The build generated 34 college-specific lazy TVET chunks.
- South Cape's 24 new programme rows remain intake-unconfirmed; passing structural/data validation does not convert catalogue rows into confirmed live intakes.
### Elangeni TVET College — eight campuses and NC(V) catalogue — 12 December 2026
- Verified all eight college campuses against the current official campus directory and the individual campus pages; changed the college directory record from unverified to verified.
- Added 72 NC(V) programme/campus/level rows across 24 combinations: Safety in Society; Tourism; Primary Agriculture; Office Administration; Hospitality; Information Technology & Computers; Civil Engineering & Building Construction; Engineering & Related Design; Electrical Infrastructure Construction; and Finance, Economic & Accounting. Each confirmed campus/programme combination is represented at Levels 2–4.
- Programme-to-campus mapping uses the College's current NC(V) category page. All listings remain intake-unconfirmed: 2027 application adverts exist, but the public listing does not establish that every programme/campus/level combination has a place in the current intake.
- National catalogue checkpoint: 2,547 listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Fifteen college directory entries still have no programme-level rows.

### Coastal KZN TVET College — eight campuses and 63 NC(V) rows — 12 December 2026
- Verified eight named college campuses using the official campus directory and individual campus pages; changed the Coastal KZN directory record from unverified to verified.
- Added 63 NC(V) rows across 11 programmes and 21 campus/programme combinations, each at Levels 2–4. Each row links to the corresponding official programme detail page.
- Audited the separate student registration page and recorded an eligibility conflict: course pages show broad Grade 9 guidance, while registration rules specify different grade/Mathematics conditions by programme group and a possible colour-competency test for Electrical Construction. No generic eligibility rule has been added to the catalogue; automated matching must wait for programme/intake clarification.
- All new rows remain intake-unconfirmed. Catalogue evidence does not establish open 2027 places or learner eligibility.
- National catalogue checkpoint: 2,547 source-linked listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Fourteen college directory entries still have no programme-level rows.

### Esayidi TVET College — six main campuses and 36 NC(V) rows — 12 December 2026
- Verified the six main campus pages and changed Esayidi's directory record from unverified to verified. The College distinguishes these main campuses from five Community Development Centres, Sizanani Skills Centre and the Technology Centre; only the six main campuses are in the current TvetCampus schema.
- Added 36 NC(V) programme/campus/level rows across 12 combinations: Enyenyezi (Office Administration, Electrical Infrastructure Construction); Gamalakhe (Hospitality, Tourism, Primary Agriculture, Finance, Economics and Accounting); Clydesdale (Office Administration, Education and Development); uMzimkhulu (Primary Agriculture); Port Shepstone (Office Administration); and Kokstad (Office Administration, Civil Engineering).
- Every row is supported by a College campus page listing the programme at Levels 2–4. All rows remain intake-unconfirmed.
- Withheld Port Shepstone's Civil Engineering row because its page's vocational detail conflicts with the heading (Freight Logistics appears in the table). Withheld the 2026 occupational leads where the NQF level was not stated. This prevents a programme heading or course title from being treated as sufficient proof of a complete qualification record.
- National catalogue checkpoint: 2,547 source-linked listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Thirteen college directory entries still have no programme-level rows.

### Majuba TVET College — historical NC(V) catalogue and campus review — 12 December 2026
- Added five physical campus records from the official Majuba prospectus: Majuba Technology Centre, Newcastle Technology Centre, IT and Business Campus, Dundee Technology Centre, and Centre for People Development. The College's prospectus says eight campuses, but its detailed campus section names these five physical sites plus an Open Learning Unit based at CPD. The directory is intentionally `needs_review`; do not report the five records as a verified complete campus list.
- Added 42 NC(V) programme/campus/level listings from the official 2023 prospectus: 14 programme/campus combinations, each at Levels 2–4. The campus allocation follows the prospectus matrix and campus descriptions.
- The source is historical (2023), not a live 2026/2027 intake guide. Each row carries an explicit historical-source caveat; all intakes remain unconfirmed. The prospectus also reserves the College's ability to change offerings based on student numbers and to change delivery venues.
- National catalogue checkpoint: 2,547 source-linked listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Twelve college directory entries still have no programme-level rows.

### Mnambithi TVET College — current campus directory and programme catalogue — 12 December 2026
- Verified five official campus records: Estcourt, Ezakheni [A], Ezakheni [B], Ezakheni [E] and Ladysmith. The official Ezakheni [B] page identifies it as a Skills Centre; the college-wide programme matrix lists it separately as “Ezakheni Skills Centre”, so the two references map to the same campus ID.
- Added 39 NC(V) rows across 13 programme/campus combinations, each at Levels 2–4, using the College's current Programmes Offered per Campus matrix.
- Added 22 occupational programme/campus records with exact NQF levels as listed by the College. These remain separately typed as occupational qualifications.
- Recorded the College's warning that programme-specific competency assessments may apply. No universal admission rule or eligibility decision is inferred. The 2027 admissions banner does not confirm available places for each programme/campus; all new rows remain intake-unconfirmed.
- National catalogue checkpoint: 2,547 source-linked listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Eleven college directory entries still have no programme-level rows.

### Mthashana TVET College — campus reconciliation and NC(V) expansion — 12 December 2026
- Added nine current official campus/training-centre pages to the institution directory. The directory remains `needs_review`: the College programme overview says five main plus five skills campuses, its campuses overview says eight, and current navigation exposes nine named pages. This discrepancy was not silently resolved.
- Added 36 NC(V) programme/campus/level rows across 12 combinations: Civil Engineering & Building Construction (Nongoma; 2024 prospectus), Electrical Infrastructure Construction (Nongoma and Vryheid Engineering), Engineering and Related Design (Vryheid Engineering), Hospitality (Kwa-Gqikazi; 2024 prospectus), Office Administration (Vryheid Business, Kwa-Gqikazi, Nquthu and Maputa), Primary Agriculture and Tourism (Emandleni-Matleng), and Information Technology & Computer Science (Vryheid Business).
- Current programme-specific pages support the 2025 page-based listings; the 2024 prospectus is explicitly called out as historical for Civil Engineering & Building Construction and Hospitality. All records remain intake-unconfirmed.
- The College's programme pages state NC(V) Level 2–4 and require new NC(V) applicants to complete a College assessment before registration. This is recorded as an application caution, not treated as an automated eligibility decision.
- National catalogue checkpoint: 2,547 source-linked listings across 40 of 50 colleges — 1,590 NC(V), 702 NATED and 255 occupational. Ten college directory entries still have no programme-level rows.

### Application workflow audit integrity — 12 December 2026
- Added a dedicated Node regression suite for application draft validation, learner-version approvals, submission guards, evidence-gated confirmation and allowed status transitions.
- Strengthened runtime audit-event validation: events must have an ID, type and parseable timestamp; actor/source combinations must agree; submission approval must be a learner-entry action.
- The test command is part of GitHub Actions. The exact successful run on commit 9e6607de92c09d2e022e5b9213f3ae9434912a74 passed all 10 application workflow tests, all 7 APS tests, all 3 course-matching tests, the data validators, ESLint, TypeScript and the production build. Later catalogue commits are undergoing their own validation.
## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | APS verification | 24 general methods configured; MUT and UMP pending; programme-level checks incomplete | Finish programme-specific verification, then add calculation boundary/edge-case tests before enabling either pending calculator |
| 2 | TVET programme coverage | 2,547 listings across 40 colleges; 10 directory entries still have no programme rows | Prioritise the 10 remaining gaps using current college pages and prospectuses; preserve campus-level source evidence and NATED/NC(V) transition caveats |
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
