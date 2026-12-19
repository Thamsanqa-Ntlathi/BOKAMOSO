# APS calculation audit — 19 December 2026

## Scope

This review covers the institutional NSC subject-mark calculations in BOKAMOSO. It does not certify every programme threshold, faculty exception, selection score, NBT condition, or course record in the catalogue. Programme-level requirements remain a separate data-quality task.

Scores are intentionally held back where official material is incomplete or contradictory. Knowing a general institutional formula does not automatically make a course-specific calculator safe to enable. The subject selector now includes Home Language and First Additional Language entries for all 11 official South African languages, as set out in the DBE CAPS FET language documents.

## Methods currently enabled

| Institution | Implementation | Main subject-selection rule |
| --- | --- | --- |
| University of Cape Town (UCT) | Enabled; course-specific estimates include the compulsory subject groups recorded for each course | Six subjects; English and programme-required subjects must be included; Life Orientation and Advanced Programme subjects are excluded; a mark below 40% contributes 0. |
| University of the Witwatersrand (Wits) | Enabled; course-specific estimates include the compulsory subject groups recorded for each course | Best seven, including Life Orientation; English and pure Mathematics use the weighted column, while Mathematical Literacy is scored as an other subject. |
| University of Pretoria (UP) | Enabled | Six recognised 20-credit NSC subjects, including non-designated subjects; Life Orientation is excluded; standard NSC 1–7 points. |
| University of the Western Cape (UWC) | Enabled | Fixed seven: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation, and the best three other subjects. Mathematical Literacy uses the other-subject points column. |
| University of South Africa (UNISA) | Enabled | Six recognised 20-credit subjects; Life Orientation is excluded; NSC 1–7 points; maximum 42. |

### Completeness safeguards

- The calculator tracks whether all required subject slots have been entered. An incomplete result cannot be labelled “You qualify” or “Within reach”.
- UCT and Wits course comparisons calculate the APS using the subject requirement groups currently recorded for that course. Their headline institution figures are labelled as general estimates.
- Subject prerequisites and minimum marks are checked separately from the APS. An APS minimum is not an admission guarantee.
- Missing compulsory subjects are not guessed. Institutions with unverified or unresolved scoring rules remain disabled.

## Methods deliberately held pending

### UKZN — conflicting 2027 point bands

The official 2027 prospectus confirms the six-subject structure: English HL/FAL, Mathematics or Mathematical Literacy, and the best four other subjects; Life Orientation and Maths Paper 3 are excluded. However, the prospectus text says 90–100% earns eight points while the adjacent table lists seven points for 80–100%. The calculator remains disabled until UKZN clarifies the conflict.

### NWU — compulsory subjects vary by qualification

The Admissions Policy defines an APS as three compulsory 20-credit NSC subjects for the qualification plus the next best three, excluding Life Orientation. The compulsory trio varies by qualification. BOKAMOSO has not yet mapped the authoritative trio for every listed course, so a generic best-six score would be misleading.

### Stellenbosch University — programme-specific selection scores

Stellenbosch selection scores differ by qualification and faculty. The Faculty of Engineering FAQ describes the BEng selection score as Mathematics percentage + Physical Sciences percentage + six times the average of the six best matric subjects, excluding Life Orientation and Mathematical Literacy. That formula cannot be presented as a universal Stellenbosch APS.

### University of Johannesburg — current intake not yet confirmed

The official UJ APS calculator identified during this review is labelled for the 2022 undergraduate prospectus. It is not sufficient evidence to certify the current 2027 method and programme exceptions. The live score remains pending until the current-cycle official rules are confirmed.

### Remaining institutions

MUT, UFH, SMU, SPU, TUT, UNIZULU, DUT, VUT, CPUT, CUT, NMU, Rhodes, UFS, UL, UMP, UNIVEN and WSU remain pending until a current official source establishes the scoring bands, subject count, exclusions, compulsory subjects, and faculty/qualification exceptions needed by the calculator.

## Primary sources checked

- DBE CAPS FET language levels and official languages: https://www.education.gov.za/Portals/0/CD/National%20Curriculum%20Statements%20and%20Vocational/CAPS%20FET%20_%20HOME%20_%20ENGLISH%20GR%2010-12%20_%20WEB_5478.pdf
- UCT eligibility and APS rules: https://uct.ac.za/students/applications-admission-requirements/eligibility-admission
- Wits entry requirements and APS table: https://www.wits.ac.za/undergraduate/entry-requirements/
- UP 2027 programme information: https://www.up.ac.za/uponline/pdf/generator/study_programmes/67497
- UP APS scale and 20-credit subject explanation: https://www.up.ac.za/media/shared/434/ZP_Files/become-a-proud-tuks-student.zp70841.pdf
- UWC official APS calculator: https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- UWC 2027 admission criteria: https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf
- UNISA 2027 general admission requirements: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/
- UKZN 2027 undergraduate prospectus: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf
- NWU Admissions Policy: https://www.nwu.ac.za/sites/www.nwu.ac.za/files/files/i-governance-management/policy/2025/7P_7.1_Admissions-Policy-approved-Council-13-March-2025.pdf
- Stellenbosch Faculty of Engineering FAQ: https://blogs.sun.ac.za/open-day/files/2026/03/Faculty-FAQ-Eng.pdf
- UJ APS calculator (2022 document; not treated as current-cycle confirmation): https://online.uj.ac.za/hubfs/APS%20Score%20Calculator%202022.pdf

## Review status

Reviewed 19 December 2026. Changes are on the review branch `aps-audit-2026-12-19`; they have not been merged into `main` or deployed.

## Build and lint status

The TypeScript/Vite production build has passed after the scoring implementation changes. The repository-wide lint command currently reports existing violations in the duplicated legacy application tree and shared UI components; CI therefore lints the seven application files touched by this review, while full repository lint cleanup remains separate technical debt.

Dependency note: the original lockfile reported 18 npm audit findings (2 critical, 11 high, 4 moderate and 1 low). A non-forced, semver-compatible lockfile update was committed on this review branch, upgrading affected Vite, PostCSS, Zod, cross-spawn and transitive packages without changing declared package ranges. CI then reported 0 critical, 0 high and 7 moderate findings, all in the TypeScript ESLint tooling chain. A separate `npm audit --omit=dev` step has been added to verify the production dependency tree independently; its result is being checked by the latest workflow run.

## Addendum — programme-level selection checks and current 2027 rules

Further review of the official 2027 UCT prospectus exposed important differences between the simple six-subject APS and faculty selection scores. The calculator must not present a raw APS as a final admission prediction:

- UCT's general APS uses six subject percentages, excludes Life Orientation and AP subjects, and includes English plus programme-required subjects. Technical Mathematics and Technical Science are not substitutes for Mathematics and Physical Sciences.
- UCT Health Sciences calculates an FPS out of 900: the six-subject APS plus up to 300 NBT points. MBChB also requires Mathematics and Physical Sciences at 70%, English at 65%, and 70% in the next three best subjects excluding Life Orientation; a 450 APS subminimum applies. NBT performance and the relevant admission band are additional requirements.
- UCT Physiotherapy, Occupational Therapy, Audiology and Speech-Language Pathology have different subject thresholds and NBT conditions. The course records now hold their 2027 subject minimums and APS subminimums, while marking NBT/FPS/WPS conditions as further checks.
- UCT Engineering 2027 thresholds differ by stream and admission band. The catalogue's former generic engineering cut-off was removed; the combined catalogue entry is explicitly marked for manual stream and FPS/WPS verification. NBTs must be written for the faculty but are not used to select Engineering applicants.
- UCT Architecture requires a portfolio score and NBT tests in addition to academic results, so marks alone cannot produce an unconditional qualify result.
- Wits MBChB does not use the general seven-subject APS as its sole selection measure. Its Health Sciences Composite Index combines a five-subject academic result (75%) and NBT performance (25%). The course card is now held for further selection checks rather than automatically saying “You qualify”.
- The UP MBChB record now uses pure Mathematics and Physical Sciences requirements and retains its provisional-selection checks as additional criteria.

The matching engine now supports per-subject minimums, so programmes with different Mathematics and Mathematical Literacy thresholds can be assessed without treating them as interchangeable at one percentage. It also has a separate “Further checks required” status for courses with NBT, portfolio, interview or other external selection components.

**Additional official sources checked:**
- UCT 2027 Undergraduate Prospectus: https://www.student.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf (APS/FPS/WPS methods and 2027 faculty admission bands).
- UCT 2027 NSC admission guidelines: https://degree.uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf
- Wits Medicine and Surgery 2027 course requirements: https://www.wits.ac.za/course-finder/undergraduate/health/medicine-and-surgery/
- UP 2027 MBChB requirements: https://www.up.ac.za/department-enrolment-and-student-administration/pdf/generator/study_programmes/67624

These updates improve the selected UCT and Wits programme records only; the remaining catalogue still requires course-by-course official prospectus verification.