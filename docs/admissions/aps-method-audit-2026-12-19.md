# APS calculation audit — 19 December 2026\n\nUpdated: 24 December 2026

## Scope

This review covers the institutional NSC subject-mark calculations in BOKAMOSO. It does not certify every programme threshold, faculty exception, selection score, NBT condition, or course record in the catalogue. Programme-level requirements remain a separate data-quality task.

Scores are intentionally held back where official material is incomplete or contradictory. Knowing a general institutional formula does not automatically make a course-specific calculator safe to enable. The subject selector now includes Home Language and First Additional Language entries for all 11 official South African languages, as set out in the DBE CAPS FET language documents.

## Methods currently enabled

| Institution | Implementation | Main subject-selection rule |
| --- | --- | --- |
| University of Cape Town (UCT) | Enabled; course-specific estimates include the compulsory subject groups recorded for each course | Six subjects; English and programme-required subjects must be included; Life Orientation and Advanced Programme subjects are excluded; a mark below 40% contributes 0. |
| University of the Witwatersrand (Wits) | Enabled; course-specific estimates include the compulsory subject groups recorded for each course | Best seven, including Life Orientation; English and pure Mathematics use the weighted column (+2 points from 60%); Mathematical Literacy is scored as an other subject. Further Studies (formerly Advanced Programme) subjects also count. Subjects are selected by Wits points, not raw percentage alone. |
| University of Pretoria (UP) | Enabled | Six recognised 20-credit NSC subjects, including non-designated subjects; Life Orientation is excluded; standard NSC 1–7 points. |
| University of the Western Cape (UWC) | Enabled | Fixed seven: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation, and the best three other subjects. Mathematical Literacy uses the other-subject points column. |
| University of South Africa (UNISA) | Enabled | Six recognised 20-credit subjects; Life Orientation is excluded; NSC 1–7 points; maximum 42. |
| University of Johannesburg (UJ) | Enabled | Six NSC/IEB school subjects; Life Orientation is excluded; standard NSC 1–7 bands; maximum 42. Course-level subject minimums are assessed separately. |
| North-West University (NWU) | Enabled with an explicit school-language field | Two official language subjects (one the language of education at HL/FAL level), Mathematics or Mathematical Literacy, plus the next best three 20-credit subjects; Life Orientation excluded; 1–8 points; maximum 48. |
| University of Limpopo (UL) | Enabled; general score estimate | Six recognised 20-credit NSC subjects on the 1–7 scale; Life Orientation excluded; the faculty specifies the subjects counted. |
| University of Venda (UNIVEN) | Enabled | Up to seven highest-marked NSC subjects; Life Orientation and subjects below 40% are excluded; eligible percentage marks are divided by 10; maximum 70. |
| Durban University of Technology (DUT) | Enabled | Six highest NSC achievement levels; Life Orientation excluded; standard 1–7 NSC scale; maximum 42. |
| Tshwane University of Technology (TUT) | Enabled | Six eligible subjects; Life Orientation and Level 1 (0–29%) are excluded; NSC Levels 2–7 scoring; maximum 42. |
| Walter Sisulu University (WSU) | Enabled | English + one other language + four highest remaining subjects; Life Orientation excluded from the general score; eight-point NSC scale; maximum 48. |

### Completeness safeguards

- The calculator tracks whether all required subject slots have been entered. An incomplete result cannot be labelled “You qualify” or “Within reach”.
- UCT and Wits course comparisons calculate the APS using the subject requirement groups currently recorded for that course. Their headline institution figures are labelled as general estimates.
- Subject prerequisites and minimum marks are checked separately from the APS. An APS minimum is not an admission guarantee.
- Missing compulsory subjects are not guessed. Institutions with unverified or unresolved scoring rules remain disabled. NWU requires the learner to identify the language of education in the profile; the chosen HL/FAL mark must be present before the APS is marked complete.

## Methods deliberately held pending

### CPUT — qualification-specific calculation methods

The 2027 prospectus defines three different calculations: (1) the six highest percentage marks, including compulsory programme subjects, excluding Life Orientation, summed and divided by 10; (2) English plus double Mathematics plus double Physical Sciences plus the next best subject, divided by 10; and (3) English plus double Mathematics plus double Accounting plus the next three best subjects, divided by 10. These are not one university-wide method. CPUT must stay pending at institution level until each course entry is tagged to its published formula and compulsory subject requirements. Official source: https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf.

### CUT — calculator structure still incomplete

The current CUT admissions page gives a 0–8 subject table, a maximum one point for Life Orientation, a general admission threshold of 27 and a note that 22–26 may require selection testing. It does not state a sufficiently complete subject-count/selection formula for a safe universal calculator. Keep pending until the official prospectus or calculator's exact rules can be documented. Official source: https://www.cut.ac.za/admission-points-ap.

### UFS — subject-selection rule still unclear

The 2027 prospectus fully states the conversion bands for six academic subjects and the one-point Life Orientation bonus from 60%, but does not explain which six academic subjects to use when a learner has more than six eligible results. The app therefore keeps UFS in `pending` rather than assuming that the six highest marks always apply. Obtain written confirmation or a more explicit current institutional rule before enabling the calculator.

### UKZN — conflicting 2027 point bands; calculator still in testing

The 2027 prospectus confirms that Life Orientation and Mathematics Paper 3 do not count. Its page 17 text says 90–100% earns eight points, but the adjacent table assigns seven points to 80–100% and does not show a separate eight-point row. This is a direct scoring conflict.

UKZN's official College of Agriculture, Engineering and Science APS calculator currently warns that it is in a testing phase and may not provide accurate results. It describes six slots as English, a second language, Mathematics or Mathematical Literacy, and the three highest-scoring remaining subjects. Because the calculator itself is explicitly provisional and the 2027 prospectus contains a contradictory points table, the live UKZN score remains disabled. A dormant estimator is retained in the code for regression work only; it is not used for learners while the institution record is marked pending.


### NWU — policy/prospectus distinction

NWU's Council-approved Admissions Policy (approved 13 March 2025) defines the APS as three compulsory 20-credit NSC subjects plus the next best three. Appendix 2 identifies the compulsory set as two official languages (one the language of education at Home Language or First Additional Language level, with at least 50%) and Mathematics or Mathematical Literacy. It also limits which languages from two official-language groups may be combined. The policy excludes Life Orientation and uses an eight-level points scale, with 8 points for 90–100% and a maximum of 48. BOKAMOSO enforces the LoLT minimum as a separate eligibility gate, checks the 2027 prospectus requirement of at least four NSC 20-credit subjects at 50% or higher across all entered eligible subjects, and prevents a second subject from the same restricted language group from being counted.

The 2027 Grade 12 prospectus gives a learner-facing summary of six best subjects excluding Life Orientation. Because the approved Admissions Policy is the governing instrument and explicitly sets the compulsory subject slots, BOKAMOSO applies the policy's more specific rule and asks learners to select their school language of education. The 2027 course requirements remain a separate yearbook-level verification task; the general APS method is enabled.

### Stellenbosch University — programme-specific selection scores

Stellenbosch selection scores differ by qualification and faculty. The Faculty of Engineering FAQ describes the BEng selection score as Mathematics percentage + Physical Sciences percentage + six times the average of the six best matric subjects, excluding Life Orientation and Mathematical Literacy. That formula cannot be presented as a universal Stellenbosch APS.

### University of Johannesburg — 2027 method verified

UJ's 2027 Undergraduate Prospectus states that the APS is the sum of the achievement ratings of six school subjects and explicitly excludes Life Orientation. The NSC table awards 1 point for 0–29%, 2 for 30–39%, 3 for 40–49%, 4 for 50–59%, 5 for 60–69%, 6 for 70–79%, and 7 for 80–100%. BOKAMOSO therefore uses the six best entered eligible school subjects, with programme-specific English, Mathematics, Mathematical Literacy, Physical Sciences, and other subject thresholds checked separately. The 2027 prospectus also warns that meeting minimums does not guarantee selection due to programme capacity and ranking.

2027 course-level checks added or refined in the catalogue include:

- BEng (Civil, Electrical and Electronic, Mechanical): APS 32; English 60%; Mathematics or Technical Mathematics 60%; Physical Sciences 60%. Technical Sciences are not accepted for this BEng entry. The separate BEngTech programmes have different thresholds and are not represented by this BEng course card.
- Nursing: APS 30; English 60%; Mathematics 50%; Physical Sciences 50%; Life Sciences 50%.
- Diagnostic Radiography: APS 31 with Mathematics; English 60%; Mathematics 50%; Physical Sciences 50%; Life Sciences 60%. Technical Mathematics and Technical Sciences are not accepted.
- BEd Senior Phase/FET Commerce Education — Accounting: APS 28; English Home Language 60% or English First Additional Language 70%; Mathematics 50%. Other teaching specialisations differ.
- BCom Sport Management: APS 23; English 50%; Mathematics 50%.
- Diploma in Sport Management has separate routes: APS 22 with Mathematics (English 40%, Mathematics 40%) or APS 23 with Mathematical Literacy (English 40%, Mathematical Literacy 50%).

These are minimum-entry checks, not admission guarantees. The catalogue intentionally distinguishes Technical Mathematics from Technical Sciences where the prospectus does.

### Remaining institutions

MUT, UFH, SMU, SPU, UNIZULU, VUT, CPUT, CUT, NMU, Rhodes, UFS, UMP and UKZN remain pending until a current official source establishes the scoring bands, subject count, exclusions, compulsory subjects, and faculty/qualification exceptions needed by the calculator. UL and UNIVEN were enabled after the 24 December 2026 source review; DUT, TUT and WSU were enabled from their 2027 prospectuses.

## Primary sources checked

- DBE CAPS FET language levels and official languages: https://www.education.gov.za/Portals/0/CD/National%20Curriculum%20Statements%20and%20Vocational/CAPS%20FET%20_%20HOME%20_%20ENGLISH%20GR%2010-12%20_%20WEB_5478.pdf
- UCT eligibility and APS rules: https://uct.ac.za/students/applications-admission-requirements/eligibility-admission
- Wits entry requirements and APS table: https://www.wits.ac.za/undergraduate/entry-requirements/
- Wits 2027 Guide for Undergraduate Applicants (APS rules and Further Studies inclusion): https://embed-rech-01.dialog.cm/witsmarketing/docs/guide_for_undergrad_applicants_-_2027
- IEB Further Studies (Mathematics, English and Physics) official subject list: https://www.ieb.co.za/assessment/high-schools/further-studies
- UP 2027 programme information: https://www.up.ac.za/uponline/pdf/generator/study_programmes/67497
- UP APS scale and 20-credit subject explanation: https://www.up.ac.za/media/shared/434/ZP_Files/become-a-proud-tuks-student.zp70841.pdf
- UWC official APS calculator: https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- UWC 2027 admission criteria: https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf
- UNISA 2027 general admission requirements: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/
- UJ 2027 Undergraduate Prospectus (APS page 15 and faculty programme tables): https://www.mydigitalpublication.co.za/uj/undergraduate-prospectus-2027/
- NWU 2027 Grade 12 Prospectus (APS pages 4–5): https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf\n- NWU 2027 prospectus minimum bachelor requirement: four NSC 20-credit subjects at 50% or higher (page 4); APS from six best subjects excluding Life Orientation (page 5).
- NWU Council-approved Admissions Policy, 13 March 2025 (sections 6.1 and Appendix 2): https://www.nwu.ac.za/sites/www.nwu.ac.za/files/files/i-governance-management/policy/2025/7P_7.1_Admissions-Policy-approved-Council-13-March-2025.pdf
- University of Limpopo 2027 Undergraduate Prospectus (APS calculation, six faculty-specified 20-credit subjects, Life Orientation exclusion): https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf
- University of Venda 2027 Undergraduate Prospectus (scoring table, below-40 and seven-subject rules): https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf
- University of the Free State 2027 Undergraduate Prospectus (partial method retained pending subject-selection confirmation): https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf
- Tshwane University of Technology 2027 First Year Course Information (Life Orientation and level-1 exclusions; minimum subject count): https://assets.apply.org.za/u-files/Prospectuses/TUT2027.pdf
- UKZN 2027 undergraduate prospectus (APS and scoring-table conflict, pp. 15–17): https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf
- UKZN CAES official APS calculator (explicitly marked as testing): https://caes.ukzn.ac.za/registration/undergraduate/caes-aps-calculator/
- Stellenbosch Faculty of Engineering FAQ: https://blogs.sun.ac.za/open-day/files/2026/03/Faculty-FAQ-Eng.pdf

**Additional official sources checked for this update:**
- DUT 2027 Study Opportunities (top-six NSC APS calculation and programme entry criteria): https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf
- TUT 2027 First Year Course Information (Life Orientation and Level 1 exclusions; six-subject minimum): https://assets.apply.org.za/u-files/Prospectuses/TUT2027.pdf
- WSU 2027 Undergraduate Information Brochure and Admission Requirements (English + second language + four other subjects): https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf
- CPUT 2027 Prospectus (three distinct course-level APS methods): https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf
- CUT admission points guidance (partial method held pending): https://www.cut.ac.za/admission-points-ap

## Review status

Reviewed 19 December 2026; updated with UJ, NWU, UL, UNIVEN, DUT, TUT and WSU 2027 source verification on 24 December 2026. UFS, CUT and CPUT remain disabled where the general method is insufficient or course-specific. Changes are on the review branch `aps-audit-2026-12-19`; they have not been merged into `main` or deployed.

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