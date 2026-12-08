# Application Automation — Phase 1 Engineering Progress

**Branch:** `application-automation-foundation`  
**Updated:** 6 December 2026  
**Scope:** Combined Option A + Option B; all 26 public universities and 50 public TVET colleges.

## Delivered in this increment

### 1. Application domain types
Added typed structures for:
- Application statuses and submission channels.
- Application drafts, required fields and document metadata.
- Learner approval tied to a specific draft version.
- Application events and status evidence.
- Official source records and verification status.
- Shared university/TVET programme and admission-requirement records.
- TVET campus metadata.

### 2. Application workflow safeguards
Added `src/lib/application-workflow.ts` with:
- Required-field and required-document validation.
- Draft validation before learner approval.
- Per-application, per-version approval records.
- Approval freshness checks.
- Explicit allowed status transitions.
- A requirement for a current learner approval before submission begins.
- A requirement for institutional integration or official-document evidence before an application can be marked `submitted_confirmed`.

### 3. TVET directory identifiers
Added stable internal IDs to all 50 TVET college directory entries. Each record is explicitly marked `unverified` for directory verification; the internal ID is not represented as an institution-issued identifier.

### 4. Directory validation maintenance
Updated `scripts/validate-institution-data.mjs` to parse the new TVET record shape and check unique TVET IDs as well as unique names.

### 5. First learner-facing Option A feature
- Added a local, persistent programme shortlist using programme IDs only.
- Added shortlist/remove actions to all three university course-match groups (meets minimum, near minimum and more information needed).
- Added a shortlist view with official university handoff links and clear wording that a shortlist is not an application or admission offer.
- No identity documents or sensitive learner data are stored by this shortlist feature.

### 6. Local application-preparation drafts
- Added `useApplicationDrafts` with local persistence for draft metadata and a generated local learner key.
- Learners can create a preparation draft from a shortlisted university programme, see its institution and target intake year, and delete it.
- The application workspace remains visible after a page refresh when a shortlist or draft exists.
- Drafts are explicitly labelled **Not submitted**; institution-specific fields and document requirements remain unverified until sourced from the institution.
- No uploaded document contents, portal credentials, or payment details are stored.
- Added editable, non-sensitive preparation notes and an admissions review checklist to each draft.
- Every note edit increments the draft version and updated timestamp, preserving the version-based invalidation rule for any future approval.
- The current workspace deliberately does not present a draft as ready for approval while institution-specific fields and requirements are unverified.

### 7. Institution-specific schema registry and submission-review lock

- Added `src/data/applicationSchemas.ts` as the only registry for programme- and intake-specific application schemas.
- Each verified schema must identify the exact institution, programme and academic year, plus an official HTTPS source, source title, check date, required fields and required document types.
- The resolver does not borrow requirements from another programme or institution. Missing records remain explicitly `unverified`; incomplete or non-verified records remain `needs_review`.
- The registry currently contains **zero verified application schemas**. This is deliberate: no form fields, document lists, fees or deadlines have been invented.\n- Added `docs/application-schema-research.md` with official-source research for UCT 2027 undergraduate admissions and Waterberg TVET College's online application process. Both remain `needs_review`: UCT's applicant-category/programme requirements are conditional and its 2027 deadline has passed; Waterberg's reviewed page gives conditional document guidance but does not identify an exact programme/intake or publish the form fields.
- The application workspace now displays the schema verification state and source link where applicable.
- Submission review is visibly locked. Even if a schema is added later, the actual learner review and approval workflow must still be implemented before the lock is removed.


### 8. UCT 2027 programme-level admissions safeguards

- Reviewed the official 2027 UCT Undergraduate Prospectus for NSC applicants, including Health Sciences and Engineering & the Built Environment programme tables.
- Marked the existing UCT MBChB, grouped Engineering, Geomatics, Architectural Studies, Construction Studies, Property Studies, Physiotherapy, Occupational Therapy, Audiology and Speech-Language Pathology entries as `needsVerification`.
- Replaced the old generic UCT MBChB subject thresholds with the prospectus-backed minimums and selection notes.
- Removed generic subject thresholds from UCT programmes where band-specific selection criteria cannot be represented safely by the existing one-threshold matcher.
- Added programme-specific FPS/WPS, NBT and (for Architectural Studies) portfolio notes to the course catalogue.
- Updated result cards: courses marked `needsVerification` no longer display a misleading single "needs APS" value; they state that the programme-specific selection method is not yet modelled.
- Added detailed source notes to `docs/application-schema-research.md`, including the 2027 intake's historical deadlines. No closed 2027 cycle is presented as open.
- These are admissions-requirement safeguards, not verified online application-form schemas. The schema registry remains empty and the submission-review lock remains in place.


### 9. Waterberg TVET directory enrichment

- Verified Waterberg TVET College's official website and four delivery sites from the college's own pages: Business Studies Centre (Mahwelereng), IT and Computer Science Centre (Mahwelereng), Engineering and Skills Training Centre (Lebowakgomo), and Thabazimbi Campus (Regorogile).
- Added the official college website and four source-linked campus records to the TVET directory.
- Recorded the official study-materials page's NC(V) and Report 191/NATED programme families in the research log.
- Kept programme/intake admission rules and the online application schema at `needs_review`; older/undated FAQ thresholds are not treated as current.
- Campus directory verification does not imply every programme is offered at every site or that any intake is currently open.

## Checks performed in this increment

A source-level assertion pass against the branch files confirmed:
- 26 university records.
- 50 TVET college records.
- Unique university IDs.
- Unique TVET IDs and names.
- All nine provinces represented in the TVET directory.
- The directory validation script now recognises the new TVET record shape.
- The application workflow module exports the expected validation, approval, freshness and transition functions.\n- The shortlist hook is connected to the learner results and all three result-card groups expose the shortlist action.

**Additional source inspection:** Confirmed the new schema registry starts empty, only resolves exact programme + intake matches, checks the official HTTPS source record and required fields/document types, and the workspace keeps submission review locked. Confirmed the identified UCT 2027 programmes are marked `needsVerification` and the result card hides their generic APS thresholds. Confirmed Waterberg's official website and four campus records are present with source URLs. This is source inspection, not a TypeScript or browser test.\n\n**Limit:** These source-level assertions are not a substitute for running `npm run validate:data`, `npm run lint` and `npm run build` in the project environment. The UCT faculty scoring and MBChB screening modules have not yet been compiled or unit-tested in the project environment. No successful build or deployment is claimed here.

### 10. UCT 2027 faculty scoring foundation

- Added `src/lib/uct-scoring.ts` with a separate faculty-score calculation API; the existing university APS calculation remains the base layer.
- Commerce, Engineering & the Built Environment, Humanities and Law use APS as FPS (out of 600).
- Science FPS adds Mathematics and Physical Sciences a second time to APS (out of 800). The helper currently requires both exact NSC subjects; approved major-specific alternatives are not yet modelled.
- Health Sciences FPS adds the three NBT component percentages (Academic Literacy, Quantitative Literacy and Mathematics) to APS (out of 900). All three components are required before FPS is shown.
- WPS is calculated only when an official disadvantage factor is supplied. The helper validates the 0–10% range for non-Health faculties and 0–20% for Health Sciences; it does not estimate or infer a learner's factor.
- The helper explicitly separates score calculation from programme eligibility. It does not decide redress bands, subject minimums, NBT proficiency categories, portfolio scoring or admission outcomes.
- The implementation is based on the official UCT 2027 prospectus score-calculation examples. Source examples are recorded in the research log.
- This is a new pure calculation module; it is not yet wired into the learner-facing result cards. The ten UCT programme rows remain `needsVerification` until programme-specific band and subject logic is implemented.

### 11. UCT MBChB programme-specific screening

- Added `src/lib/uct-mbchb-selection.ts` as a dedicated 2027 NSC minimum-screening function for the existing MBChB record.
- Checks English 65%, Mathematics 70%, Physical Sciences 70%, the next three eligible subjects at 70%, and the APS subminimum of 450.
- Requires English, Mathematics and Physical Sciences to be included in the six-subject APS before the APS subminimum can be evaluated.
- Implements the published selection bands: 810 FPS with all three NBT components Proficient for Band A; 807 WPS with all three NBT components Intermediate or above for Band B; and 644 FPS plus Intermediate-or-above NBTs for Band C.
- Band C requires an explicitly UCT-confirmed targeted redress category. The code does not infer applicant category or sensitive background.
- Returns a three-state result: published minimums met, published minimums not met, or insufficient information. It explicitly warns that minimums are not an offer or prediction of admission.
- This is an isolated calculation module, not yet connected to the learner interface. The other nine UCT programmes remain in verification status.

## Next implementation work

1. Complete programme-specific source checks for the UCT and Waterberg research leads; record provenance and effective intake year for every field and document requirement.\n2. Build the editable application preparation/review screen from those verified schemas only.
3. Add explicit learner review and per-draft approval UI; any edit must invalidate prior approval.
4. Add source-backed campus and programme records for TVET colleges and expand university programme coverage.
5. Add application event persistence and deadline/status notifications.
6. Start a portal integration feasibility register; do not automate a portal until its permission and technical constraints are verified.

## Release status

Engineering foundation only. No application portal has been integrated, no learner application has been submitted, and no production deployment has occurred.

### 8. Competitive research and CI coverage

- Added `docs/competitive-audit-2026-12-06.md`, comparing UniWise, TRY, Applika and CollandUni using publicly advertised capabilities.
- The audit distinguishes advertised claims from independently verified functionality and records limitations of desk research.
- Strategic priorities from the audit: programme-level source verification, campus-specific TVET programme depth, transparent eligibility explanations, controlled application preparation and evidence-grounded AI guidance.
- Updated `.github/workflows/validate.yml` so pushes to `application-automation-foundation` and pull requests targeting `aps-accuracy-upgrade` trigger the quality workflow.
- GitHub Actions run `47677920325` completed successfully on commit `566c8e2ed4681af7f0cc73e2720902156cf75c1c`: dependency installation, institution-data validation, ESLint, TypeScript check and Vite production build all passed.

### 10. Programme-level verification engine

- Added `src/lib/programme-verification.ts` with four explicit outcomes: `verified`, `needs_review`, `unverified` and `outdated`.
- A programme can only be labelled verified when the exact institution, programme and academic year match verified HTTPS source records.
- Each admission requirement must be explicitly marked verified and reference a source record matching the same programme and intake year.
- The engine checks required programme identity fields, official programme URL, academic year, requirement completeness, source provenance, check dates and stale/future verification dates.
- Source records for a different programme or year cannot be used as fallback evidence.
- The evaluator accepts an explicit as-of date so its results can be tested deterministically.
- The 365-day freshness threshold is a conservative re-check trigger, not a claim that an institution's requirements necessarily change annually.

### 11. Canonical programme registry

- Added `src/data/programmeRegistry.ts` as the central typed registry for programme records and official admission sources.
- Added exact institution + programme + academic-year lookup, which returns `not_found` rather than silently substituting a similar programme.
- Both registries intentionally remain empty until exact programme and source evidence has been researched. No nationwide programme coverage is claimed from the institution directory alone.
- GitHub Actions run `47678251316` completed successfully on commit `a2548bb733f71ced8e33b5af2d07c92b2eae00e2`: institution data validation, ESLint, TypeScript check and Vite production build passed.

### 12. Waterberg TVET programme catalogue

- Added the `TvetProgrammeListing` type and `src/data/tvet-programmes.ts`.
- Added 64 source-linked Waterberg TVET programme-level listings across the four college centres shown on the official Study Materials page.
- Each listing includes an internal programme ID, college ID, campus ID, qualification family, NC(V)/NATED level, official source URL and last-checked date.
- Intake status is explicitly `not_confirmed`; no claim is made that a listed course is currently accepting applications.
- Programme admission thresholds are not inferred from general college FAQ wording. Exact programme-level requirements still need verification.
- Added `scripts/validate-tvet-programmes.mjs` and included it in `npm run validate:data`, so the existing CI workflow checks both the institution directory and the new TVET programme catalogue.
- Official source: https://www.waterbergcollege.co.za/study_materials.php

### 13. Waterberg TVET admission-guidance research

- Reviewed the college's official FAQ and recorded its broad Engineering N1, Engineering NC(V), Business Studies N4, study-choice and APS guidance in `docs/application-schema-research.md`.
- The FAQ wording does not map all thresholds cleanly to every exact course, level and campus. It is therefore recorded as `needs_review` research evidence only and is not used to automatically approve or reject learners.
- Documented the distinction between programme catalogue evidence and admission eligibility evidence.
- Added a warning that the FAQ's general application dates must not be represented as a confirmed current intake calendar.
- Official source: https://waterbergcollege.co.za/faq.php/courses.php


### 14. Capricorn TVET College programme catalogue

- Verified Capricorn TVET College's four programme delivery campuses from its official 2025/2026 prospectus: Polokwane, Senwabarwana, Ramokgopa and Seshego.
- Added the official college website and four campus records to the institution directory.
- Transcribed campus-specific NC(V) programme/level listings from the prospectus across Business Studies, Engineering Studies, and General and Utility Studies.
- Transcribed N4–N6 Report 191/NATED programme/level listings where the prospectus identifies a campus. Explicitly discontinued offerings (including the prospectus's discontinued Polokwane Marketing and Seshego Educare listings) were excluded.
- Added source-linked programme records with `intakeStatus: not_confirmed`. The prospectus is the 2025/2026 edition, so it is historical evidence and must not be treated as confirmation of a 2027 intake or current availability.
- Generalised the TVET programme validator to verify each programme's institution/campus relationship and match its source domain to the campus source, rather than hard-coding Waterberg.
- Updated the TVET explorer so programme lists render for any college with verified campus-linked catalogue records, not only Waterberg.
- Official source: https://capricorncollege.edu.za/wp-content/uploads/2025/04/2025-2026-Capricorn-TVET-Prospectus.pdf
- Additional official directory source: https://www.dhet.gov.za/SitePages/L.aspx

### 15. Lephalale TVET College directory verification

- Verified the college's directory identity and two campus locations (Lephalale and Modimolle) against the DHET college directory: https://www.dhet.gov.za/SitePages/L.aspx.
- Added the official college website domain and stable internal campus IDs to the TVET directory.
- Reviewed college-published programme information at https://leptvetcol.edu.za/uploads/Documents/DIFFERENCE%20BETWEEN%20NATED%20%26%20NCV.pdf. It names NC(V) and NATED programme families, but the document does not establish a current intake year or map those offerings to specific campuses.
- The college's official social-media 2026 intake notice provides some campus-linked programme examples, but this is historical intake evidence and does not establish current/2027 availability. No Lephalale programme records have therefore been added yet.
- Third-party catalogues disagree on programme scope and campus allocation; they are not used to populate the authoritative catalogue.
- Directory verification is complete; programme and intake verification remain outstanding.
### 16. Letaba TVET College directory verification

- Verified four campuses from the college's official About Us page: Giyani, Maake, Modjadji and Tzaneen.
- Added the official college website and stable campus IDs to the institution directory.
- The official site confirms NC(V), Report 191/NATED and occupational programme families, but the public overview does not map every offering to a campus and intake year.
- The DHET 2026 occupational-programme list names Letaba as a participating college for selected occupational qualifications; it does not specify the delivery campus or prove a current 2027 intake.
- No campus-specific programme listings have been added pending a current official campus schedule/prospectus.
- Corrected the TVET validator so verified campus records do not require a programme catalogue to exist. Campus verification and programme verification are distinct; any programme that is entered must still map to a verified campus and matching official source domain.
- Official sources: https://www.letcol.co.za/ABOUT_US and https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf


### 17. Mopani South East TVET College directory and catalogue

- Verified the official college website and four delivery sites from the college's 2026/2027 prospectus: Phalaborwa Campus, Sir Val Duncan Campus, Mošate Hotel School and Hoedspruit Satellite Centre.
- Added four source-linked campus records to the TVET directory.
- Added 51 source-linked NC(V)/NATED programme-level listings from the 2026/2027 prospectus: 15 Phalaborwa NC(V), 12 Phalaborwa NATED, 15 Sir Val Duncan NC(V), and 9 Sir Val Duncan engineering NATED.
- Business Studies N4 is explicitly phased out for new students in 2026 in the prospectus; only N5–N6 are represented for the six business programmes. Engineering Studies N4–N6 are listed separately.
- All 51 records retain `intakeStatus: not_confirmed`; a prospectus listing is not proof of an open intake, current capacity or an offer.
- Occupational programme offerings are documented by the college but not yet added because the current catalogue type supports NC(V) and NATED only. Extend the type and validator before modelling occupational certificates.
- Official sources: https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf and https://mopanicollege.edu.za/occupational-programmes/



### 18. Mopani occupational qualification schema and catalogue extension

- Extended the shared TVET listing type to support `OCCUPATIONAL` qualification records, with NQF levels represented explicitly as `NQF4` / `NQF5`.
- Updated `scripts/validate-tvet-programmes.mjs` to validate occupational NQF level syntax separately from NC(V) L2–L4 and NATED N1–N6.
- Added 20 campus-specific occupational listings from the official 2026/2027 prospectus: six Phalaborwa, ten Sir Val Duncan, two Mošate Hotel School and two Hoedspruit Satellite Centre.
- The TVET explorer can display the new type using its existing qualification-type label.
- All new records remain `intakeStatus: not_confirmed`; official prospectus listing is not proof of current intake or available places.
- Official sources: https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf and https://mopanicollege.edu.za/occupational-programmes/



### 19. Sekhukhune TVET College directory and programme catalogue

- Verified four official delivery sites: CS Barlow, CN Phatudi, Apel and Sekhukhune Skills Development Centre.
- Added four source-linked campus records to the 50-college directory.
- Added 56 campus-linked NC(V)/NATED programme-level listings from official campus programme pages: 24 NC(V) and 32 NATED listings.
- NC(V) is represented at Levels 2–4. NATED entries are restricted to N5–N6 where the campus pages explicitly list those levels; N4 has not been assumed.
- Occupational programme titles are visible on some campus pages, but exact NQF-level evidence is inconsistent; they are intentionally excluded pending verification.
- Skills Development Centre is verified as a delivery site, but no programme records are assigned without an explicit campus-level programme list.
- Every catalogue record retains `intakeStatus: not_confirmed`.
- Official sources: https://www.sekhukhunetvet.edu.za/home/about-us/executive-summary.html and the four campus pages.



### 20. Vhembe TVET College directory verification

- Verified Vhembe TVET College's official website and added eight delivery-site records: Makwarela, Tshisimani, Mashamba, Mavhoi, Thengwe, Shingwedzi, Musina and Makhado Hospitality Centre.
- Evidence comes from the college's official profile, campus directory, contact page and 2025 college flyer.
- The official college-wide course page lists NC(V), NATED and utility-study programme families. Campus-specific programme transcription remains a separate task; no Vhembe programme catalogue records were added in this directory-only update.
- Makhado is referred to as both Hospitality Centre and Satellite in different official pages; the record uses the College Profile's Makhado Hospitality Centre label and links to the profile.
- No current intake is inferred from older prospectus pages.

### 21. Vhembe TVET College campus-linked programme catalogue

- Added 201 programme-level listings from six official campus programme pages: Makwarela, Tshisimani, Mavhoi, Thengwe, Mashamba and Musina.
- Captured NC(V) levels L2–L4 where the campus page explicitly gives that range; captured NATED Business Studies N4–N6 and Engineering Studies N1–N6 only where the page states those ranges.
- Did not assign programmes to Shingwedzi because its official page still describes a planned January 2017 opening, and did not assign programmes to Makhado Hospitality Centre because no current campus-specific programme list was found.
- Did not infer programme titles for Mavhoi's unnamed NATED Business heading or Thengwe's unnamed NATED Engineering heading. These omissions are deliberate.
- Every record is campus-linked, source-linked, checked on 2026-12-07 and retains `intakeStatus: not_confirmed`. The college pages do not identify a specific 2027 intake, available seats or current admissions eligibility.
- Official sources: https://www.vhembecollege.edu.za/makwarela/, https://www.vhembecollege.edu.za/tshisimani-campus/, https://www.vhembecollege.edu.za/mavhoi-campus/, https://www.vhembecollege.edu.za/thengwe-campus/, https://www.vhembecollege.edu.za/mashamba-campus/, https://www.vhembecollege.edu.za/musina-campus/.
- Combined structured TVET catalogue now totals 515 listings across five colleges (Waterberg, Capricorn, Mopani South East, Sekhukhune and Vhembe). This is a programme-listing count, not a count of confirmed current intakes.

### 22. Ehlanzeni TVET College directory and NC(V) catalogue

- Verified the official Ehlanzeni TVET College website and seven campuses: KaNyamazane, Mapulaneng, Mashishing, Mlumati, Mthimba, Mbombela and Barberton.
- Added 63 campus-linked NC(V) programme-level listings from the college's current campus pages. Each listed NC(V) programme is represented at L2–L4, consistent with the college's programme page describing NC(V) as NQF Levels 2–4.
- Added no NATED records: campus pages list some Report 191 titles without consistent programme-specific level ranges, so no N-levels were inferred.
- The college homepage and application page advertise 2027 applications as open for NC(V) and occupational programmes. Individual programme/campus availability and seats are not established by that general notice; all catalogue entries therefore retain `intakeStatus: not_confirmed`.
- Official sources: https://www.ehlanzenicollege.co.za/, https://www.ehlanzenicollege.co.za/courses, https://www.ehlanzenicollege.co.za/campuses, and the seven campus programme pages.
- Combined TVET catalogue now totals 578 programme-level listings across six colleges.

### 23. Nkangala TVET College directory and NC(V) catalogue

- Verified six official delivery sites: Middelburg Campus, Witbank Campus, Mpondozankomo Campus, CN Mahlangu Campus, Waterval Boven Campus and Top of the World Training Centre.
- Added 78 campus-linked NC(V) programme-level listings across five campuses, transcribed from the college's official campus pages. Each programme is represented at L2–L4 only where the page explicitly identifies NC(V) Level 2–4.
- Did not add Report 191/NATED records. The college's current website displays an N4 phase-out notice and current public reporting says there will be no new NATED intake; legacy programme lists should not be presented as current opportunities.
- Did not convert occupational trades into programme records where campus pages did not consistently specify a qualification level or a clear intake. The official occupational page describes trade durations and campuses, but a duration is not an NQF level.
- All 78 listings retain `intakeStatus: not_confirmed`. The college website advertises 2027 applications, but this does not prove every campus/programme has available seats or a learner-specific offer.
- Official sources: https://www.ntc.edu.za/, https://www.ntc.edu.za/campuses/middelburg.html, https://www.ntc.edu.za/campuses/witbank.html, https://www.ntc.edu.za/campuses/mpondozankomo.html, https://www.ntc.edu.za/campuses/cn-mahlangu.html, https://www.ntc.edu.za/campuses/waterval-boven.html, https://www.ntc.edu.za/occupational-programmes.html, https://www.ntc.edu.za/contact.html.
- Combined TVET catalogue now totals 656 programme-level listings across seven colleges; nine colleges have verified directories covering 43 campus/delivery-site records.

### 24. Motheo TVET College directory verification

- Verified eight delivery sites from the college's official campus directory: Bloemfontein, Hillside View, Thaba 'Nchu, Botshabelo, Koffiefontein, Zastron, Plot 32 and the National Artisan Development Academy.
- Added official website and campus-specific source links for each site. Central Office is not counted as a campus.
- Did not add programme-level catalogue rows in this pass. The official campus pages are directory/contact pages rather than campus programme catalogues. Older third-party and historical lists were not used to infer current campus offerings.
- The college's prospectus link is available from its official navigation, but exact current programme-to-campus and level mapping still needs verification before catalogue records are created.
- TVET directory progress: 10 colleges with verified directory records, covering 51 delivery sites. Programme catalogue remains 656 listings across seven colleges.
- Official directory: https://www.motheotvet.edu.za/campuses.html; campus sources: https://www.motheotvet.edu.za/campus_bloemfontein.html, https://www.motheotvet.edu.za/campus_hillside.html, https://www.motheotvet.edu.za/campus_thaba_nchu.html, https://www.motheotvet.edu.za/campus_botshabelo.html, https://www.motheotvet.edu.za/campus_koffiefontein.html, https://www.motheotvet.edu.za/campus_zastron.html, https://www.motheotvet.edu.za/campus_plot32.html, https://www.motheotvet.edu.za/campus_artisan.html.

### 25. Goldfields TVET College directory and programme catalogue

- Verified four official delivery sites: Welkom Campus, Tosa Campus, Skills and Innovation Centre, and Meloding Satellite Campus. Central Office is not counted as a campus.
- Added 36 campus-linked programme-level records: 15 NC(V) records at Welkom (five programmes, L2–L4), 15 NC(V) records at Tosa (five distinct programmes, L2–L4), and six Tosa NATED records (Mechanical Engineering and Electrical Engineering, N4–N6).
- The Tosa page repeats Engineering and Related Design in its NC(V) list; it is represented once per level to avoid duplicate programme records.
- Skills and Innovation Centre is documented as occupational/skills-focused, but no specific qualification catalogue rows were inferred from general descriptions. Meloding page describes Report 191 programmes but does not specify exact levels, so no NATED rows were added for that site.
- All 36 listings retain `intakeStatus: not_confirmed`. The campus pages list programmes but do not prove that every level has a live intake or available places in the current cycle.
- TVET directory progress: 11 colleges verified, 55 delivery sites. Catalogue progress: 692 programme-level listings across eight colleges.
- Official sources: https://goldfieldstvet.edu.za/campuses/, https://goldfieldstvet.edu.za/campuses/welkom/, https://goldfieldstvet.edu.za/campuses/tosa/, https://goldfieldstvet.edu.za/campuses/skills-and-innovation-centre/, https://goldfieldstvet.edu.za/campuses/meloding-satellite-campus/, https://goldfieldstvet.edu.za/academic-services/.


### 26. Ekurhuleni East TVET College directory verification

- Verified six official delivery sites: Brakpan, Benoni, Daveyton, Kwa-Thema, Springs and the Artisan & Skills Development Centre.
- Added the official college website and a campus-specific official source URL for each delivery site.
- Official college information distinguishes business provision at Brakpan and Benoni, engineering provision at Daveyton and Kwa-Thema, and the wider business/ICT/hospitality mix at Springs. The Artisan & Skills Development Centre is separately identified for artisan, skills and occupational training.
- Added eight campus-linked NATED listings for Brakpan: Marketing Management (N4–N6), Management Assistant (N4–N6), and Financial Management (N4 and N6 only). The Brakpan page contains an apparent duplicate N6 heading for Financial Management, so no N5 record was inferred. Other programme-to-campus mappings were not guessed from college-wide descriptions.
- All programme intake status remains unconfirmed unless separately supported by current official intake evidence.
- TVET directory progress: 12 colleges verified, covering 61 delivery sites. Programme catalogue now totals 700 programme-level listings across nine colleges.
- Official sources: https://eec.edu.za/about-us/, https://eec.edu.za/courses/, https://eec.edu.za/brakpan-campus/, https://eec.edu.za/benoni-campus/, https://eec.edu.za/daveyton-campus/, https://eec.edu.za/kwa-thema-campus/, https://eec.edu.za/springs-campus/, https://eec.edu.za/artisan-skills-development-centre/.
