# Website baseline audit — code-level findings

**Reviewed:** 18 December 2026  
**Audited source:** default branch `main` at `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`  
**Purpose:** establish a verified website engineering backlog before calling the learner journey complete.

This is a code inspection, not an admissions-source audit or browser acceptance test. Findings below describe observable implementation behavior; they do not assert that every issue has already produced a learner complaint.

## Repository and deployment facts

- The production Pages workflow is `.github/workflows/deploy.yml`. It checks out `main`, runs `npm ci`, runs the root `npm run build`, and uploads the root `./dist` directory. The deployed website is therefore built from the repository root package.
- The repository also contains `Bokamoso_Updated_Project 2/app/`, with its own `package.json`, `README.md`, and `src/` tree. That nested Vite app is not used by the root Pages deployment workflow. This duplicate project tree is a maintenance trap: developers must know which copy is production-bound.
- The root README remains the generic Vite starter README and contains a brief legacy directory summary rather than a product overview or generated live status.
- The root package originally used `eslint .`, which linted both project trees. The new product branch scopes the root lint run away from the nested, separately packaged app and applies a narrow React Fast Refresh rule exception to shared UI primitives.

## Prioritized findings

### P0 — Admission results can look definitive before the profile is complete

**Evidence:** `src/components/Wizard.tsx`, `src/lib/aps.ts`, `src/lib/matching.ts`, `src/types/index.ts`.

- The wizard permits the learner to proceed with only two entered marks, provided one is English.
- The APS result model has no explicit `incomplete` or `review` status.
- `evaluateCourse` determines `qualify`, `close`, or `miss` from the current numeric total and the entered subject minimums. It does not first prove that the institution's required number of APS subjects has been entered.
- A partial score must not be represented as a confirmed qualifying or failing result. This should become a distinct result state, with the missing input count visible to the learner.

**Required fix:** model `complete`, `incomplete`, `unsupported`, and `review` separately from the numeric score. Add per-institution completion requirements and tests proving that a partial profile can never receive a final-looking eligibility label.

### P0 — Mark and saved-profile validation is not fail-closed

**Evidence:** `src/lib/aps.ts`, `src/hooks/useProfile.ts`.

- `validMarks` accepts numeric values at or above zero and clamps them into the 0–100 range. A corrupted or manipulated value such as 150 is silently converted to 100 instead of rejected.
- The profile hook parses localStorage and casts the JSON directly to `LearnerProfile`; it does not validate subject keys, duplicate subjects, or numeric ranges.
- Duplicate subject rows can be present in stored data even though the visible subject picker attempts to prevent duplicates.

**Required fix:** validate the complete profile at the calculation boundary. Reject out-of-range/non-finite marks, unknown subject keys, and duplicate entered subjects. Invalid profiles should produce a clear input error and no APS score. Add tests for 0, 100, -1, 101, NaN/Infinity serialization edge cases, unknown subjects, duplicate subjects, malformed JSON, and unavailable storage.

### P1 — Institution-specific subject selection is inconsistent or incomplete

**Evidence:** `src/data/universities.ts`, `src/lib/aps.ts`.

- The NWU directory record currently maps NWU to `standard8`. The main-branch generic `standard8` implementation reserves English and Mathematics/Mathematical Literacy and fills the remaining four places from marks, but it does not enforce NWU's distinct-language requirement in the APS selection logic.
- Wits and UWC scoring loops over every entered mark. The UI allows adding more than seven subjects. Their configured maximums are finite (Wits 56; UWC 65), so entering more than seven marks can inflate the calculated total beyond the stated maximum.
- Programme matching checks listed subject minimums separately, but the current general APS calculation has no course-specific required-subject group input. This can diverge from programmes where required subjects must occupy APS slots.

**Required fix:** model each institution as a separate verified rule implementation where necessary; cap/count exactly the official eligible subject slots; add distinct compulsory-subject groups; allow a programme to pass its required APS subjects into the calculation only when its official rules require this. Test profiles with 7, 8, and 9 subjects, tied marks, missing compulsory subjects, and alternative subject routes.

### P1 — NSC pass estimate depends on the order of entry

**Evidence:** `src/lib/aps.ts`, `matricPassType`.

- The function takes the first seven marks in the profile array (`slice(0, 7)`). It does not first confirm that these are the seven NSC subjects to be evaluated or explain how additional subjects are treated.
- Because the order comes from the learner's profile rows, reordering or adding a subject can change the pass-pattern estimate even if the learner's actual marks are unchanged.

**Required fix:** define and document the exact DBE/NSC subject-selection rule for this estimate, encode compulsory subject rules explicitly, and test order-independence. Until this is resolved, label the pass-pattern output as provisional and avoid a definitive pass classification.

### P1 — Programme requirements lack structured source and year metadata

**Evidence:** `src/types/index.ts`, `src/data/courses.ts`, `src/components/Results.tsx`.

- The `Course` type stores a programme name, institution, numeric minimum and subject requirements, but has no structured source URL, prospectus year, last-checked date, campus, intake status, or verification state.
- The course-data comment calls minimums indicative and tells learners to confirm them with current prospectuses.
- The results card displays the minimum as a simple APS threshold without showing the programme source/year next to it.

**Required fix:** extend the programme schema with evidence and freshness fields; distinguish verified current criteria from historic, undated, incomplete, and review-only information. Results must show the year and source status and must not call an unverified threshold a confirmed match.

### P1 — Guide chat contains hard-coded time-sensitive admissions claims

**Evidence:** `src/lib/chat.ts`.

The local rules-based chat includes generic statements about application windows and approximate fees. These values are not tied to an institution, academic year, source URL, or last-verified timestamp.

**Required fix:** remove unsupported dates/fee estimates or turn them into institution-specific source-backed guidance with visible academic year and freshness. The assistant should direct learners to official live application pages when exact dates cannot be confirmed.

### P2 — “Start over” does not reset the institution selection

**Evidence:** `src/App.tsx`.

The action resets the learner profile and hides results, but it leaves the selected university list unchanged. This makes “Start over” a partial reset rather than a clean new session.

**Required fix:** reset selected institutions to the default set as well, and test that marks, interests, grade, selected institutions, results, and chat state return to the documented initial state.

### P2 — Local persistence is not an account or cross-device profile

**Evidence:** `src/hooks/useProfile.ts`.

The current website stores a learner profile in browser localStorage. That can support same-browser restoration, but does not provide secure cloud backup, multi-device sync, or account recovery.

**Required fix:** describe this accurately in the product UI. Design account sync as a separate privacy-reviewed service; never imply that local browser persistence is a secure online account.

## Immediate implementation sequence

1. Make incomplete/unsupported/review states first-class so partial profiles cannot appear to qualify.
2. Harden subject/profile validation at the calculation boundary.
3. Implement exact institution and programme subject-selection rules with boundary regression tests.
4. Add official-source and academic-year metadata to programme records and result cards.
5. Replace hard-coded time-sensitive chat content with source-backed guidance.
6. Correct the complete reset behavior.
7. Resolve the duplicate nested app tree: either archive/remove it in a reviewed change or define and test it as a separate app. Do not silently treat it as the production website.

## What has and has not been verified

- **Verified by code inspection:** the behaviors and schema gaps described above.
- **Verified by CI on the product branch:** root dependency install, root ESLint, TypeScript check, and Vite production build passed in the first successful run after the lint fixes.
- **Not yet verified:** browser end-to-end behavior, mobile browser behavior, real APS correctness against current official prospectuses, production deployment, native Android build, native iOS build, physical-device tests, authentication, and secure cloud profile sync.


## P0 follow-up implementation on `product/website-first-delivery` — 18 December 2026

The following safeguards have now been added on this branch. They are not yet on `main` and are not a production deployment.

- Added runtime profile validation for known CAPS subject keys, duplicate subjects, finite numeric marks, and the inclusive 0–100 range. Values are rejected rather than silently clamped.
- Repeated validation at the APS calculation boundary. Invalid and incomplete profiles return explicit non-decision states and no usable APS score.
- Added distinct `invalid`, `incomplete`, `unverified`, and `review-required` states to the APS and course-match models.
- Required a dated official-source record on both the institution APS method and each programme record before a course can be presented as `qualify` or `close`. Existing records have no such provenance yet, so they remain review-required by default. This deliberately blocks current catalogue data from being represented as confirmed admission advice.
- Updated the marks form to preserve out-of-range values for correction instead of silently changing them, and added a visible validation message.
- Made localStorage restoration defensive: malformed stored rows are retained as invalid/correctable entries rather than being trusted as valid typed data.
- Added the six missing South African official languages (isiNdebele, Sepedi, Setswana, siSwati, Tshivenda, and Xitsonga) at Home and First Additional levels. The DBE's FET approved-subject list enumerates all 11 official languages at those levels (NCS Regulations, Annexure D, Table A1).
- Added Node regression tests and connected them to the root web quality workflow.

**Remaining P0 work:** validate the localStorage behavior in a browser, test unavailable/disabled storage, add source-freshness checks against an explicitly selected intake year, attach official source/year records to every supported institution formula and programme, and complete browser end-to-end acceptance tests. Do not treat a green build as proof that admissions data is accurate.


## APS source verification checkpoint — 18 December 2026

### University of Pretoria (UP): 2027 method verified

The official UP Faculty of Theology and Religion 2027 brochure states that the NSC/IEB APS uses the NSC 1–7 scale, counts six recognised 20-credit subjects, has a maximum of 42, and excludes Life Orientation because it is a 10-credit subject. Programme-specific subject achievement requirements are listed separately. The product branch now has a dedicated `up` calculation that selects six recognised non-LO subjects, and the UP record carries the 2027 source URL and year. The results panel displays that evidence link beside the numeric score.

Source: https://drupalwebprod-files.up.ac.za/Public/2026-03/Undergraduate%20Brochure%202027%20-%20Theology%20and%20Religion_Feb%202026.pdf?VersionId=jN5SNgQmWWHdv4wnGOFpyV0846V0dTMB

### University of Cape Town (UCT): formula identified, implementation deliberately blocked

UCT's official 2027 NSC guidelines state that the six-subject APS includes English and any other subject(s) required for the specific programme, excludes Life Orientation and Advanced Programme subjects, and gives no APS score for a subject mark below 40%. The same 2027 guide says Faculty Points Score rules also differ by faculty: Health Sciences adds NBT scores; Science doubles Mathematics and Physical Sciences; several other faculties use APS as FPS. A single institution-wide six-best-subject calculation is therefore insufficient.

The branch now keeps UCT in `review-required` and returns no numeric APS until course-required APS slots and faculty-specific FPS/NBT logic are implemented and tested. This avoids treating the old generic UCT formula as a verified 2027 calculation.

Sources:
- https://diploma.uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf
- https://connect.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf

### Scope boundary

Only UP's and NWU's general 2027 APS conversion methods are currently marked verified in the catalogue. That does **not** verify every programme threshold or compulsory subject rule. Each programme must have its own dated official source record before it can show `qualify` or `close`. UCT and Wits remain blocked for programme-aware APS slot/FPS handling; UKZN remains under review because its official 2027 prospectus has a scoring-table contradiction. No blanket verification has been applied to UWC, Stellenbosch, UJ, or the remaining universities.


### Wits and UWC follow-up checks

The current official Wits entry-requirements page says its APS uses the best seven subjects including Life Orientation, requires English, uses additional points for English and Mathematics, includes further-studies/Advanced Programme subjects, and requires faculty-specific subjects to be included. Since compulsory APS slots depend on the chosen programme/faculty and the current profile-to-score API is university-wide, Wits is now forced to `review-required`; no numeric score is exposed until course-aware subject selection is implemented. The generic Mathematics requirement was removed from Wits profile completeness because Wits only makes Mathematics compulsory for many numerate programmes, not every programme.

Source: https://www.wits.ac.za/undergraduate/entry-requirements/

The current official UWC APS calculator describes a seven-subject profile: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation, and the best three other subjects. It also gives separate point columns for English, Mathematics, Life Orientation and other subjects; Mathematical Literacy is scored in the other-subject column. The profile validator now enforces those seven subject slots before UWC can become ready. UWC is still not marked as 2027-verified because the live calculator page does not provide a dated 2027 source record.

Sources:
- https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- https://www.uwc.ac.za/admission-and-financial-aid/admission-support-services


### NWU 2027: corrected a previously incorrect generic eight-point mapping

The earlier catalogue mapped NWU to `standard8`, incorrectly implying the general NSC APS awards eight points for marks of 90% or above and requires English plus Mathematics/Mathematical Literacy in its general APS slots. The official NWU 2027 Grade 12 Prospectus says the APS is the six best Grade 11 or 12 subjects, excluding Life Orientation, and its published example totals 36 from six subject points (72→6, 69→5, 85→7, 82→7, 69→5, 76→6). Its bachelor requirements separately state the NSC must meet bachelor access, at least 50% in four 20-credit subjects, and faculty subject-specific requirements including language of learning and teaching at 50%.

The product branch now has a dedicated `nwu` method using the NSC 1–7 scale, six best subjects, and no universal English/Mathematics APS slot. The NWU university record is marked verified for 2027 from the official prospectus and the result panel links to that source. Programme thresholds and compulsory subject rules remain unverified until each course has its own dated official source record.

Source: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf (pages 5–6).

### Browser-storage fallback

The profile hook now distinguishes unavailable browser storage from corrupt saved JSON: when `localStorage.getItem` throws, BOKAMOSO starts with an empty in-memory profile and keeps working; when saved JSON is malformed, it creates a visible invalid row so the learner can correct it. Writes remain guarded as well. This is code-inspected and type/build-checked, but browser tests for private mode, disabled storage, quota errors, and malformed legacy records are still outstanding.


## Additional learner-safety corrections — 18 December 2026

### Blocked APS values are no longer presented as zero

A review of the results component found that the calculation layer correctly returned incomplete, invalid, unverified, or review-required, but the display still rendered the default numeric total of zero for some of those states. The top APS cards and university section heading now show a readiness label and the first correction/review reason unless readiness is ready. An empty programme catalogue is also identified as missing catalogue data rather than being shown as zero programmes requiring a higher score.

The Guide chat now uses the same readiness result: paused calculations are described as unconfirmed, not as a negative eligibility decision. Institution-specific band advice is withheld when the method is not verified for the selected intake. It only gives the verified 2027 UP/NWU 1–7 band explanation when the appropriate calculation is ready.

### NSC certificate pattern is separated from higher-education admission

The prior NSC estimator treated English as a proxy for the language of learning and teaching (LoLT) when labelling Higher Certificate, Diploma, and Bachelor's access. The Department of Basic Education distinguishes the national NSC pass pattern from higher-education minimum requirements, which refer to the language of learning and teaching of the specific higher-education institution. BOKAMOSO no longer infers that requirement from English. The banner now reports only an estimated national NSC certificate subject pattern and explicitly says that this is not an institution or programme admission decision.

Official reference: https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx

The estimator was extracted into src/lib/nscPass.ts and regression tests were added for the English/LoLT separation and Home Language requirement. The calculation is still an estimate and should be checked against current official policy before being treated as a certificate determination.


## UKZN 2027 prospectus discrepancy — held for review

The official UKZN 2027 Undergraduate Prospectus confirms that Life Orientation is excluded and that the general NSC-Deg APS adds the ratings of the other six subjects; approved subjects listed in the prospectus have equal weight. It then gives a table in which an NSC result of 80–100% receives 7 UKZN APS points. However, the prose immediately above that table says UKZN awards eight points to a subject at 90–100%. Those statements conflict. The same page says that, where more than seven subjects were taken, the calculation is English (HL or FAL) plus Mathematics or Mathematical Literacy plus the best four other subjects, excluding LO and Mathematics Paper 3.

Source: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf (printed prospectus pages 15–17; especially page 17).

**Decision:** UKZN remains `review-required`; its scale label is now “official scale under review” and its catalogue max is unset. Do not promote the current 8-point formula to verified until the discrepancy is clarified against an official, authoritative correction or directly confirmed by UKZN. The broader programme-specific requirements also remain separately unverified.


### UKZN source cross-check — no promotion based on a testing calculator

UKZN's official 2027 prospectus page 17 contains the 7-versus-8-point discrepancy described above. UKZN's current College of Agriculture, Engineering and Science APS calculator displays an eight-point scale (90–100% = 8), but the calculator itself warns that it is in a testing phase and may not yet be accurate. It is faculty-scoped and cannot safely be used as a universal correction to the 2027 prospectus. The code now stores the official 2027 prospectus URL as a source under review, exposes that link with an explicit “method under review” label, and continues to suppress the numeric APS. No learner-facing result is inferred from the test calculator.

Reference: https://caes.ukzn.ac.za/registration/undergraduate/caes-aps-calculator/


### NSC threshold correction — basic certificate pass versus higher-education endorsement

A further source check of the DBE's 2025 National Senior Certificate Examination Report, Table 3.7.2 (printed page 29), showed that the NSC certificate column is lower than the Higher Certificate admission column. The basic certificate pattern is 40% in three subjects, one being an official-language Home Language, and 30% in three other subjects, with a pass in at least six subjects and the stated SBA condition for a failed subject. The 2025 report separately lists Higher Certificate, Diploma and Bachelor's thresholds, and specifies institution Language of Learning and Teaching (LoLT) for higher-education access.

The estimator was corrected accordingly:
- It reports only an estimated NSC certificate pattern, never Higher Certificate/Diploma/Bachelor eligibility.
- It requires seven entered results and exactly one Home Language entry.
- If a mark is below 30%, it returns “Review SBA evidence” instead of confirming a pass, because the app does not collect SBA submission evidence or verify condonation/concessions.
- It no longer infers an institution's LoLT from English.

Sources:
- DBE FAQ: https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx
- DBE 2025 NSC Examination Report, Table 3.7.2, printed page 29: https://www.education.gov.za/Portals/0/Documents/Reports/2025%20NSC%20Examination%20Report.pdf


### NWU bachelor entry: general four-subject rule is now separate from programme minima

The NWU 2027 Grade 12 prospectus states that Bachelor admission requires a National Senior Certificate with Bachelor's Degree endorsement, at least 50% in any four NSC 20-credit subjects, and the programme/faculty-specific subject requirements. The six-subject NWU APS (excluding Life Orientation) is a separate calculation; it does not replace those additional Bachelor entry conditions.

The matching engine now supports subject-count requirements. NWU degree records have the four-subject-at-50% rule as an additional check, excluding Life Orientation. Regression tests cover a profile with only three qualifying subjects (even when LO is 100%) and a profile with four. This is an additional academic gate; it does not verify capacity limits, final selection ranking, or any campus-specific language-of-learning rule. Records still marked review-required remain blocked from confirmed matches.

Source: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf (2027 prospectus, general Bachelor's admission section, pp. 5–6).


### NWU 2027 programme-source subset

The official NWU 2027 Grade 12 prospectus has now been used to replace the previous generic NWU catalogue rows with narrower programme records. These are the only NWU programme rows currently marked verified in this branch:

| Programme record | Minimum NWU APS | Source-backed programme subject minima | Campus |
| --- | ---: | --- | --- |
| BEng (Engineering) | 34 | Mathematics 70%, Physical Sciences 70%, Afrikaans or English 60% | Potchefstroom |
| LLB | 34 | Home Language 60%, First Additional Language 60%, Mathematics 40% or Mathematical Literacy 60%, English LoLT 50% | Mahikeng, Potchefstroom |
| BCom (Accounting) | 24 | Mathematics 40%, English 50% | Vanderbijlpark |
| BSc (Computer Science and Mathematics) | 26 | Mathematics 60%, Physical Sciences 50%, English 50% | Mahikeng, Potchefstroom, Vanderbijlpark |

All NWU bachelor records also carry the prospectus's general requirement of at least four NSC 20-credit subjects at 50% or higher, separately from the six-subject APS calculation and programme-specific marks. Life Orientation is excluded from that subject count. The new matcher supports both alternate subject thresholds (for example Maths 40% or Maths Literacy 60%) and multi-subject count rules.

The BCom Chartered Accountancy record remains review-required because its Mathematics threshold depends on whether Grade 12 Accounting was taken and its language minimum depends on the chosen campus. Other grouped BCom, BEd and BA catalogue rows also remain review-required where programme/campus/language combinations have not yet been split into exact records. The catalogue therefore does not claim to cover every programme offered by NWU.

Source: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf (general bachelor entry pp. 5–6; programme-specific faculty tables).


## Current APS-source audit — 18 December 2026

The APS directory was rechecked against current official pages. The status labels below describe what BOKAMOSO is allowed to calculate, not a judgement about the institution's admissions process.

- **UP 2027 — general method verified:** the six highest recognised 20-credit subjects, NSC 1–7 scale, excluding Life Orientation. Programme-level rules remain separate.
- **NWU 2027 — general method verified:** the six best eligible NSC subjects, NSC 1–7 scale, excluding Life Orientation. The four-at-50 bachelor gate and programme-specific minima are implemented separately.
- **UCT 2027 — source linked, calculation review-required:** the official guide requires English and programme-specific APS slots; faculty FPS rules differ. No institution-wide number is exposed.
- **Wits — current official rule page linked, calculation review-required:** the current page confirms best seven including Life Orientation and Further Studies subjects, English, and faculty-specific compulsory APS slots. Programme-aware slot selection is still missing.
- **UJ — method pending:** the live official calculator exposes first language, second language, Mathematics/Mathematical Literacy and three other subjects, and says only marks above 10% are included. It does not publish the point-conversion table or a dated 2027 formula on the public page. BOKAMOSO no longer guesses that UJ uses a generic 7-point method.
- **UWC — source linked, intake-year review-required:** the live calculator gives seven slots and a dedicated points table; Mathematics Literacy is scored in the other-subject column. The page does not state a specific 2027 intake year, so the result remains blocked.
- **Stellenbosch — programme-specific review-required:** general bachelor entry and individual programme averages/subject requirements are different layers. Some current programme pages show a six-subject average based on LoLT plus five best 20-credit subjects excluding LO and Maths Paper 3. The average logic now restricts the LoLT slot to English or Afrikaans; no single 2027 institution-wide score is released.
- **UKZN 2027 — review-required:** the published prospectus prose, table and testing-phase faculty calculator do not yet provide a consistent, authoritative institution-wide answer for the 90–100% band. Its source is visible, but its score is suppressed.

Official references:
- UJ live APS calculator: https://ulink.uj.ac.za/apscalc/index.html
- Wits undergraduate entry requirements: https://www.wits.ac.za/undergraduate/entry-requirements/
- UWC live APS calculator: https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- Stellenbosch undergraduate admission and selection requirements: https://www.su.ac.za/en/apply/undergrad/apply-0/admission-and-selection-requirements
- UCT 2027 NSC admissions guide: https://diploma.uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf

**Product safeguard:** a live webpage is not automatically treated as a dated intake-year source. A formula can be shown as verified only when its method, year and official provenance are sufficient for the selected intake. Programme thresholds remain a separate source-verification gate.


### Profile persistence tests — safe fallback and correction states

Profile restoration and persistence were extracted into pure helpers in `src/lib/profileStorage.ts`, so the safety behavior can be tested without pretending a Node unit test is a real browser test. The regression suite now checks:
- Valid saved data is parsed and normalized.
- Malformed JSON creates an invalid correction row instead of a trusted profile.
- A saved out-of-range mark (for example 101) is preserved for correction and rejected by profile validation.
- A blocked/unavailable storage read falls back to the in-memory empty profile.
- A blocked/quota-exceeded storage write returns failure without breaking the active session.

Browser acceptance for private browsing, browser-level disabled storage and actual quota behavior remains a separate outstanding gate.


## Additional data-integrity and NWU campus checks — 18 December 2026

### Prevent duplicate rows from inflating programme count rules

The standard matcher validates learner profiles before evaluating a programme, so duplicate subjects already block a normal match. The exported subject-count evaluator is also used directly in tests and future tools, however. It now fails closed when duplicate keys are passed to it rather than counting the same subject twice toward NWU's four-20-credit-subjects-at-50% gate.

The static catalogue validator now checks both sides of programme provenance: a verified programme must have its own four-digit year and HTTPS source, and its parent institution must also have a verified four-digit method year and HTTPS source. This closes a gap where a programme could have been marked verified while its institution-level evidence fields were missing.

### NWU BSc Computer Science and Mathematics split by campus language

The 2027 prospectus gives the same general BSc Computer Science and Mathematics APS (26), Mathematics threshold (level 5 / 60–69%), Physical Sciences threshold (level 4 / 50–59%) and campus list (Mahikeng, Potchefstroom and Vanderbijlpark). It also states that Mahikeng teaching is in English, Vanderbijlpark teaching is in English (with some dual-language modules), and Potchefstroom teaching is in Afrikaans unless otherwise indicated. It notes that educational interpreting into English is available in modules where requested and that students can answer assessments in either English or Afrikaans.

The previous grouped catalogue entry applied an English 50% requirement to all three campuses. That was not safe for Potchefstroom. The catalogue now has separate Mahikeng and Vanderbijlpark records with the English language-of-instruction minimum, plus a separate Potchefstroom record held in review because the prospectus does not clearly explain how an applicant using educational interpreting should satisfy the general language-of-learning requirement for this specific programme. This avoids an English-only false negative at Potchefstroom and avoids guessing that the interpreting option removes the Afrikaans language-of-instruction condition.

Official source: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf (printed pages 16–19; programme and campus language tables).

### Verification status

These are code/data safeguards on the product delivery branch. The updated PR requires a passing exact-head test, lint, type-check and production build before the change is considered CI-validated. They are not yet merged into main or deployed.


## Additional 2027 admissions and subject-data corrections — 18 December 2026

### NWU BEng fields are individually discoverable

The official 2027 NWU prospectus lists six BEng fields at Potchefstroom: Chemical Engineering, Electrical and Electronic Engineering, Computer and Electronic Engineering, Mechanical Engineering, Industrial Engineering, and Mechatronic Engineering. The published minimums are shared across the six: APS 34, final Grade 12 Mathematics 70%, Physical Sciences 70%, and Afrikaans or English at 60% (HL or FAL). The general NWU bachelor's admission rule also requires four recognised 20-credit subjects at 50% or higher, excluding Life Orientation.

The catalogue now stores six distinct programme records, each with its own stable ID, career examples, Potchefstroom campus, identical verified thresholds, and the same official 2027 prospectus citation. This avoids presenting a generic “BEng” card when the learner is choosing a specific engineering field.

Source: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf (printed page 28).

### Missing DBE-approved FET subjects added to the learner profile

A review of the DBE's current CAPS FET subject directory and PAT subject list found that the initial selector omitted several approved school subjects. The canonical subject list now includes Agricultural Management Practices, Agricultural Technology, Dance Studies, Design, Equine Studies, and Hospitality Studies. These are accepted by the runtime profile validator and included in the shared NWU APS worked example (Dance Studies) so the example uses the same subject named in the official prospectus.

Sources:
- https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements%28CAPS%29/CAPSFET.aspx
- https://www.education.gov.za/Curriculum/PracticalAssessmentTasks.aspx

The selector still does not claim to enumerate every approved non-official language offering. That should be treated as a separate coverage check against the DBE's approved language list before the subject directory is described as exhaustive.

### Admissions guidance no longer repeats generic dates or unsupported APS formulas

The Guide's application response no longer quotes a general April–June opening window, June–September closing window, or R100–R300 application fee range. It directs learners to the current official institution/programme portal because dates and fees vary by intake, campus, qualification and selection programme. NSFAS and NBT responses now direct learners to check the current rules and exact programme requirements rather than assuming universal eligibility or NBT requirements.

The Guide's APS explanation is now generated from the selected institutions' calculation readiness. It shows a numeric value only when the current formula is ready for the learner's intake; otherwise it shows the reason the score is paused. It no longer repeats the previous blanket claim that every UKZN/NWU calculation uses an eight-point scale or that all universities use one fixed six/seven-subject formula.


## Production HTTP smoke test added — 18 December 2026

The root web-quality workflow now serves the actual Vite production bundle with `vite preview` and runs `scripts/smoke-web.mjs`. It checks that the generated HTML has the expected title/root element, discovers and fetches the bundled JavaScript and CSS assets, fetches and parses the PWA manifest, validates all declared app icon URLs, and verifies the service worker script and fetch handler. The check is dependency-free and uses Node's built-in fetch and assertions.

The run on the exact PR head `374ef2240f0e656f1a1384672782f7dbfb47545e` passed: 49 regression tests, ESLint, TypeScript/Vite build, and the production HTTP smoke test. This proves those static resources are served by the built preview; it is **not** a browser UI interaction test, responsive design test, accessibility audit, or live GitHub Pages deployment check.


## Dependency security remediation — 18 December 2026

The original root dependency installation reported 18 audit findings: 1 low, 4 moderate, 11 high and 2 critical. The production-only audit identified two high findings in the production dependency tree: Lodash (transitive through Recharts) and Zod (direct). The lockfile was updated to Lodash 4.18.1 and Zod 4.6.7 using semver-compatible `npm audit fix --omit=dev`; the production audit then returned zero findings.

A separate full-tree audit initially identified 16 remaining development/build-tool findings (1 low, 4 moderate, 9 high and 2 critical). The direct TypeScript ESLint toolchain was updated to `typescript-eslint@8.76.0` and the lockfile reconciled with `npm install --package-lock-only`; the remaining semver-compatible audit fixes were then applied without a force upgrade. The resulting full lockfile audit reports **zero vulnerabilities across all severities**. Locked versions include Vite 7.3.8, PostCSS 8.5.35, TypeScript ESLint 8.76.0, Lodash 4.18.1 and Zod 4.6.7.

The one-time remediation workflows were removed after use. The permanent web-quality workflow now runs the production-only high/critical audit and records a full dependency-tree JSON audit summary for review. On exact PR head `38bc11f16aa538447661b2f936c651ee58def5eb`, both GitHub Actions run #297 (push) and #298 (pull request) passed. The PR run completed 49 tests (49 passed, 0 failed), ESLint, TypeScript/Vite build, the production HTTP smoke test, the production audit and the full-tree audit; the full-tree count was 0 low, 0 moderate, 0 high and 0 critical.

This is a dated lockfile audit, not a guarantee that future advisories will not be published. The CI audit must remain enabled and be repeated on dependency changes and before releases.


## UP 2027 programme-level source verification — 18 December 2026

The official University of Pretoria 2027 application-requirements tables were checked against the programme entries, rather than treating the general six-subject APS formula as proof that the programme thresholds were correct.

The following existing catalogue entries were corrected where their former thresholds were too low or their programme labels combined distinct routes: MBChB, four-year BEng, LLB, BA Law, the three-year BCom, BEd, and related programme groups. The catalogue now separates the five-year BEng foundation route (formerly ENGAGE), the four-year BCom route, and BCom Accounting Sciences rather than hiding their different minimums inside broad records.

The branch now has dated 2027 official source metadata for 18 UP programme records, including:
- MBChB: APS 35; English 60%; Mathematics 70%; Physical Sciences 60%.
- Four-year BEng disciplines: APS 35; English 60%; Mathematics 70%; Physical Sciences 70%.
- Five-year BEng foundation route: APS 33; English, Mathematics and Physical Sciences each 65%.
- LLB: APS 35; English 70%.
- BCom specialising in Law: APS 32; English and Mathematics each 60%.
- BA Law: APS 34; English 60%, from the UP Faculty of Law's 2027 infographic.
- BCom three-year route: APS 30; English 60%; Mathematics 50%. Four-year route: APS 26; English 50%; Mathematics 40%.
- BCom Accounting Sciences: APS 34; English 60%; Mathematics 70%.
- BEd: APS 28; English 50%.
- BSc Computer Science: APS 30; English 60%; Mathematics 70%.
- Nursing: APS 28; English 50%; Mathematics 50%; Life Sciences 50% (the source explicitly says not Physical Sciences).
- Physiotherapy, Occupational Therapy and Diagnostic Radiography: APS 30; English, Mathematics and Physical Sciences each 50%.
- Dental Surgery: APS 35; English 60%; Mathematics 70%; Physical Sciences 60%.

The records carry their 2027 source URL/year and are still subject to each faculty's selection, capacity and supplementary requirements. “Verified” here means the minimums encoded in these catalogue records match the cited 2027 published table; it does not mean a learner is guaranteed an offer. Programme match results retain the separate course-specific minimum and disclaimer.

Official sources:
- UP 2027 application requirements tables: https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf?VersionId=vw30gCBk2BMAXzOhFSBflmkFOHOMFOoa
- UP Faculty of Law 2027 infographic (BA Law): https://drupalwebprod-files.up.ac.za/Public/2026-02/UP_Law%202027_infographic_How%20to%20choose_web.pdf?VersionId=_2hLza01KEwN_L9uT7e4eOyphwM0lLkp

Four new regression tests now check the converted programme minimums, the special foundation/extended pathways, strict Physical Sciences versus Life Sciences treatment, and source-backed BEng programme matching. The website catalogue validator also checks that a “verified” programme has a secure 2027 source and a verified matching institutional APS method.


## UWC 2027 APS and programme catalogue verification — 18 December 2026

The official UWC 2027 admissions criteria publish a dated weighted APS table and the live official calculator specifies the seven subject slots. The university-level method is now source-verified for the 2027 intake in the code: English and pure Mathematics use the dedicated 0–15 points column, Life Orientation uses the 0–3 column, and the remaining subjects use the 0–8 column. Mathematical Literacy is placed in the other-subject column rather than the pure Mathematics column. The seven slots are English, another language, Mathematics or Mathematical Literacy, Life Orientation, and the best three other subjects. The computed maximum is 65.

The older UWC course catalogue contained broad and undated thresholds and a Medicine entry not listed in the UWC 2027 admissions criteria. Those records were replaced with 22 named 2027 programme entries from the official admissions criteria. The entries distinguish separate qualifications and routes and carry the 2027 official source URL/year. Encoded requirements now use alternative subject routes (for example Mathematics 50% **or** Maths Literacy 70%), explicit Life/Physical Sciences minima, faculty language criteria, and conditional Accounting rules where the source permits Mathematics 60% in place of Accounting 60%.

Selected programme examples from the 2027 source:
- Social Work: 34 UWC points; English HL 50% or FAL 60%; another language 50%; Mathematics 40% or Maths Literacy 50%.
- Community Development: 30 points with the same listed language and maths alternatives.
- Physiotherapy: 39 points; Mathematics 50% or Maths Literacy 70%; Life Sciences and Physical Sciences both 50%.
- Nursing: 30 points; Mathematics 50% or Maths Literacy 70%; Life Sciences 50%.
- BCom Accounting (three-year): Mathematics 50% and Accounting 60%, with Accounting waived where Mathematics is at least 60%.
- LLB and BA Law: 37 points, subject to the faculty language and maths/maths-literacy alternatives.
- Pharmacy: 38 points; Mathematics, Physical Sciences and Life Sciences each 50%.
- Dental Surgery: 40 points; Mathematics, Physical Sciences and Life Sciences each 50%.
- Oral Health: 33 points; Mathematics 40% or Maths Literacy 50%; Life Sciences 50%.

Source: https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf. The general points conversion is also exposed through UWC's official calculator: https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator.

The shared language-neutral APS contract now includes a UWC 2027 seven-subject maximum vector alongside the UP and NWU vectors. This gives the future Android and iOS calculators a common UWC test case instead of reimplementing the weighted table independently. New tests check the UWC maximum score, the Math Literacy points column, the 22 catalogue records and their source metadata, Social Work alternative entry thresholds, the Accounting/Mathematics conditional rule, and the separate Life/Physical Sciences requirements for Physiotherapy.

A source-backed programme minimum is not an admission guarantee; selection, capacity, campus, deadlines, and any additional faculty requirements remain controlled by UWC. The catalogue currently records the general entry criteria explicitly shown in the 2027 admissions document and does not infer unstated selection extras.


### UWC 2027 catalogue expansion and ambiguous-route handling

The UWC 2027 source was used to add a further ten programme/route records: BAdmin, four-year BCom Accounting, BA/BTh, BLIS, and six Education routes. The current UWC catalogue therefore contains 32 grouped programme/route records, not an assertion that every major or specialisation offered by UWC is individually listed.

Newly encoded rows follow the official 2027 table:
- BAdmin three-year: 30 UWC points; English 50%; another language 40%; Mathematics 40% or Maths Literacy 60%.
- BCom Accounting four-year: 30 points; English and another language 40%; Mathematics 40% and Accounting 50%, with Accounting waived at Mathematics 50%.
- BA/BTh: 35 points; English 50% and another NSC subject 50%.
- BLIS: the BA/BTh baseline plus Mathematics 40% or Maths Literacy 50%.
- Education: 33 points; separate subject and language minima encoded for Accounting/EMS/Maths, Maths/Maths Literacy/Natural Science, Languages with Life Orientation, Languages with Mathematics, and Languages with Social Sciences.

The official PDF's Foundation Phase BEd row contains ambiguous Mathematics/Maths Literacy wording in the text extraction ("Maths AND Maths Code 3 OR Maths Literacy Code 5"). BOKAMOSO includes the programme as a 2027 source-backed entry but marks its programme rule as review-required, so it cannot be presented as a confirmed match until the original table notation is manually resolved. This is intentionally not inferred from the neighbouring Education rows.

The test suite now checks the four-year BCom Accounting exception, BA/BTh and BLIS subject rules, and the Foundation Phase review state. The UWC catalogue count test also enforces that only that ambiguous route is held for review while the other source-checked records remain verified.

### Near-miss labels tightened to a measurable rule

A second code audit found that the old matcher labelled a course "Within reach" whenever exactly one subject requirement was missed, even if the mark was far below the published minimum. The matcher now records the actual mark shortfall: it only treats an entered subject requirement as a near miss when it is no more than 10 percentage points below the threshold. For subject-count requirements, a near miss requires exactly one additional qualifying subject and the best remaining subject to be within 10 points of the minimum. Missing subjects and larger gaps remain "Not yet" rather than "Within reach". The APS-only near-miss rule remains a maximum of two APS points short with all subject requirements met.


### NSC estimate follow-up — multiple Home Languages

A further edge case was identified during the NSC rule review: the previous implementation required exactly one Home Language row and therefore blocked learners who legitimately offer more than one official language at Home Language level. The estimate now requires at least one Home Language and checks whether any such subject reaches 40%, while still requiring two other subjects at 40% and the remaining three subjects at 30% or higher. Regression tests cover multiple Home Languages, reordered subject rows, a Home Language below 40%, and a profile with no Home Language identified.

This follows the DBE's published NSC minimum pattern and the National Curriculum Statement regulations, which explicitly address candidates offering more than one official language at Home Language level. This remains a marks-based estimate only; BOKAMOSO cannot verify SBA submission, condonation, concessions, or the final Umalusi certificate. Official references: [DBE NSC FAQs](https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx) and [NCS Regulations, Grade R–12](https://www.education.gov.za/Portals/0/Documents/Policies/Regulations%20Pertaining%20to%20the%20National%20Curriculum%20Statement%20Grade%20R%20to%2012%20Nov%202015.pdf).


## Unsupported APS configuration hardening — 18 December 2026

A further fail-closed review identified a runtime edge case: the TypeScript APS method union protects normal compile-time records, but it cannot protect against malformed runtime institution data or a future method key being introduced before its calculator is implemented. The APS readiness gate and calculation switch now explicitly return `unverified` with a zeroed, empty result for unsupported method values. This prevents an unknown method from falling through to an apparently ready state or an undefined calculation result.

A dedicated regression test supplies an unsupported method at runtime and asserts that readiness is `unverified`, the numeric total remains zero, and no subjects are counted. This is an additional guard; it does not verify any new university formula or enable any previously blocked institution.

The latest CI run for this addition is tracked on the exact PR head. Merge and deployment remain blocked until the full quality workflow completes successfully and the remaining P0 acceptance work is reviewed.

## 18 December 2026 — learner wizard navigation acceptance follow-up

A further UI-level bypass was identified while reviewing the learner journey: the progress indicators were clickable tabs that changed the wizard step directly. This allowed a learner to jump from the introductory step to institution selection without visiting the marks step, bypassing the intended wizard validation gate.

The development branch now:
- Allows progress navigation backwards, or forwards by only one step at a time.
- Disables future progress tabs unless the current step's validation permits advancing.
- Requires six distinct, valid, marked subjects including English before leaving the marks step. Institutions with a seven-subject requirement still report their own additional missing-input state.
- Adds pure navigation tests for backward movement, sequential advancement, validation blocking, and invalid step indexes.

This closes the progress-tab route around the wizard's marks gate at code level. It does not replace the independent calculation-boundary checks, nor does it complete browser interaction testing with keyboard, touch, reload, localStorage-disabled, and quota-error scenarios.
