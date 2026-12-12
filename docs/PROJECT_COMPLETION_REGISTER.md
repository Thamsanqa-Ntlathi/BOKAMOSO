# BOKAMOSO — Completion register

Last repository audit: 12 December 2026  
Audited development branch: `application-automation-foundation`  
Data snapshot used for this reconciliation: development branch head `e2042e9b28c7afa2648fe13b249f60f25391a6dc` (Vuselela and Westcol programme/campus rows included).  
PR #2: [application foundation](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/2) (open, draft, unmerged and undeployed)

## Verified repository baseline

Counts were recalculated from the TypeScript data files on the audited development branch.

| Workstream | Verified baseline | Status |
|---|---:|---|
| Public university directory | 26 / 26 | Directory complete; programme-level requirements incomplete |
| Public TVET directory | 50 / 50 | Names/provinces covered; some campus structures still need reconciliation |
| General APS methods | 24 configured; 2 pending | Partial; MUT and UMP general calculators remain deliberately disabled |
| University course records | 102 across 11 universities | Indicative catalogue; not a completed national programme registry |
| Course records flagged for verification | 29 | Open verification work; includes two MUT programme discovery leads held incomplete |
| TVET programme listings | 2,127 across 31 colleges | Source-linked catalogue; 19 colleges still have no programme-level rows |
| TVET NC(V) listings | 1,197 | Published programme records; intake unconfirmed |
| TVET NATED listings | 702 | Published programme records; lifecycle/phase-out caveats apply where recorded |
| TVET occupational listings | 228 | Published programme records with source-backed level/campus detail |
| Verified application schemas | 0 | No authoritative programme/intake application schemas populated |
| Portal submission integrations | 0 | Not implemented |

TVET catalogue distribution:
- Vhembe: 201
- Ekurhuleni West: 185
- South West Gauteng: 143
- Capricorn: 123
- Nkangala: 114
- Ehlanzeni: 112
- Gert Sibande: 112
- Sedibeng: 107
- Orbit: 100
- Ekurhuleni East: 96
- Eastcape Midlands: 87
- Mopani South East: 71
- Tshwane North: 65
- Waterberg: 64
- Ikhala: 62
- Ingwe: 58
- Sekhukhune: 56
- King Hintsa: 45
- Buffalo City: 43
- Northlink: 39
- Goldfields: 36
- Taletso: 36
- Letaba: 33
- Flavius Mareka: 25
- College of Cape Town: 21
- Tshwane South: 16
- Lephalale: 6
- Maluti: 4
- Vuselela: 60
- Westcol: 4
- Central Johannesburg: 3
Every TVET listing has `intakeStatus: 'not_confirmed'`. These counts are not current vacancies, an open intake, or proof of learner eligibility. The NATED total includes records with explicit lifecycle caveats; it must not be treated as a promise that new N4 enrolment is available.

The 102-record university course catalogue is separate from the canonical source-verified programme registry, which is currently empty. The 29 `needsVerification` flags are deliberately retained. Two new MUT Management Sciences programme discovery records expose the current official Office Management & Technology and Public Administration requirements, but matching remains incomplete because the general MUT APS subject pool and Life Orientation treatment are unresolved. No university-wide course eligibility claim should be made from the course count alone.

## Completed engineering foundations

- Institution-directory CI validates 26 universities, 50 uniquely identified TVET colleges, university website fields and representation of all nine provinces.
- University-course validation parses all 102 records and checks unique IDs, valid institution references, course/faculty/APS fields, requirements/career fields, rationale for every verification hold, HTTPS source provenance and check dates where source metadata is present; CI reconciles the course counts in README and this register.
- TVET validation parses all 2,127 programme rows and checks unique IDs/combinations, institution/campus membership, HTTPS source metadata, qualification type/level, last-checked date and unconfirmed intake status.
- TVET CI also reconciles the README and detailed inventory counts against the actual parsed catalogue, preventing stale headline coverage claims.
- The TVET explorer uses generated, per-college JSON chunks. The build-time generator verifies that every source row was parsed and that programme IDs are unique before writing college-specific chunks. It generated 31 lazy chunks for the 2,127-row catalogue.

- Flavius Mareka adds 25 NC(V) programme/level/campus rows. The college has three active campuses; the Sasolburg campus contains separate Business and Engineering sites. Programme allocation discrepancies are documented rather than inferred. All intake states remain unconfirmed.
- Motheo TVET College's campus directory and official Profile page disagree on the campus count (the dedicated directory lists eight study locations; the Profile page counts nine and includes CfE & RI). Its directory record is now marked `needs_review`; the official 2026 DHET occupational-provider list supplies programme leads but not Motheo campus assignments, so no Motheo programme rows were guessed.
- Production build run #526 reports a 411.24 kB main JS bundle (112.35 kB gzip), a 15.22 kB Flavius chunk (1.43 kB gzip), and an 88.27 kB largest college chunk (Vhembe, 2.81 kB gzip).
- Latest successful validation at the time of this register refresh: [GitHub Actions run #48984415381](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48984415381), which passed institution and programme data validation, APS and course-matching regression tests, lint, type-check and production build on the preceding development head.
- Production build #483 reported a 407.31 kB main JS bundle (111.50 kB gzip); the largest individual TVET chunk was Vhembe at 88.27 kB (2.81 kB gzip). The previous single TVET data chunk was 778.13 kB.
- APS calculators withhold scoring for unresolved general methods. The institution-data validator now checks the allowed APS method set, confirms every configured method has a matching computeAps switch case, and enforces that intentionally pending MUT/UMP methods have `max: 0` and clear disabled/pending explanations. MUT's best-five subject aggregate and 8-point matrix are confirmed on its current official page, but universal subject-pool/LO treatment is not clear enough for a general calculator. Two MUT Management Sciences programme discovery records (Office Management & Technology and Public Administration) are now included with official programme source links; both remain held incomplete and do not calculate MUT APS. UMP's 2026 Almanac confirms the prescribed seven-subject structure; LO is halved on the official BEd Foundation Phase page only. Both general calculators remain pending.
- Application workflow types cover drafts, learner approval/status transitions and evidence-gated confirmation. Application drafts and shortlists remain local browser data.
- The canonical programme registry is empty and the verified application-schema registry contains zero entries. There are no portal submission integrations.
- UCT-specific 2027 scoring and MBChB screening components are present; these are historical screening aids for a cycle whose published application window has passed, not live admissions services.

## Remaining work — ordered by the project owner's priorities

### 1. Finish APS verification
- Reconcile all university-wide scoring methods against current official prospectuses and admissions pages.
- Complete remaining programme-level checks and resolve or explicitly retain all `needsVerification` cases.
- Add automated boundary and edge-case tests for every APS method, including missing marks, required subjects, Life Orientation, eligible subject selection and incomplete profiles.
- Keep MUT and UMP general calculators disabled until their official university-wide subject pool and Life Orientation treatment are unambiguous. UMP's BEd Foundation Phase LO-halving rule is a programme-specific exception, not a general UMP formula.

### 2. Extend TVET programmes
- Expand source-linked programme catalogues from 24 to the remaining 26 public colleges, based on the audited 1,830-listing / 24-college snapshot above.
- Verify exact programme title, qualification type, level and campus against official college material.
- Record source date and intake status separately; historical prospectuses do not prove a current intake.
- Add programme-level eligibility only when official entry rules are available.

### 3. Complete university programme requirements
- Expand beyond the current 102 indicative course records across 11 universities, and populate the canonical source-verified programme registry with exact institution/programme/intake records.
- Resolve the 29 existing records flagged for verification.
- Represent exact qualification names, subject alternatives, APS rules, selection tests, campus and intake year.
- Keep unsupported or grouped programme records out of definitive eligibility matching.

### 4. Application automation
- Populate exact programme + intake schemas only after official source verification.
- Validate field types, conditional requirements, document types, fee and deadline provenance.
- Build secure account storage and document handling before collecting personal documents.
- Implement explicit learner review/approval and an institution-approved submission method.
- Do not automate portal actions without the institution's permitted process and learner consent.
- Test status transitions, approval invalidation after edits and submission evidence handling.

### 5. Release readiness
- Review and merge PR #1 (APS) and PR #2 (application foundation) only after complete checks and human review.
- Run data validation, lint, type-check, build, browser smoke tests and accessibility checks on the release commit.
- Deploy that exact commit and verify the deployed website.
- Update this register with evidence and exact commit/run references.

## Deadline assessment

The requested scope—verified programme requirements across 26 universities and 50 TVET colleges plus secure, institution-specific application submission—is not responsibly certifiable as complete by a single overnight deadline. Official source verification and institutional submission integrations depend on information and permissions that cannot be safely inferred. The practical target for the deadline is a stable, validated development milestone with an accurate list of what remains, not a false claim that all 76 institutions and their application portals are complete.

## Release gate

Do not label the project “finished” while verified programme coverage is incomplete, the exact application schema registry is empty, portal integrations are absent, or the release branch has not been tested and deployed.


## Verification update — UMP BEd Foundation Phase (12 December 2026)

The official UMP programme page was rechecked and its qualification-specific scoring rule was documented in `APS_AUDIT.md`: seven prescribed NSC subjects, Life Orientation points halved, and the four compulsory subjects plus best three electives where more electives are taken. The published minimum is APS 26 with Mathematics or 27 with Mathematical Literacy. This evidence is specific to BEd Foundation Phase and does not resolve UMP's university-wide APS method. The programme page does not explicitly identify itself as a 2027 prospectus, so a 2027 intake-specific eligibility claim remains gated pending confirmation.

The completion-register occupational count was reconciled from 173 to 177 so that the published category totals sum to the 1,805-record catalogue (984 NC(V) + 644 NATED + 177 occupational). No intake is implied by catalogue inclusion.


## APS engine safety correction — MUT (12 December 2026)

Code review found a dormant MUT calculator branch that assumed Life Orientation exclusion and calculated a best-five total. That was not supported as a university-wide rule by the current official admissions evidence. The branch has been changed to return a pending/incomplete result and explain why no general score is shown. This aligns executable behaviour with the institution directory and APS audit. MUT's Office Management & Technology page has a programme-specific LO exclusion; it must not be generalized to all MUT programmes.

Validation is pending the GitHub Actions run for the latest branch commit. This is a code-level correctness improvement; it does not add programme records or enable MUT scoring.


## APS input-integrity milestone — 12 December 2026

The APS engine now rejects entered marks outside the 0–100 range and duplicate entries for the same canonical subject rather than silently ignoring bad data or double-counting a subject. The `bestIn` and `matricPassType` helper functions also fail closed on invalid profiles. A genuine 0% remains valid.

Four runtime regression tests are part of CI through `npm run test:aps`. GitHub Actions run [#546](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48981376359) passed the APS tests, institution/course/TVET data validation, lint, TypeScript checking and production build on commit `4307bf3fd03467b202fee479ed01dfc5e26854ef`.

The current catalogue snapshot remains 26 universities, 50 TVET colleges, 102 indicative university programme records (29 held for verification), and 1,830 TVET programme listings across 24 colleges. This correction does not expand programme coverage. The PR remains draft, unmerged and undeployed.

**Security follow-up:** the same CI installation reported 17 dependency advisories (1 low, 3 moderate, 12 high and 1 critical). No automatic dependency upgrade was applied. Review the exact advisory paths and compatibility impact before changing the lockfile.


## Course matching integrity and visible mark validation — 12 December 2026

Following the APS-engine fail-closed correction, the learner results screen was updated so malformed marks do not appear as a genuine zero APS. When an entered mark is outside 0–100 or a canonical subject appears more than once, BOKAMOSO now displays a correction message in the summary and university APS cards, and exposes the validation notes in the APS details. Incomplete scores are not rendered as completed numeric totals.

Three additional runtime regression tests verify that duplicate subject entries leave course matching incomplete, an out-of-range mark leaves course matching incomplete, and a valid complete profile still follows the normal matching path and can qualify where the test minimum is met.

The test command is npm run test:matching-integrity, wired into .github/workflows/validate.yml. GitHub Actions run #558 (https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48982128203) passed on code head 6110ac7a0060894374d60b5919f797e5b7cf2e98: institution, university-catalogue and TVET validators; all four APS tests; all three course-matching tests; ESLint; TypeScript; and the production build.

## Dependency security triage — 12 December 2026

The read-only npm audit report now distinguishes direct and transitive package findings and prints advisory names, references, vulnerable ranges and remediation availability. The audit found 17 vulnerable package findings (1 critical, 12 high, 3 moderate, 1 low). The critical finding is transitive cross-spawn in development tooling. Direct high findings include Vite and PostCSS in development tooling and Zod in the runtime dependency set. Lodash is a high transitive runtime finding via Recharts.

CI's npm audit fix --dry-run --json preview proposed 40 package changes, one addition and two removals; no dependency or lockfile changes were applied. The preview is a remediation plan only. A controlled upgrade, fresh npm audit and full regression/build validation remain open. No forced major upgrades were attempted.

The latest fully validated application code head is the draft PR branch. PR #2 remains open, unmerged and undeployed. The catalogue baseline is unchanged: 26 universities and 50 TVET colleges in the directory; 102 university programme records across 11 universities (29 held for verification); 1,830 TVET programme listings across 24 colleges, with intake dates not confirmed. Application schema verification and browser/accessibility testing remain outstanding.



## Letaba TVET programme expansion — 12 December 2026

Added 33 source-linked programme listings for Letaba TVET College, covering eight named programmes across Giyani, Tzaneen, Maake and Modjadji campuses. Entries represent NCV L2–L4 and NATED N4–N6 records as shown on Letaba's college-managed programme pages. Because those detailed pages are on the development subdomain, each row carries a warning to confirm details against the current prospectus and with the college; no application intake is claimed.

Updated the catalogue validator to accept a college-managed subdomain beneath the canonical campus source host. National catalogue snapshot after this addition: 1,863 listings across 25 colleges. The other 25 colleges in the 50-college directory still need source-mapped programme data; no new APS or admission assumptions were introduced.



## Lephalale TVET programme coverage — 12 December 2026

Added six Lephalale programme/campus listings from the College's own 2026 online-application announcement. The exact level shown for NCV is L2; the NATED listing is recorded only at N4 because no further levels were evidenced in that announcement. The combined N4 title is kept as published rather than split into two speculative rows. The source is historical for the 2026 cycle, so no 2027 intake is claimed and the rows explicitly require current confirmation.

The TVET directory now has programme-level records for 26 of 50 colleges, with 1,869 source-linked programme/level/campus entries. The 24 other colleges remain data-research gaps, including unverified directory-only entries; national coverage is not complete.


## Ingwe TVET College programme mapping — 12 December 2026

Verified Ingwe's official website and five campus entries. Added 54 NCV listings (nine programme titles, campus-specific, Levels 2–4) and 4 occupational programme listings at NQF Level 4. The campus allocations in the College's current NCV web page are not fully consistent with its 2026 prospectus, so only campus/programme combinations shown in both sources were added. Transport and Logistics was held back because its campus allocation conflicts. No current intake is claimed; all rows remain `not_confirmed`.

The 2026 prospectus itself says eight NCV programmes in its overview, while its detailed pages and the current NCV web page name more programmes. This source-count inconsistency remains documented for confirmation with the College. Current national TVET catalogue snapshot: 1,927 source-linked listings across 27 colleges, with 23 of the 50 college directories still without programme-level listings.

## WSU APS language-selection regression correction — 12 December 2026

Code review identified a WSU-specific selection defect: the same English subject could be chosen as both the English component and the required second language. The calculator now requires the second language to be a non-English subject in the complementary Home Language / First Additional Language category. This corrects an incomplete-profile false positive without changing the verified WSU points scale or six-subject formula.

Three APS regression tests now cover the missing-second-language case, the valid complementary language-category case, and the invalid same-category language pair. The test suite therefore contains seven APS-engine tests plus three course-matching integrity tests (ten regression tests total). The new correction has been committed to the development branch; full GitHub Actions validation is pending.

## TVET catalogue checkpoint after Ingwe, before Orbit and Taletso — 12 December 2026

The programme source was re-counted using the same row parsing strategy as `scripts/generate-tvet-chunks.mjs` and `scripts/validate-tvet-programmes.mjs`. The parser found **1,927 of 1,927 declared programme rows**, grouped across **27 colleges**. Qualification-type totals reconcile exactly: **1,086 NC(V) + 660 NATED + 181 occupational = 1,927**. The records cover 47 distinct campus IDs and each row retains its own source and intake-status fields.

The latest college additions after the earlier 1,869 / 26-college snapshot were Letaba (33), Lephalale (6) and Ingwe (58). The resulting coverage is **27 of the 50 directory colleges**, leaving **23 colleges without programme-level rows**. These totals describe catalogue records, not open intakes, available seats or learner eligibility. Lephalale entries are based on historical 2026 notice evidence; Letaba's 33 rows include college-managed development-preview sources requiring confirmation; Ingwe's campus discrepancies remain documented.

Earlier 1,830 / 24-college and 1,869 / 26-college figures in dated milestone notes are historical checkpoints and are superseded by this current snapshot.



## Orbit TVET College programme expansion — 12 December 2026

Verified Orbit's official college directory and three learning delivery sites (Brits, Mankwe, Rustenburg). Added 100 source-linked records from the College's 2026/2027 prospectus: 48 NCV, 42 NATED and 10 Occupational listings. Every programme record is campus-specific and includes the documented level. All intakes remain unconfirmed because the prospectus states that campus location and offerings can change according to demand.

To avoid presenting stale options as open to new applicants, Report 191 Mechanical and Electrical engineering programmes were excluded because the prospectus says no new enrolments from 2027. Occupational Project Manager and Beauty/Nail Technology were held back because the detailed level table did not establish a clear NQF level. No unsupported level or eligibility was inferred.

The national TVET catalogue now has 2,027 source-linked listings across 28 of 50 public-college directory entries. The remaining 22 colleges are still programme-data coverage gaps. The prospectus catalogue is not an intake or admission guarantee.


## Taletso TVET College programme expansion — 12 December 2026

Verified the College's three campuses (Mahikeng, Lichtenburg and Lehurutshe) against its official Programmes and Campuses page and updated the directory record. Added 36 campus-specific NCV records: 21 at Mahikeng, 6 at Lichtenburg and 9 at Lehurutshe, each covering Levels L2–L4.

Only programmes explicitly shown as Active or New 2027 were included. NCV and NATED programmes marked Phasing Out were not added to new-entry choices. The College's app lists several QCTO occupational programmes as New 2027 but does not provide an NQF level on the campus page, so they remain a research gap rather than being assigned an inferred level. The page's special note limiting ICT New 2027 to Mahikeng was respected; that listing was not duplicated at Lehurutshe.

All intakeStatus fields remain not_confirmed. The College's current programme badge is not equivalent to a guaranteed live intake or admission offer.

The catalogue now contains 2,063 source-linked listings across 29 of 50 TVET colleges.

## Historical TVET checkpoint after Taletso, before Vuselela — 12 December 2026

The current catalogue snapshot was re-counted using the same parser patterns used by the chunk generator and TVET validator. It contains **2,063 declared rows and 2,063 uniquely identified programme listings** across **29 colleges**. The qualification totals reconcile: **1,170 NC(V) + 702 NATED + 191 occupational = 2,063**. The dataset references **130 distinct campus IDs** and all **2,063 records remain `intakeStatus: 'not_confirmed'`**.

Since the 2,027 / 28-college Orbit checkpoint, the Taletso batch adds **36 NC(V)** programme/campus/level rows. The programme coverage gap is now **21 of the 50 TVET directory colleges**. The missing programme-level rows do not mean those colleges lack programmes; they remain a research backlog and must be populated only from attributable campus/course evidence.

Orbit's 100 rows are retained from its 2026/2027 prospectus (48 NC(V), 42 NATED and 10 occupational). Taletso's 36 rows use its official programme page's Active and New 2027 badges; its phase-out entries and occupational options without explicit NQF levels were excluded. Neither batch asserts a current open application intake.



## Vuselela TVET College programme expansion — 12 December 2026

Verified the five Vuselela campuses and added 60 source-linked campus/course records from the current College programme catalogue: 27 NCV level/campus records and 33 Occupational Certificate programme/campus records. Occupational NQF levels and all campus allocations were recorded as published. NCV records are represented at Levels 2–4.

The official programme finder states that applications are currently not open, so every row remains `intakeStatus: not_confirmed` with a learner-facing warning. Five learnership/other offerings are not added because the current typed programme schema has no separate learnership classification; they must not be labelled as NCV or Occupational.

National TVET catalogue snapshot after this batch: 2,123 source-linked listings across 30 of 50 public TVET colleges.

## Historical TVET snapshot after Vuselela, before Westcol — 12 December 2026

The programme catalogue then contained **2,123 declared rows and 2,123 unique programme IDs** across **30 colleges**. Qualification totals reconciled exactly: **1,197 NC(V) + 702 NATED + 224 occupational = 2,123**. The rows spanned **135 campus IDs** and all records remained `intakeStatus: 'not_confirmed'`. The 50-college directory had **20 colleges without programme-level records**.

Vuselela contributed **60 campus-specific rows**: 27 NC(V) records across six programme titles and nine programme/campus combinations (L2–L4), plus 33 occupational records across 24 programme titles and the College-published NQF 4/5 campus combinations. Its official pages confirm five campuses and currently closed applications. Five learnership/other offerings are excluded from the typed programme list because the current schema has no separate learnership type; they must not be misclassified.

This is a catalogue coverage snapshot, not proof of an open application intake, available seats or learner eligibility.

## Current TVET snapshot after Westcol expansion — 12 December 2026

The catalogue now contains **2,127 declared rows and 2,127 unique programme IDs** across **31 colleges**. Qualification totals reconcile exactly: **1,197 NC(V) + 702 NATED + 228 occupational = 2,127**. The programme records reference **138 distinct campus IDs**. Every row retains `intakeStatus: 'not_confirmed'`. Of the 50 directory colleges, **19 still have no programme-level rows**.

Westcol contributes **four occupational programme/campus records** based on its official Occupational Programmes page: Electrician (NQF 4) at Carletonville and Krugersdorp West; Welder (NQF 4) at Randfontein; and Chef (NQF 5) at Randfontein. Its five official campus records have been added to the college directory. The website's Hairdressing classification combines Occupational Certificate and NC(V) language, while its Fitter and Turner entry says “NFQ”; neither has been normalized into the programme catalogue pending clarification. Westcol's NC(V), NATED and Engineering campus matrix remains incomplete.

The programme listing growth does not establish a live intake, available places or learner eligibility.



## West Coast TVET College programme expansion — 12 December 2026

Verified the College's five campuses (Atlantis, Citrusdal, Malmesbury, Vredenburg and Vredendal) against its official contact page. Added 48 source-linked NC(V) records across 11 programme names and 16 campus/programme combinations at Levels 2–4.

The NC(V) source matrix contains one unnamed row with a Citrusdal marker; no programme title was inferred. The Electrical Infrastructure Construction detail page additionally lists Atlantis, but the programme matrix omits it; the records use only Citrusdal and Vredenburg where both sources agree. Hospitality is listed from its individual page, which identifies Malmesbury. Report 191 N4–N6 and broad apprenticeship/learnership/skills headings were held out of this batch because lifecycle or qualification identity/current entry was not adequately established for a current new-student catalogue.

The current national catalogue snapshot is 2,175 programme/campus/level rows across 32 colleges: 1,245 NC(V), 702 NATED and 228 occupational records. The 50-college directory still has 18 colleges with no programme-level rows. All catalogue rows remain marked `intakeStatus: not_confirmed`.


## False Bay TVET College programme expansion — 12 December 2026

Verified the College's five campuses (Fish Hoek, Khayelitsha, Mitchells Plain, Muizenberg and Westlake) against the official College pages. Added 38 campus- and qualification-level catalogue rows: 33 NC(V) and five Occupational Certificate listings. The NC(V) data preserves the lower L3–L4 level range for the Khayelitsha Transport and Logistics, Office Administration, and Finance/Economics/Accounting records.

The College's current How to Apply page explicitly states that Cook, Chef, Conference and Events Organiser, Tourist Information Officer, Marketing Coordinator, Supply Chain Practitioner, Early Childhood Development and NC(V) Hospitality have reached capacity and are closed for 2027 applications. Those programmes were excluded from the active programme dataset rather than being presented as currently available choices. Mitchells Plain is the campus the College identifies for new NC(V) Transport and Logistics applicants; the Khayelitsha catalogue row carries a specific note that new-student availability there is not confirmed.

All 38 added rows remain `intakeStatus: not_confirmed`. The national TVET catalogue after this addition contains 2,213 source-linked records across 33 of the 50 colleges: 1,278 NC(V), 702 NATED and 233 occupational. The remaining 17 colleges still have no programme-level records.
