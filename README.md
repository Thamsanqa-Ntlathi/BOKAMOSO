# Bokamoso

**Bokamoso** is a South African post-school planning tool. It helps learners explore university and TVET routes, understand how university Admission Point Scores (APS) are calculated, compare selected course prerequisites, and discover career fields.

The guiding principle is simple: show learners useful possibilities without presenting an estimate as an admission offer.

## Current release status (28 December 2026 verification pass)

**Verified catalogue and method counts (checked by `npm run validate:data`):**
- **26 public universities** in the directory: **26 configured APS/AP/AS methods** and **0 pending methods** (MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT were configured on 28 December 2026 from official prospectus/handbook tables). Faculty-specific baskets and unresolved source conflicts are handled transparently: programme-specific `apsMethod` overrides for SMU BSc and UNIZULU FSAE, `reviewNotes` for unpublished boundary cases (such as MUT below 40%), and `admissionReview` flags on routes where official sources still conflict.
- **519 university programme records** across the 26 universities. Programmes at the seven formerly pending universities (180 records) now display institution- or basket-specific APS estimates alongside published minimums; 46 VUT courses, 29 MUT courses and specific conflicting SMU/SPU/UNIZULU/UMP routes remain **review-only** (`Confirm with institution`) where faculty bonus rules or source conflicts prevent a definitive eligibility label. Programme coverage is a verified sample, not a complete transcription of every South African qualification — see [the programme completeness report](docs/admissions/programme-catalogue-completeness.md).
- **50 public TVET colleges** in the directory and **3,106 source-linked TVET listing rows** covering all 50 colleges (45 with current official-source listings; older/profile rows and 26 discovery leads carry explicit status badges and never imply open intake).
- **46 source-linked career profiles** spanning professional, engineering, artisan, technical and vocational pathways, linked to matching university programme records and non-discovery TVET listings.

**Completed product capabilities on this branch:**
- **Strict Issue #8 safeguards:** 0% and 100% marks are valid; out-of-range, non-finite, unknown or duplicate subjects (even a blank duplicate row) fail closed. Wizard progression requires six distinct valid subjects including English and one-step sequential tabs. Course results use `qualify`, `close`, `review` and `miss` without calling partial or pending profiles eligible. Server `/api/v1/aps` additionally distinguishes `incomplete`, `pending-unverified` and `review-required` from `estimated`.
- **National NSC pattern estimator:** evaluates NSC, Higher Certificate, Diploma and Bachelor's mark patterns using explicit seven-subject package selection and an explicit LOIT subject (never assumes English), flags the DBE one-subject SBA / 2% condonation rules as review rather than certified passes, labels Grade 11 marks provisional, and cites the 2025 DBE NSC Examination Report and DHET policy.
- **Career Explorer & Planner:** interest/subject/search matching with clear explanations of why careers and courses are suggested, alternative/articulation routes, official sources, and shortlist integration from both Results cards and Career Explorer. Planner provides course comparison (up to four), shortlists, a published-deadline/calendar view (never infers that an open date means applications are open), and a private downloadable summary that omits marks by default.
- **Guide with real AI server path + grounded fallback:** `server/` exposes `/api/guide` and read-only `/api/v1/*` endpoints. With `AI_API_KEY` configured on the server, an OpenAI-compatible model answers from retrieved verified context with strict anti-invention prompts and an anti-guarantee correction. Without a key or when the API is unreachable, the client returns clearly labelled, source-linked verified fallback answers. Marks are excluded from AI requests unless the learner switches consent on.
- **PWA & mobile web accessibility:** service worker uses network-first navigation with last-known-good shell fallback, fonts keep system fallbacks, `prefers-reduced-motion` disables smooth scroll/entry motion, and touch targets/navigation pass real-browser checks at 375–1440px.
- **One unified Expo native app:** BOKAMOSO (`com.bokamoso.app` on both Android and iOS, scheme `bokamoso`) in `mobile/app` combines Explorer and Planner with five tabs — **Home, Explore, My Plan, Guide, Profile** — one grade-adaptive SecureStore profile, shared server-verified APS, explicit 7-subject national NSC estimation, shortlists, four-way comparison, seven-stage application tracker, classified deadlines, PDF export and an offline Guide fallback. The old separate Explorer/Planner Expo projects and store identities are retired (ADR-003). Strict TypeScript checks and Metro Hermes exports for Android and iOS were verified on Node 24; mobile core and API contract suites run in the existing CI workflow.

**What still requires external credentials or unresolved official policy (not faked):**
1. **Residual faculty/bonus and source-conflict confirmations on configured methods:** All 26 universities now have configured APS/AP methods, but not every sub-rule is published uniformly. VUT faculty/programme bonus points are excluded from its base score and VUT programmes stay review-only; MUT omits 0–39% conversion values and a general LO statement (provisional 0 below 40% with review flags, programme cards review-only); UMP’s half-LO wording is published on its Foundation Phase BEd page and generalised transparently; specific SMU (Nursing, MBChB-ECP bullets, Oral Hygiene ML route), SPU (compound Maths/Accounting alternatives), UNIZULU (FHSS, Computer Science, CAO-index-only BEd routes) and UMP Higher Certificate ICT routes stay review-only. Formal university confirmation remains an institutional process, not something code can assert.
2. **Cross-device cloud accounts:** web profiles are stored locally in the browser (and mobile profiles in device SecureStore); they are not synced across devices. Adding secure multi-device accounts requires a managed identity provider and managed database with backups (documented in `docs/ARCHITECTURE.md`); ad-hoc password tables are intentionally avoided.
3. **Store-ready signed Android/iOS binaries and live AI hosting:** Local verification compiles the unified app's Android and iOS Hermes bundles and type-checks the TypeScript shared across Android/iOS, but `.aab`/`.ipa` signing and App Store / Play submission require the owner's Apple Developer, Google Play and Expo/EAS credentials and physical-device review. Hosting `server/` with `AI_API_KEY` and setting `VITE_GUIDE_API_URL` / `EXPO_PUBLIC_API_URL` on production builds enables live AI in the browser and mobile apps.
4. **Workflow file updates, formal issue/PR closure and merge/deploy:** The connected GitHub OAuth token lacks the `workflow` scope, so `.github/workflows/*` files are left unchanged. To ensure the existing `Bokamoso build check` workflow still exercises all new non-browser suites, `test:admissions` chains admissions, NSC/integrity, career/planner, Guide service, mobile API contract and mobile core tests — all scripts already invoked by the current workflow. Mobile strict typechecks, Metro Android and iOS Hermes exports and Chromium E2E were verified locally on Node 24 (`npm run typecheck:mobile`, Expo `expo export`, `npm run test:e2e`) and documented in `docs/RELEASE_AND_QA_MANUAL.md` for a maintainer to add to workflow YAML after reconnecting GitHub OAuth with `workflow` scope. GitHub merges, issue closures and production deployment remain maintainer actions.


## What is in the app

### University planning

- UNISA's official 2027 general admission guidance uses the six highest recognised 20-credit subjects on the NSC 1–7 scale (maximum 42), excluding 10-credit Life Orientation. Qualification-specific APS thresholds and subject prerequisites remain separate; meeting the general APS does not guarantee a place.
- NWU follows its Council-approved 2025 Admissions Policy: its eight-point NSC scale uses two different official languages, Mathematics or Mathematical Literacy, and the next three best eligible subjects (maximum 48); Life Orientation is excluded. Bokamoso separately checks the four-subject 50% bachelor baseline and flags the language-of-education condition for manual confirmation because the profile does not identify it.
- A directory of South Africa's 26 public universities.
- **All 26 universities now have configured APS/AP methods (0 pending).** The seven universities formerly listed as pending were configured on 28 December 2026 from official prospectus/handbook tables and official 2027/2026 documents. [The verification board](docs/admissions/2027-pending-aps-verification-board.md) records the closure evidence, and [the verification register](docs/admissions/2027-university-aps-verification-register.md) retains the underlying source audit trail.
- **UFH (`ufh`, max 52):** General Prospectus 2026 rules 3.5.3–3.5.5 Table 1 (0–29%=0, 90–100%=8) over six 20-credit non-LO subjects plus Life Orientation capped at 4 points university-wide; 2027 Study Guide minimum totals cross-checked. All 43 UFH programme records score normally.
- **SPU (`spu`, max 56):** Official 2027 Undergraduate Prospectus (Adobe InDesign edition linked from spu.ac.za, verified 2027 table) and identical 2026 PDF table: base 8–1, +2/+1 bonus for Maths and any official HL, separate 0–4 LO scale. Six non-LO + LO summed; compound Maths/Accounting alternatives stay review-only.
- **SMU (`smu`, max 49; BSc max 42):** Official 2026/2027 Prospectus (for 2027 intake) full 1–7 conversion. Seven named subjects incl. LO on most health tables; six named subjects excl. LO on 7 BSc/BSc-ECP course cards via `apsMethod: 'smu-six-excl-lo'`. SMU school-point minima are converted to exact percentage minimums (50% for 4 points, 60% for 5, etc.). Nursing, MBChB-ECP and Oral Hygiene conflict variants remain review-only.
- **UNIZULU (`uzulu`, max 48; FSAE max 42):** FED/FCAL six-subject 8-point scale excluding LO on FCAL records; FSAE courses use FSAE 2026 Handbook p. 12 six-subject 1–7 scale via `apsMethod: 'uzulu-six-band7'` with exact-80% boundary review flags. CS, FHSS-style and CAO-index-only BEd routes remain review-only.
- **MUT (`mut`, max 40):** Published best-five scale (40–49%=3 through 90–100%=8), LO excluded consistent with CAO excluding-LO conditions. Below-40% marks are omitted in MUT’s table and provisionally score 0 with `reviewNotes`. All 29 MUT programme cards remain review-only.
- **UMP (`ump`, max 45.5):** Four compulsories (English, second language, Maths/ML, LO) plus three best electives on 1–7 scale with LO achievement rating halved, per UMP’s published FP BEd rule. Half-LO cross-programme scope is disclosed in `methodNote`.
- **VUT (`vut`, base max 48):** 2027 FMS Table 1 eight-point base scale over six subjects excluding LO. Faculty/programme bonus points are not added automatically, so all 46 VUT programme cards remain review-only with the base score displayed.
- **VUT 2027:** 46 source-linked programme research leads across Applied and Computer Sciences, Management Sciences, Human Sciences, and
  Engineering and Technology. VUT's APS calculation remains disabled: its 2027 Management Sciences prospectus publishes the complete NSC
  points bands and Maths/Language/Other bonus columns, but does not establish the counted-subject selection order or how Accountancy
  programme-specific Accounting/Mathematics bonuses interact with those category bonuses. The official Human Sciences prospectus index still
  links its 15th-edition 2025 PDF. A separate official 16th-edition 2026 PDF was located, but it is not linked from that index and is not a
  2027 prospectus; it publishes full NSC bands, excludes LO and says six prescribed subjects for BEd. Its BEd threshold paragraph (23/26)
  conflicts with its detailed table (22/24); the 2027 general brochure publishes 22/24, but the 2026 subject-selection rule is not assumed
  to carry forward. The current live Human Sciences programme page has been checked against all 11 catalogue routes; it does not state an
  intake year and differs from the 2027 brochure on Tourism Management's Mathematics threshold and Public Relations Management's
  Mathematical Literacy threshold. The 2027 brochure remains primary, both conflicts are disclosed on the course records, and the live page
  is linked as an undated cross-check only. The same 2027 brochure also lists a separate NC(V) Level 4 route for the nine mainstream
  engineering diplomas (English, Mathematics/Vocational/Technical Mathematics and a science subject at Level 4; published total 24 excluding
  LO). Bokamoso displays it as a separate reference only because the brochure does not define a complete NC(V) point-conversion and
  subject-selection rule; it is not scored from NSC marks. The current live FET page inserts an ambiguous all-caps “ELECTRICAL ENGINEERING”
  line in its NC(V) table; the official 2026 FET prospectus identifies DI0823 as Diploma in Electrical Engineering: Electronic Engineering,
  but no 2027 source gives the extra line a separate qualification code. Bokamoso retains nine NC(V) references and does not infer a tenth
  route or stream mapping.
- APS / Applicant Score calculators for 19 institutions with implemented methods: UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, Cape Peninsula University of Technology (CPUT), Central University of Technology (CUT), Nelson Mandela University (NMU), UFS, Rhodes, Walter Sisulu University, the University of Venda, the University of Limpopo, the University of South Africa (UNISA), Tshwane University of Technology (TUT), and Durban University of Technology (DUT). UMP is pending and unscored until its 2027 conversion, subject basket and general Life Orientation rule are confirmed. TUT's 2027 programme data now includes 47 routes across Arts and Design, Economics and Finance, Engineering and the Built Environment, and Science, with source year, APS minimums, subject thresholds and published campus information.
- Institution-specific subject counting, including course-required subjects where the published APS method requires them.
- [Wits 2027 admissions audit](docs/admissions/2027-wits-programme-audit.md): 17 source-linked programme references, programme-specific 2027 thresholds, official course codes, closed-cycle dates, and safeguards against displaying a Wits APS for Health Sciences.
- Course matching that shows missing requirements, checks recorded WSU/UNIVEN NSC endorsement rules, and only uses a narrow "close" label when the learner is genuinely near the listed thresholds.
- The working university programme registry contains **519 records across all 26 public universities**. Key audited tranches include **35 DUT references** (32 dated 2027 routes plus Screen Arts and three undated legacy references), **TUT 47 routes**, **UCT 28 selection-review faculty routes**, **CPUT method-tagged routes**, **43 UFH 2027 Study Guide records**, **20 SMU school-specific records**, **29 MUT CAO 2027 records**, **46 VUT faculty-prospectus records** and **22 UNIZULU CAO/faculty records**. All 26 institutions now score with configured APS methods, while programme routes with unresolved faculty bonus rules or source conflicts carry explicit `review` status rather than definitive eligibility. This is a verified sample, not a complete transcription of every national qualification.

- CPUT's APS is not a single university-wide number. Its 2027 prospectus has three methods: Method 1 uses the six highest eligible subject percentages; Method 2 counts English plus double Mathematics, double Physical Sciences and one other subject; Method 3 counts English plus the next subject places, with pure Mathematics (not Mathematical Literacy) and Accounting receiving double weight when present. The 2027 Accountancy entries permit one of Mathematics, Mathematical Literacy or Accounting to satisfy the course subject condition. Where an alternative omits one of the doubled subjects, Bokamoso flags the APS formula for confirmation with CPUT instead of presenting the estimate as fully verified. Life Orientation is excluded. Course cards calculate the formula specified for that qualification, and the institution card deliberately says the score varies by programme.

- [UNIZULU additional 2027 CAO Education listings](docs/admissions/2027-unizulu-additional-cao-programmes-audit.md): ten four-year BEd specialisations shown on the CAO additions page; the index does not expose detailed entry requirements, so they are catalogue-only leads.

### TVET planning

- [2026 TVET curriculum source register](docs/tvet/2026-curriculum-source-register.md): official DHET references and safeguards distinguishing curriculum documents from actual campus-level programme availability.
- [Coastal KZN college-page programme audit](docs/tvet/2026-coastal-kzn-offerings-audit.md): source URLs, the 12 NC(V) and 13 NATED programme families, named campus evidence, and intake limitations.
- [Ekurhuleni East TVET College programme audit](docs/tvet/2026-ekurhuleni-east-offerings-audit.md): 24 course-page listing rows, the NC(V)/NATED count discrepancy, campus-source limits, and separately listed artisan/occupational routes.
- [Ekurhuleni West TVET College programme audit](docs/tvet/2026-ekurhuleni-west-offerings-audit.md): 23 official programme-index listings (13 NC(V) and 10 NATED), source-listed campus groupings, a part-time engineering stage conflict, and the distinction between programme listings and current intake availability.
- [Tshwane North TVET College programme audit](docs/tvet/2027-tshwane-north-occupational-offerings-audit.md): nine official 2027 occupational qualification listings with NQF levels, credits and campus locations. The older NC(V)/NATED section is not promoted to current intake data.
- [Orbit TVET College programme audit](docs/tvet/2026-orbit-college-offerings-audit.md): 31 source-backed programme references (10 NC(V), 11 N4–N6 Report 191 and 10 occupational); includes campus, duration, SAQA and entry information where published, and flags the conflict between the broad 2026 NATED transition notice and the specific N4–N6 Report 191 programme tables.
- [Central Johannesburg TVET College programme audit](docs/tvet/2026-central-johannesburg-offerings-audit.md): 27 current course-index rows (16 NATED headings and 11 NC(V) headings), published campus labels, the one independently verified NC(V) level range, and stage/intake limitations.
- [College of Cape Town programme audit](docs/tvet/2026-college-of-cape-town-offerings-audit.md): seven current NC(V) routes at Levels 2–4, programme-specific official URLs and delivery-site allocations; legacy Report 191 transition is kept distinct from new NC(V) intake data.
- [False Bay TVET College programme audit](docs/tvet/2026-false-bay-offerings-audit.md): eight source-linked NC(V) course-matrix routes at Levels 2–4, campus details where individually confirmed, and the official August 2027 application / January 2028 NC(V) intake timetable.
- [Northlink College programme audit](docs/tvet/2026-northlink-offerings-audit.md): six current college-index NC(V) routes at Levels 2–4, with Wingfield retained only where expressly stated.
- [Sedibeng TVET College programme audit](docs/tvet/2026-sedibeng-offerings-audit.md): nine NC(V) routes and seventeen college-published occupational qualifications, campus evidence across four sites, and the separate DHET NATED teach-out caution.
- A province-filterable directory of 50 public TVET colleges, with direct official college websites where currently accessible and a DHET institutional contact listing where the college domain is unavailable.
- A searchable set of occupational qualification/provider entries drawn from DHET's 2026 published list.
- **376 college-page programme listing rows currently in the app across seventeen TVET colleges:** Capricorn (30), Waterberg (22), Sekhukhune (19), Letaba (13), Vhembe (56), Mopani (19), Ekurhuleni East (24: twelve NC(V) and twelve NATED / Report 191 headings), Ekurhuleni West (23), South West Gauteng (31), Coastal KZN (25), Central Johannesburg (27), College of Cape Town (7), False Bay (8), Northlink (6), Sedibeng (26: nine NC(V) and seventeen occupational qualification listings), Tshwane North (9 occupational qualifications explicitly listed for 2027) and Orbit (31: ten NC(V), eleven Report 191 N4–N6 and ten occupational routes from official 2025/2026 and 2026 source documents). Ekurhuleni East's 24 course-page rows are now transcribed from its official Courses page; the separate audit records the disagreement between that page's heading counts and the college About page's programme-family totals. The 24 rows are searchable programme-family/route listings, not confirmation of an active intake or a campus allocation. All records preserve levels and campuses only where official college pages state them; omitted details are not guessed.
- College cards that show mapped DHET occupational qualifications, SAQA identifiers, the college-published NC(V), NATED / Report 191 and occupational programme listings transcribed so far, and a direct route to the college's own current prospectus and admissions notices.
- Mopani's 2026/2027 prospectus records that Business Studies N4 was not offered to new students in 2026 (N4 remained a teach-out route for repeaters), with the first N5 and N6 opportunities scheduled later. Its Engineering N4-to-N5/N6 transition is separately dated. Bokamoso surfaces these official transition notices instead of presenting N4–N6 as one uninterrupted new-entrant route.
- Coastal KZN's official programme pages list 12 NC(V) programme families and 13 NATED listings, including separate N1–N3 and N4–N6 routes where the college describes them separately. Individual pages name campuses for some routes but not all; where a campus is omitted, Bokamoso does not infer one. These evergreen pages do not establish that a 2027 intake is open.
- Direct links to DHET's NC(V) curriculum library, 2026 NC(V) Level 3 textbook catalogue, 2026 NATED / Report 191 textbook catalogue and occupational provider register. These are reference documents, not proof of a current college intake.
- Separate explanations of NC(V), NATED / Report 191, and occupational or artisan routes.

The DHET occupational programme list is a dated source snapshot, not a guarantee that a qualification is currently open at a particular
campus. The 376 curated college-page programme listing rows above form a deeply audited seventeen-college tranche. Combined with the 2,730
additional source-tracked rows in `src/data/tvet-additional/`, the app now exposes **3,106 source-linked TVET listing rows across all 50
public TVET colleges** (45 with current official-source listings, plus older/profile listings and 26 unverified discovery leads that carry
explicit non-current badges). Ekurhuleni East's 24 route headings (12 NC(V) and 12 NATED) are included in the current app dataset, while the
audit preserves the unresolved difference between its Courses page totals and About page programme-family totals. The page does not assign
all 24 listings to campuses and does not establish that a 2027 intake is open. Source pages may omit levels, delivery campuses or intake
dates. Orbit's 2026 sources add ten NC(V), eleven N4–N6 Report 191 and ten occupational qualification references. The official 2026 Info
Sheet says traditional NATED N1–N6 programmes are being phased out and new enrolments will transition to occupational programmes. The
2025/2026 prospectus's Report 191 section separately labels Engineering N1–N3 as in the process of being phased out, while its detailed
tables still list N4–N6 Electrical and Mechanical with entry conditions. These source statements do not establish whether new N4–N6
enrolments will be accepted; all eleven Orbit NATED rows carry a visible caution and learners are directed to confirm intake permission with
Orbit. The college's 2026 info sheet also names Project Manager and Beauty and Nail Technology, but the inspected QCTO table does not
provide the same level, credits and SAQA detail; they are not represented as fully verified catalogue rows. Sedibeng's seventeen
college-published occupational routes are separate from the DHET 2026 provider snapshot. Its current programme pages do not provide a NATED
route list; a linked DHET NATED teach-out circular is not evidence of a Sedibeng campus offering. Lephalale's DHET-listed website currently
resolves to an unavailable/parked domain, so its college card links to the current DHET contact listing instead; no Lephalale programme
routes are transcribed until a current official college programme page is accessible. Neither dataset is a complete catalogue of all NC(V),
NATED, short-course or apprenticeship offerings. Learners should check the current college prospectus and contact the campus before making
decisions.

### Career exploration
- Broad study fields and related career ideas.
- These are discovery prompts, not confirmed programme offerings or admission requirements at a named institution.

## Data and admissions safeguards

- APS is not one national formula. Each institution's rules must be read separately.
- Meeting a published minimum does not guarantee admission. Selection may also depend on capacity, faculty-specific rules, NBTs, portfolios, interviews or other criteria.
- Stellenbosch and several other universities may use faculty-specific selection marks that differ from a general APS or average.
- The result screen provides planning guidance; it is not an NSC certificate endorsement or an official admissions decision.
- WSU's 2027 APS counts English and one other language in Category 1, plus the best four remaining subjects in Category 2. Programme-required subjects must be included in those four. English also has a separate 30% minimum for general admission. Life Orientation is normally excluded, but selected teaching programmes add it separately as Category 3. The printed conversion table overlaps at exactly 30% (Level 1 shows 00–30 and Level 2 shows 30–39); Bokamoso currently assigns 2 points using the Level 2 row and flags this edge for WSU confirmation.
- UNIVEN's 2027 APS uses the best seven subjects, excludes Life Orientation, and does not score a selected subject below 40%. Included marks are divided by ten. In the audited science and health routes, Life Sciences and Physical Sciences are separate prerequisites; Agricultural Sciences is accepted only where a programme explicitly lists it as an alternative, such as Nutrition.
- WSU general entry requires the relevant NSC diploma/bachelor endorsement and four recognised 20-credit subjects at the required level; UNIVEN degree entry also has a four-subject requirement and a minimum general APS of 26. UL requires English and Life Orientation at 40% or higher and four recognised 20-credit subjects at 50% or higher for degree entry (or four at 40% for diploma entry); Life Orientation is excluded from its six-subject APS. The course matcher checks the relevant baseline rules for the programmes where they are recorded.
- A current official UNIVEN programme-page cross-check found unresolved differences for BCom Human Resource Management (2027 prospectus versus current page) and a faculty-approved alternative-subject clause on three BSc pages. These four records are shown as **Confirm with institution**, not as confirmed matches; Bokamoso does not guess the unpublished alternative-subject list.
- UL's 2027 NSC APS adds the achievement levels of six recognised 20-credit subjects selected according to each programme's faculty requirements; Life Orientation is excluded. The published NSC table lists 80–99% as 7 points but does not specify exactly 100%. Bokamoso provisionally uses 7 and flags a selected 100% mark for confirmation. Six Health Sciences programme records are also flagged because the prospectus lists two additional subjects without naming the accepted subject group.
- CUT's current NSC method counts the best six academic subjects plus a one-point Life Orientation component. Its 2026 Calendar does not state a points value below 30%; Bokamoso provisionally gives zero and flags a selected mark below 30%. The catalogue includes nine current programme routes; CUT English discretion (40–49% with 27+ points) and CAPS IT/Computer Science subject wording are shown for confirmation rather than treated as guaranteed matches.
- UMP’s seven-subject score (four compulsories plus three best electives, 1–7 scale, LO achievement rating divided by 2, maximum 45.5) is calculated from UMP’s published Foundation Phase BEd scale and basket wording. The Higher Certificate ICT User Support card retains an explicit review flag for its separate threshold construction.
- WSU ICT diploma records select the correct published APS minimum for Mathematics (22) versus Mathematical Literacy (24). The Foundation Phase BEd now models its additional Life Orientation Category 3 score and its two-other-subject combined APS threshold. The working WSU catalogue includes main-stream records; several extended-curriculum variants still need separate modelling.
- UFH's 43 programme records from the 2027 Study Guide are scored with UFH’s university-wide verified rule (six 20-credit subjects plus Life Orientation capped at 4 points on the 0–8 scale, maximum 52). Each course card checks its Study Guide minimum APS (and Mathematical Literacy alternative where recorded), subject levels, qualification code and SAQA ID; international-applicant restrictions on extended routes remain noted.
- UWC's current South African APS calculator confirms seven components: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation and the three best other subjects. Pure Mathematics receives the dedicated 15-point column; Mathematical Literacy is scored in All Other Subjects (maximum 8). Bokamoso now calculates the profile-specific ceiling as 65 for the pure Mathematics route or 58 when Mathematical Literacy is the only mathematics route, and tests the published weighted bands at every boundary.
- SMU has 20 source-linked school-specific programme records across Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology, now scored on the official 2026/2027 Prospectus 1–7 conversion. Health tables use seven named subjects including LO (max 49) and S&T BSc/ECP use six named subjects excluding LO (max 42). Three records with internal/live-page conflicts (Nursing, MBChB-ECP, Oral Hygiene) remain review-only.
- Confirm current requirements, application dates, fees, funding rules and campus availability on the institution's official website.
- Learner marks and profile details are saved in this browser on this device using local storage; they are not synced to a Bokamoso account. Use **Start over** to clear the saved profile, and avoid saving personal results on a shared or public device.

## Technology

- React 19, TypeScript, Vite, Tailwind CSS and shadcn/ui / Radix UI (web)
- Node HTTP API server (`server/`) with esbuild-bundled shared APS engine and OpenAI-compatible chat provider
- Expo SDK 58 / React Native workspaces for one unified mobile app (`mobile/app`, `mobile/shared`)
- GitHub Pages deployment through GitHub Actions after full CI and release gates

## Run locally

Requirements: **Node.js 24** (or Node 22.13+ for Expo; Node 24 recommended everywhere) and npm.

Web development server (http://localhost:3000):

```bash
npm ci
npm run dev
```

Run all automated data, lint, admissions, NSC, TVET, Guide, mobile API contract, mobile core and source-monitoring checks, then build:

```bash
npm run test:all
npm run build
```

Real-browser end-to-end acceptance (installs Chromium once via Playwright):

```bash
npx playwright install chromium
npm run test:e2e
```

Run the shared verified-data, APS and Guide API server (optional local AI or fallback mode):

```bash
npm ci
npm run build:server-snapshot
# Optional: set AI_API_KEY in environment for live model answers; without it the API uses retrieval fallback.
PORT=8787 ALLOWED_ORIGINS=http://localhost:3000 npm run server
# In a separate terminal, point the web client at it (restart npm run dev or rebuild):
# VITE_GUIDE_API_URL=http://localhost:8787 npm run dev
```

Unified mobile app (following the repository's lockfile-free mobile workspace convention on Node 24):

```bash
node scripts/generate-mobile-icons.mjs
npm install --prefix mobile
npm run typecheck:mobile
# Expo Go / dev client for the single unified BOKAMOSO app:
cd mobile/app && EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
```

Preview the production web build:

```bash
npm run preview
```

## Project structure

- `src/components/` — wizard, results, NSC estimator, career explorer, TVET explorer, planner workspace, Guide drawer and page sections
- `src/data/universities.ts` — 26 public universities and APS-method verification status/notes
- `src/data/courses.ts` — 519 university programme records and subject requirements
- `src/data/tvet*.ts`, `src/data/tvet-additional/` — 50 public TVET colleges and 3,106 combined source-linked listings
- `src/data/careers.ts` — 46 structured, source-linked career profiles
- `src/lib/aps.ts` — institution-specific APS engines and strict profile validation
- `src/lib/nsc.ts` — national NSC / Higher Certificate / Diploma / Bachelor pattern estimator
- `src/lib/matching.ts` — course prerequisite, subject-slot and fail-closed review logic
- `src/lib/careers.ts` — career matching, linked qualification lookup and recommendation explanations
- `src/lib/chat.ts`, `src/lib/guideService.ts` — grounded local Guide and API-backed Guide client
- `server/` — HTTP API, input consent/sanitisation, retrieval context, model adapter with safe fallback
- `mobile/` — one unified Expo app (`app/`) and shared core/UI (`shared/`)
- `scripts/` — data validators, regression suites, browser E2E, snapshot builders, audit reports and source monitor

## Source references

- University of South Africa: [2027 application information](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027) and [official general admission requirements / APS method](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa%2Flms.xsl)
- Department of Higher Education and Training (DHET): [official TVET college links directory](https://www.dhet.gov.za/SitePages/TVETlinks.aspx) and [2026 occupational programmes at public TVET colleges](https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf).
- Capricorn TVET College: [business programme listings](https://capricornonline.co.za/business-courses/) and [engineering programme listings](https://capricornonline.co.za/engineering-courses/).
- Waterberg TVET College: [study materials and college programme listings](https://www.waterbergcollege.co.za/study_materials.php).
- Sekhukhune TVET College: [NC(V) programme listings](https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html) and [NATED programme listings](https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html).
- Letaba TVET College: [NC(V) Office Administration](https://dev.letcol.co.za/programs/ncv-office-administration-l2-l4), [NC(V) Tourism](https://dev.letcol.co.za/programs/ncv-tourism-l2-l4), [NATED Business Management](https://www.dev.letcol.co.za/programs/business-management-nated) and the [official course index](https://dev.letcol.co.za/about/courses-offered).
- Vhembe TVET College: [Makwarela Campus](https://www.vhembecollege.edu.za/makwarela/), [Thengwe Campus](https://www.vhembecollege.edu.za/thengwe-campus/), [Tshisimani Campus](https://www.vhembecollege.edu.za/tshisimani-campus/), [Mavhoi Campus](https://www.vhembecollege.edu.za/mavhoi-campus/) and [Mashamba Campus](https://www.vhembecollege.edu.za/mashamba-campus/) and [Musina Campus](https://www.vhembecollege.edu.za/musina-campus/).
- Mopani South East TVET College: [NC(V) programme listings](https://mopanicollege.edu.za/national-certificate-vocational/) and [NATED / Report 191 programme listings](https://mopanicollege.edu.za/nated-report-191-programmes/). Its 2026/2027 prospectus says Business Studies N4 is a teach-out stage for repeaters, not a new-entrant intake in 2026; the programme card retains that qualification caveat.
- Ekurhuleni West TVET College: [current programme listings](https://www.ewc.edu.za/programmes.html).
- South West Gauteng TVET College: [NC(V) programme families](https://www.swgc.co.za/ncv/) and [Report 191 / NATED N1–N6](https://www.swgc.co.za/report-191-nated-n1-n6/). The live pages list programme categories and levels, but do not assign every route to a campus.
- University of Pretoria: [2027 undergraduate prospectus](https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf?VersionId=vw30gCBk2BMAXzOhFSBflmkFOHOMFOoa)
- University of Johannesburg: [2027 undergraduate prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf)
- NWU: [2027 undergraduate prospectus](https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/2027%20Prospectus/2027%20Undergraduate%20Prospectus.pdf)
- UFS: [2027 undergraduate prospectus](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf)
- Rhodes: [2027 undergraduate prospectus copy](https://cdn.matric2campus.com/universities/prospectuses/ru/2027.pdf) and [official entry requirements](https://www.ru.ac.za/admissiongateway/application/entryrequirements/)
- Wits: [Undergraduate entry requirements](https://www.wits.ac.za/undergraduate/entry-requirements/)
- UWC: [South African APS calculator](https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator), [2027 admission criteria PDF](https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf)
- UKZN: [Prospectus and admission information](https://www.ukzn.ac.za/undergraduate/)
- Walter Sisulu University: [2027 information brochure and admission requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf)
- University of Venda: [2027 undergraduate prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)
- University of Limpopo: [2027 undergraduate prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf) and [current undergraduate admission requirements](https://www.ul.ac.za/admissions/undergraduate-studies/)
- Tshwane University of Technology: [official 2027 First Year Course Information prospectus](https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf)
- Vaal University of Technology: [official 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf), [2027 application status](https://vut.ac.za/how-to-apply/) and [2027 registration portal](https://vut.ac.za/registration/). The current application page marks 2027 online applications closed; the separate portal lists first-time entrant registration from 18 January until programme quotas are filled and classes from 1 February. Bokamoso presents these as separate planning stages, not an application reopening or admission guarantee. The base APS method is configured on the verified 2027 eight-point six-subject scale excluding Life Orientation; faculty bonus aggregation remains flagged for review on programme cards.
- Cape Peninsula University of Technology: [official 2027 prospectus and qualification requirements](https://www.cput.ac.za/component/content/article/step-1-choose-a-qualification?Itemid=0&catid=69), [official CPUT programme detail — Mechanical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3MCHE), [Industrial Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3INDS), [Electrical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D2ETEE), [Chemical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3CHMX), [Electrical Engineering BEngTech](https://prospectus.cput.ac.za/index.php/course-details?q=BPETEE), and [Computer Engineering BEngTech](https://prospectus.cput.ac.za/index.php/course-details?q=BPETCE), [Diploma in Accountancy](https://prospectus.cput.ac.za/index.php/course-details?f=60&q=D3ACCY), and [Diploma in Accountancy (Extended)](https://prospectus.cput.ac.za/index.php/course-details?f=60&q=D3ACCX). The official 2027 prospectus, including the Method 3 example and Accountancy requirements, is [available here](https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf).
- [2027 CPUT admissions audit](docs/admissions/2027-cput-audit.md)
- [2027 university APS verification register](docs/admissions/2027-university-aps-verification-register.md)
- [2027 UWC APS calculation audit](docs/admissions/2027-uwc-aps-audit.md)
- [2027 VUT programme requirements audit](docs/admissions/2027-vut-audit.md)
- Central University of Technology: [current Admission Points page](https://www.cut.ac.za/admission-points-ap), [2026 Calendar](https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf), [Mechanical Engineering BEngTech](https://www.cut.ac.za/programmes/bachelor-eng-tech-mechanical-engineering), [Electrical Engineering BEngTech](https://www.cut.ac.za/programmes/bachelor-eng-tech-electrical-engineer), [Mechanical Engineering Diploma](https://www.cut.ac.za/programmes/dip-eng-tech-mechanical-engineering), [Electrical Engineering Diploma](https://www.cut.ac.za/programmes/dp-engineering-technology-in-electrical-engineer), [Computer Networking Diploma](https://www.cut.ac.za/programmes/dip-computer-networking), [Information Technology Diploma](https://www.cut.ac.za/programmes/dp-information-technology), and [Radiography in Diagnostics](https://www.cut.ac.za/programmes/radiography-in-diagnostics).
- [2026 Central University of Technology admissions audit](docs/admissions/2026-cut-audit.md)
- University of Mpumalanga: [2026 University
  Almanac](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US), [Foundation Phase
  BEd](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching),
  [Higher Certificate in ICT User
  Support](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Higher-Certificate-in-Information-Communication-Te),
  [ICT Applications Development
  Diploma](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Diploma-in-ICT-in-Applications-Development.aspx),
  [Bachelor of Information and Communication
  Technology](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Bachelor-of-Information-and-Communication-Technolo.aspx),
  [BSc
  Forestry](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Agricultural-Sciences/Bachelor-of-Science-in-Forestry),
  [BSc Environmental
  Science](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Biology-and-Environmental-Sciences/Bachelor-of-Science-in-Environmental-Science.aspx),
  and [Bachelor of
  Administration](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Development-Studies/Bachelor-of-Administration-%28BADMIN%29).
- [2026 University of Mpumalanga admissions audit](docs/admissions/2026-ump-audit.md)
- University of Venda current programme pages: [BSc Computer Science](https://www.univen.ac.za/programmes/bsc-computer-science/), [BSc Botany and Zoology](https://www.univen.ac.za/programmes/bsc-botany-and-zoology/), [BSc Mathematics and Physics](https://www.univen.ac.za/programmes/bsc-mathematics-and-physics/), and [BCom Human Resource Management](https://www.univen.ac.za/programmes/bachelor-of-commerce-in-human-resource-management/).
- [2027 WSU and UNIVEN APS audit notes](docs/admissions/2027-wsu-univen-audit.md)
- [2027 University of Limpopo APS and programme audit](docs/admissions/2027-ul-audit.md)

The current UNIVEN programme-page cross-check and four admissions-review records are documented in [the 2027 WSU/UNIVEN audit](docs/admissions/2027-wsu-univen-audit.md). An official page may add a faculty-approved discretionary alternative or conflict with a dated prospectus; Bokamoso displays those cases for manual confirmation rather than inventing a rule.

The Rhodes public admissions page still displays some older faculty wording; the course thresholds above use the 2027 undergraduate prospectus copy and should be checked against the current university admissions office. The source date matters: a 2026 provider register or a 2027 prospectus should not be treated as confirmation of later intakes.


## Dependency security status

The CI workflow runs `npm audit --audit-level=moderate` as a blocking check. Moderate-, high- and critical-severity advisories fail the pipeline instead of being reported as informational warnings. The current root lockfile audit reports **zero vulnerabilities** (mobile transitive `minimatch` dev-tooling findings are triaged separately in `docs/security/issue-9-dependency-audit.md`). On 16 December 2026, CI first surfaced a moderate advisory affecting development dependency `semver@6.3.1`; the lockfile was updated to patched `semver@6.3.2`, and the follow-up clean install and audit reported zero vulnerabilities. See the [GitHub advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) for the affected and patched version ranges.

The workflow uses `actions/checkout@v5`, `actions/setup-node@v5` and Node.js 24. The old one-time dependency updater workflow has been removed; the regular CI workflow has read-only repository contents permission and does not push dependency changes.

## Verified release checks

The pull-request CI runs clean dependency installation, the blocking moderate+ npm audit, institutional and expanded TVET data validation, ESLint, the chained `test:admissions` suites (admissions, NSC/integrity, career/planner, Guide service, mobile API contract and mobile core), service-worker offline tests, TypeScript checks and the production build.

The service worker uses network-first navigation and stores the last successful application HTML for later offline launches. This is a last-known-good fallback after at least one successful online visit; it is not an offline-first first-install experience. Static resources are also cached for network-failure fallback.

The Guide supports a server-side OpenAI-compatible model path (`server/` `/api/guide` with `AI_API_KEY`) grounded in retrieved verified records with anti-invention instructions, and falls back to clearly labelled, source-linked verified retrieval answers when no server URL/key is configured or the API is unreachable. Marks are excluded from model prompts unless the learner explicitly enables consent.

The latest verified branch-head CI run is recorded in the pull request. Production deployment and PR merge remain separate release decisions.
