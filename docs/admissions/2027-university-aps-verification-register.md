# University admission scoring verification register — 2027 intake

**Research status reviewed:** 17 December 2026  
**Scope:** NSC scoring methods and programme-level subject rules for South Africa's 26 public universities.  
**Current implementation status:** 18 scoring methods enabled; 8 institutions remain deliberately marked `pending`. The programme dataset contains **439 selected university programme records**. Of these, 369 selected 2027 routes cover UL (48), UFS (61), UNISA (2), WSU (64), Nelson Mandela University (15), CPUT (17), TUT (4), UNIVEN (48), VUT (46) and UFH (64). A further 70 selected routes cover UCT, Wits, UP, UJ, UKZN, NWU, UWC and Stellenbosch. This is a selected dataset, not a complete catalogue. Rhodes' score method is enabled, but its programme catalogue remains unconfigured pending a current official programme-requirements source.

This register separates three things that must not be confused: (1) the university-wide score formula, (2) programme-specific subject minimums and score baskets, and (3) selection/capacity decisions. A score match is an estimate against published minimums, not an offer of admission.

## Scoring status and method evidence

The following eight methods were already in the calculator before this work: **UCT, Wits, UP, UJ, UKZN, NWU, UWC and Stellenbosch**. This branch adds ten more verified methods: **UNISA, UL, UFS, WSU, Rhodes, UNIVEN, Nelson Mandela University (NMU), Cape Peninsula University of Technology (CPUT), Durban University of Technology (DUT) and University of Fort Hare (UFH)**. CUT, MUT, SMU, SPU, TUT, UMP, UNIZULU and VUT remain deliberately unscored while material parts of their current rules are unresolved.

### Vaal University of Technology (VUT)

**2027 scoring status: pending; programme-level evidence has been expanded.** VUT now has a current official 2027 Undergraduate Minimum Admission Requirements document with substantial programme-specific data. It confirms that minimums do not guarantee acceptance and gives separate faculty/course prerequisites, including alternatives for Mathematics, Technical Mathematics and Mathematical Literacy.

Verified examples from the 2027 document:
- Analytical Chemistry: English level 4, Mathematics/Technical Mathematics level 4, Physical Sciences level 5 (or specified TVET engineering-science alternatives), plus three other subjects; published total 21 excluding LO.
- Information Technology: English level 4; Mathematics or Technical Mathematics level 4, or Mathematical Literacy level 6; four other subjects; APS 26 for Mathematics/Technical Mathematics or 28 for Mathematical Literacy. The document explicitly says a maximum of six subjects is considered and LO is excluded for this route.
- Medical Laboratory Science: English level 4, Mathematics level 4, Physical Sciences level 4, Life Sciences level 5; published total 27 excluding LO.
- Mainstream Engineering diplomas: English, Mathematics and Physical Sciences at level 4, with total 24 excluding LO; extended Engineering routes use level 3 minimums and total 22.
- Faculty of Management Sciences and Human Sciences contain distinct course-specific combinations and different point thresholds; portfolio/interview requirements also appear for selected creative programmes.

**Implementation decision:** VUT remains `pending` for the institution-wide calculator until the exact common APS subject-selection and point-conversion rules are confirmed across faculties. The IT page's explicit six-subject rule must not automatically be generalized to every qualification. The 2027 brochure is now a strong source for a future selected VUT programme transcription pass; subject alternatives and extra selection conditions must be retained per programme rather than flattened into a generic minimum.

Official source: [VUT — 2027 Undergraduate Minimum Admission Requirements (PDF)](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf)

### Central University of Technology, Free State (CUT)

**2027 scoring status: pending — the latest official Admission Points page clarifies the NSC points bands and several general rules, but it still does not publish the academic-subject selection basket.**

Evidence checked on 15 December 2026:

- CUT's official Admission Points page says the page was uploaded on 30 October 2026. It publishes the NSC scale: 30–39% = 2 points, 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7, and 90–100% = 8.
- The same page states that Life Orientation contributes to the final score but is capped at 1 point; the general admission benchmark is 27; English at 50% is generally expected; and applicants scoring 22–26 may be subject to selection/potential assessment depending on vacancies. Programme-specific requirements may be higher.
- The official Course Calculator lists programme-level thresholds. These should be treated as course-specific gates, not as evidence of a universal subject basket.
- CUT's 2026 Calendar describes a best-six-plus-separate-LO calculation, but this remains prior-year evidence. The latest Admission Points page does not explicitly confirm the best-six basket for 2027.

**Implementation decision:** keep CUT marked `pending`. The published scale is now documented for verification, but enabling an automated total without a confirmed 2027 subject basket could mislead applicants. Do not infer the basket from the 2026 Calendar; verify it against a current 2027 academic source or admissions confirmation, then encode each programme's own prerequisites and selection conditions.

Official sources:
- [CUT — Admission Points](https://www.cut.ac.za/admission-points-ap) (uploaded 30 October 2026)
- [CUT — Course Calculator](https://www.cut.ac.za/Course-calculator)
- [CUT — Academic and Institutional Calendars](https://www.cut.ac.za/calendar/) (2026 Calendar currently published)

### Cape Peninsula University of Technology (CPUT)

**2027 method status: enabled as a programme-specific APS family with three distinct formulas.** The official 2027 prospectus explicitly excludes Life Orientation from all three methods and says each qualification must meet both its own subject thresholds and the APS formula specified for that qualification.

- **Method 1:** the six highest eligible subject percentages, including programme-required subjects, divided by 10. Maximum 60.
- **Method 2:** Mathematics and Physical Sciences are each doubled; add English and the next-highest eligible subject, then divide by 10. Maximum 60.
- **Method 3:** Mathematics and Accounting are each doubled; add English and the next three highest eligible subjects, then divide by 10. Maximum 80.

Implementation: CPUT now has a dedicated scoring method, but the formula is selected per programme rather than treating every CPUT course as if it used the same formula. Seventeen selected 2027 routes have been transcribed: six Engineering & the Built Environment qualifications using Method 2, four Applied Sciences routes using Method 1, and seven Health & Wellness Sciences routes using Method 1. Mainstream score thresholds and NSC subject-level requirements are modelled separately. Technical Mathematics routes are only represented where the prospectus supports the particular course route; the Method 2 score formula itself explicitly doubles Mathematics and Physical Sciences, so the calculator does not silently substitute Technical Mathematics into that weighted calculation.

Seven selected mainstream 2027 Health & Wellness Sciences routes are now represented from the prospectus tables: Bachelor of Nursing (APS 30; English level 4; Mathematics level 4 or Mathematical Literacy level 5; Life Sciences level 4 or Physical Sciences level 4; online interview for selected applicants), BSc Diagnostic Radiography (APS 30; English, Mathematics and Life Sciences at level 4, with Physical Sciences level 4 as the Life Sciences alternative; digital health screening for selected applicants), BHSc Medical Laboratory Sciences (APS 38; English level 4, Mathematics level 4, Life Sciences level 5 and Physical Sciences level 4), BSc Diagnostic Ultrasound (APS 30; English and Mathematics level 4; Life Sciences level 4 or Physical Sciences level 4), BSc Radiation Therapy (same published mainstream thresholds as Diagnostic Ultrasound), BSc Nuclear Medicine Technology (APS 30; English and Mathematics level 4, with both Life Sciences and Physical Sciences compulsory at level 4), and BHSc Opticianry (APS 32; English, Life Sciences and Physical Sciences level 4; Mathematics level 4 or Mathematical Literacy level 5). The implementation represents mainstream routes only. Nursing and Opticianry Mathematical Literacy thresholds are kept distinct from Mathematics thresholds; science alternatives are evaluated as OR conditions where the prospectus marks them as alternatives, while Nuclear Medicine requires both sciences. The programme records also require a Bachelor pass endorsement where applicable. These entries are selected programme routes, not a complete Health & Wellness Sciences catalogue.

The selected routes are not a complete CPUT catalogue. Extended Curriculum Programme (ECP), NC(V), N4–N6, professional-body, portfolio, medical/eyesight and other faculty selection requirements are not comprehensively modelled. Applicants must check the qualification-specific prospectus and faculty updates. Meeting minimum requirements does not guarantee admission.

Official source: [CPUT — 2027 Undergraduate Prospectus and programme requirements](https://cput.ac.za/study-at-cput/undergraduate/apply/step-1). The prospectus pages headed “Calculating the APS Score” and “Minimum Admission Requirement (National Senior Certificate)” contain the formulas and programme tables.

### Nelson Mandela University (NMU)

**2027 method status: enabled as Applicant Score (AS), not conventional APS.**

The official 2027 Undergraduate Programmes Z-card specifies a six-subject percentage total, excluding Life Orientation. Home Language, First Additional Language and one of Mathematics, Mathematical Literacy or Technical Mathematics are compulsory. For seven NSC subjects, the six 20-credit subject percentages are added. For eight or more subjects, the compulsory subjects and programme-required subjects are prioritised, then the next-highest subjects up to six. Quintile 1–3 applicants with at least 50% in Life Orientation receive seven bonus points. A minimum score is not a guarantee of admission, and programme-specific subject requirements still apply.

Implementation: the profile captures school quintile; the calculator recognises Technical Mathematics as a fundamental route, counts overlapping programme/fundamental subjects only once, and tests the seven/eight-subject paths and quintile bonus. Life Orientation is requested even though it is excluded from the six-subject score, because its presence is needed to distinguish a seven-subject NSC from an eight-or-more-subject NSC and to verify the bonus. Fifteen selected programme records are included; this is not a complete NMU catalogue.

Official source: 2027 Undergraduate Programmes Z-card, especially the Applicant Score explanation and programme directory: https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment

### University of South Africa (UNISA)

**Status: scoring formula implemented; two selected 2027 programme records added; catalogue remains incomplete.**

The official UNISA general-admission page states that the APS uses six recognised 20-credit subjects on the NSC 1–7 scale. Life Orientation is a 10-credit subject and is excluded. The bands are 80–100 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; and 0–29 = 1. Maximum score: 42.

Implementation:
- Dedicated `unisa` scoring method.
- Selects the best six eligible subjects and excludes Life Orientation.
- Supports a programme-prescribed subject basket through `apsSubjectGroups`.
- Added the Bachelor of Laws (LLB, code 98680; APS/AS 20) and Bachelor of Science in Computing (code 98906; APS/AS 20) from current official qualification pages.
- Both NSC degree routes now check for a Bachelor pass endorsement, rather than relying on the APS/AS score alone.
- Computing additionally checks for CAT or IT at 50%+; accepted Computer Studies / ICDL alternatives are noted for manual verification because those are not NSC subject marks in this profile form.
- Each programme card links directly to its official qualification page.

Important caveat: UNISA explicitly warns that meeting general and specific requirements does not guarantee a space for the 2027 academic year.

Official source: [UNISA — General admission requirements](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa%2Flms.xsl)

### University of Limpopo (UL)

**Status: scoring formula and 48 selected 2027 programme records implemented; catalogue is not yet exhaustive.**

The official 2027 Undergraduate Prospectus states that the APS is the sum of achievement levels for six recognised 20-credit subjects prescribed by the relevant faculty. Life Orientation is excluded. The NSC 1–7 bands are used, with 0–29 = 1 and a maximum of 42.

General NSC entry gates published in the same prospectus:
- Life Orientation at NSC level 3 or above (40%+).
- English as the language of learning and teaching at level 3 or above (40%+).
- Four 20-credit subjects at level 4 or above (50%+) for degree programmes.
- The faculty's programme-specific APS and subject thresholds.
- Meeting the published minimum does not guarantee admission.

Implementation:
- Dedicated `ul` method; no generic best-six-only score is presented as the final programme APS.
- The APS is recalculated within each programme card so the faculty-required subjects are included in that programme's six-subject basket.
- General LO and four-subject-at-50% gates are checked separately from the programme-specific subjects.
- Added selected 2027 programme data from Humanities (Social Sciences, Education, Language and Communication), Management and Law, Agriculture and Environmental Sciences, Mathematical and Computer Sciences, Molecular and Life Sciences, Physical Sciences, Medicine, and Health Care Sciences.
- Added South African language subject choices for Sepedi, Tshivenda and Xitsonga, plus Hospitality Studies, because these appear in the programme subject baskets.
- The current data includes mainstream and selected extended-curriculum routes. More UL qualifications still need transcription and review.
- Programme cards link to the official 2027 prospectus.

Official source: [UL — Undergraduate Prospectus 2027 (PDF)](https://staging.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf)

### University of the Free State (UFS)

**Status: scoring formula and 61 selected 2027 programme records implemented; catalogue is not yet exhaustive.**

The official UFS Undergraduate Prospectus 2027 calls the score an **Admission Point (AP)**, not APS. It awards points for the best six academic subjects. Academic marks below 30% earn no points. Life Orientation adds one additional point when the mark is 60% or higher. The scale is 90–100 = 8; 80–89 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; and below 30 = 0. Maximum: 49.

Implementation:
- Dedicated `ufs` method and AP label in results.
- Life Orientation is calculated separately from the six academic subjects.
- Programme records now include selected Health Sciences, biological and forensic sciences, BSc Agriculture streams, actuarial and mathematical sciences, IT, computer information systems, agricultural economics, geology, architecture, building sciences, humanities, social work, community development, education, sport coaching and law.
- Either/or subject rules (for example Mathematics versus Mathematical Literacy, and Life Sciences versus Physical Sciences) are represented as alternatives rather than being treated as two mandatory subjects.
- Added the Forensic Science cumulative AP rule across Mathematics, Life Sciences and Physical Sciences.
- The university-wide English minimum is checked separately. Several Health Sciences, BSc (IT), Forensic Science, Architecture and Building Sciences routes are subject to selection; this is displayed in course notes. The list is not exhaustive.
- Programme cards link directly to the official 2027 prospectus.

Official source: [UFS — Undergraduate Prospectus 2027 (PDF)](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf)

### Walter Sisulu University (WSU)

**Status: dedicated 2027 APS method and 64 selected programme records implemented; catalogue is not yet exhaustive.**

The official 2027 WSU Information Brochure describes a two-category six-subject calculation: the best Home Language and First Additional Language are counted in Category 1, together with the four best other eligible subjects in Category 2. The Category 2 basket must include the programme-required subjects. Life Orientation is normally excluded. The published NSC conversion is an eight-point scale: 90–100 = 8; 80–89 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; and 0–29 = 1. The standard six-subject maximum is 48.

A specific exception applies to the WSU BEd Foundation Phase route: because Life Orientation is taught as a subject, its mark is included as a seventh APS subject. Bokamoso therefore calculates that route separately, displays its scale as out of 56, and does not add Life Orientation to other WSU programmes.

Implementation:
- Added a dedicated `wsu` method rather than mapping WSU to a generic university scale.
- The calculation explicitly separates Home Language, First Additional Language and the four Category 2 subjects.
- Programme-required subjects are forced into Category 2; repeated broad subject groups require distinct subjects rather than counting the same subject twice.
- Added 64 selected programme records across Economic and Financial Sciences, Education, Engineering and ICT, Law/Humanities, Management and Public Administration, Medicine and Health Sciences, and Natural Sciences. ICT Applications Development, Business Analysis, Communication Networks and Support Services now distinguish Mathematics and Mathematical Literacy routes where the published score minima differ. The Information and Communications Technology Applications Development route is separated into Mathematics and Mathematical Literacy score pathways because the published AP/APS minimum differs.
- Added Diploma and Bachelor certificate-endorsement checks separately from the APS calculation, plus programme-specific subject thresholds and combinations.
- Each WSU course record links to the official 2027 brochure. Several programmes have selection, portfolio or additional faculty checks; the catalogue is selected rather than exhaustive.

Official source: [WSU — 2027 Information Brochure and Admission Requirements (PDF)](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf)

### Rhodes University

**Status: current university-wide APS method implemented; no 2027 programme records enabled yet.**

Rhodes' current official Admission Gateway explains a six-subject APS. The six subjects must include English and any additional subjects required by the relevant programme. Life Orientation is excluded, and a subject result below 40% contributes zero points. Each counted percentage is converted to a score by dividing by ten, so the theoretical maximum is 60 points. The official example assigns 7.8 points for 78%, 6.9 for 69%, and 0 for Life Orientation. The 2026 Faculty of Commerce undergraduate booklet repeats this calculation.

The current Admission Gateway also states the general degree-entry conditions: an NSC Bachelor pass, English at 50% or higher, Life Orientation at 40% or higher, and at least four subjects from the recommended list at 50% or higher. Faculty and programme requirements are separate. The current general Entry Requirements page still describes its faculty table as the 2024 minimums, so these programme thresholds have not been copied into Bokamoso as 2027 rules. Programme records will remain empty until current 2027 requirements are verifiable.

Implementation:
- Added a dedicated `rhodes` method using six eligible NSC subjects, English included, Life Orientation excluded, and zero points below 40%.
- Rhodes' recommended-subject list is separately used for its general four-subject-at-50% admission gate.
- The result is displayed to one decimal place on a 60-point scale.
- No Rhodes course is marked as a match yet; Bokamoso shows that the APS method is available while the programme catalogue awaits a current official 2027 source.

Official sources:
- [Rhodes University — Entry Requirements and APS calculation](https://www.ru.ac.za/admissiongateway/application/entryrequirements/)
- [Rhodes University — Undergraduate Information Booklet 2026](https://www.ru.ac.za/media/rhodesuniversity/content/facultyofcommerce/documents/Undergraduate_information_booklet_2026.pdf)
- [Rhodes University — Student Admissions Policy 2024](https://www.ru.ac.za/media/rhodesuniversity/content/institutionalplanning/documents/Student_Admissions_Policy___Approved__2024.pdf)

### Nelson Mandela University (NMU)

**2027 method status: enabled as Applicant Score (AS), not APS.**

- The official 2027 Undergraduate Programmes Z-card describes a six-subject percentage total, excluding Life Orientation.
- The three fundamental subjects must be represented: Home Language, First Additional Language, and one of Mathematics, Mathematical Literacy or Technical Mathematics.
- For applicants with seven NSC subjects, the six 20-credit subjects are added directly (maximum 600).
- For applicants with eight or more NSC subjects, the three fundamental subjects and programme-required subjects are prioritised, then the next-highest eligible results are selected up to six.
- Applicants from quintile 1–3 schools with at least 50% in Life Orientation receive 7 additional points. The calculator asks for the school quintile and does not award the bonus when it is unknown.
- Programme minimum AS and subject thresholds remain separate from the score calculation. A qualifying score is not a guarantee of admission.

Official evidence:
- 2027 Undergraduate Programmes Z-card: https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment
- Official undergraduate guide (method explanation and worked examples): https://publications.mandela.ac.za/publications/media/Store/documents/Prospective%20students/2026-MandelaUni-Undergraduate-Guide.pdf

Implementation notes:
- Score is the sum of actual percentages, not converted bands.
- The quintile input is optional globally and is only used where a verified institution rule requires it.
- If the quintile is not supplied, the base score is shown but the NMU result is marked provisional.

## University of Venda (UNIVEN)

**Status: 2027 university-wide APS formula verified and implemented; programme catalogue still pending.**

The official UNIVEN Undergraduate Prospectus 2027 publishes a decimal-point APS. It uses the seven highest eligible NSC subjects when a learner has more than seven results, excludes Life Orientation, and excludes all subject marks below 40%. Each eligible percentage contributes percentage divided by ten (for example, 65% = 6.5 points and 95% = 9.5 points). The maximum is 70 points across seven subjects. The prospectus states a general bachelor's minimum of 26 points; its general admission information also describes four recognised 20-credit subjects at 50% or higher for degree entry. Programme-specific subject combinations and minimums still apply, and meeting the minimum does not guarantee selection.

Implementation:
- Dedicated `univen` scoring method; it does not incorrectly force Mathematics or English into the seven-subject basket.
- Counts the seven highest marks at 40% or above, excludes Life Orientation and sub-40 results, and retains one decimal place.
- Requires seven NSC subject results to be entered before the score is marked complete; a result below 40% is present but excluded from the points total.
- The score method is enabled independently of the programme catalogue; no UNIVEN course match is claimed until official 2027 programme requirements are transcribed and checked.

Official source: [UNIVEN — Undergraduate Prospectus 2027 (PDF)](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)

### Durban University of Technology (DUT)

**2027 general NSC scoring method: enabled; selected programme catalogue: still pending.**

The official *Study Opportunities 2027* prospectus states that NSC achievement levels are calculated from the six highest subjects, excluding Life Orientation because it is not a 20-credit subject. The standard NSC 1–7 conversion produces a maximum general score of 42. This enables the university-level score calculation only; it does not establish every programme's subject basket or selection criteria.

Programme-level verification reinforces why score thresholds must remain separate from subject gates and ranking:
- DUT's official Industrial Engineering course page requires Mathematics level 4, Physical Science level 4 and English level 4, plus three additional 20-credit NSC subjects at level 4. It ranks NSC applicants using the combined Mathematics and Physical Science marks, with a minimum combined score of 100. The page does not publish a separate numeric APS minimum for this route.
- DUT's official 2027 application FAQ tells applicants to check both compulsory subjects and points in the Study Opportunities / career leaflets; it also states that programme departments may add tests or interviews.
- The CAO's 24 November 2026 2027-entry change notice updates the Civil Engineering subject alternatives to include Technical Mathematics and Technical Science on specified routes, while retaining the combined Mathematics and Physical Science ranking rule and minimum combined score. This is a programme-level amendment, not a new institution-wide APS formula.

**Implementation decision:** retain the verified general `dut` six-best-subject method, but do not invent a numeric programme APS minimum where the official programme source publishes only subject prerequisites and ranking. The course model and matching UI now allow a programme to omit `minAps` only when it carries an explicit selection explanation and an official source link. A result for such a route must say that published subject requirements are met, not imply that a numeric APS cut-off has been passed. No incomplete DUT catalogue is being presented as exhaustive.

Official sources: [DUT Study Opportunities 2027 prospectus](https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf) · [DUT Bachelor of Engineering Technology in Industrial Engineering](https://www.dut.ac.za/course/bachelor-of-engineering-technology-in-industrial-engineering/) · [DUT 2027 application and registration FAQ](https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/) · [CAO 2027 entry requirement changes, 24 November 2026 (PDF)](https://www.cao.ac.za/download/Entry%20Requirement%20Changes%202027%20Entry%20-%2024.11.2026.pdf).
## Eight institutions still pending — do not calculate their scores

No calculator score is fabricated for these institutions. Their entries remain `method: 'pending'` until the official 2027 source establishes the complete formula and all material exceptions.

| Institution | Status / next verification target |
|---|---|
| Central University of Technology (CUT) | The official 2027-facing Admission Points page confirms the NSC 2–8 conversion scale, a general 27-point threshold, Life Orientation contributing at most one point, and a general English threshold of 50% (HL or FAL). The official CUT Course Calculator currently exposes 45 programme entries, subject-input categories and programme minimum-point thresholds. The official 2026 Calendar explicitly describes the NSC calculation as the best six subjects plus LO, but the current 2027 Admission Points page and calculator do not restate the exact six-subject selection rule or fully document the calculation flow. Treat the 2026 calendar as corroborating historical/current-cycle evidence, not sufficient proof that every 2027 programme exception is unchanged. Keep CUT pending until the 2027 basket and programme-level exceptions are confirmed from current official documentation. [Official 2027 Admission Points](https://www.cut.ac.za/admission-points-ap) · [Official CUT Course Calculator](https://www.cut.ac.za/Course-calculator) · [CUT Calendar 2026, NSC admission rules (PDF)](https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf). |

| Mangosuthu University of Technology (MUT) | Rechecked 16 December 2026. The current official Admission Requirements page says faculty aggregates use the best five subjects and publishes NSC bands: 90–100=8, 80–89=7, 70–79=6, 60–69=5, 50–59=4 and 40–49=3. It specifies a Diploma pass (or N3 equivalent), five subjects at level 4 for diploma study or level 3 for Access courses, English at level 4 and programme-specific subject combinations. It does not state whether LO is counted in the common five-subject basket or how marks below 40% are treated. MUT’s 2026 General Rules separately require six recognised NSC 20-credit subjects for registration; that is not proof that APS uses six. The official 2026 First-Year Prospectus contains selected IT routes that instead use six best subjects excluding LO (25 points mainstream; 23 ECP), so this may be a genuine programme-specific exception rather than a universal method. Keep the institution-wide calculator pending until MUT confirms the general LO/lower-band rule and current 2027 faculty exceptions. [Official Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/) · [Official Apply page](https://www.mut.ac.za/prospective-students/apply/) · [Official 2026 First-Year Prospectus](https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf). |
| Sefako Makgatho Health Sciences University (SMU) | The official SMU site links a 2026/2027 Undergraduate Prospectus and publishes current school-specific admission rules. The Medicine page uses a seven-subject MBChB basket including LO (APS 38), describes merit selection and ranks final applicants using actual percentages in five named subjects; Radiography has a separate seven-subject 25-point basket and four-subject preselection score. Health Care Sciences programmes use distinct 25/28-point patterns, while Pharmacy publishes a 32-point basket and an 8-point NSC conversion for 90–100%. These school/programme differences mean a single generic best-six formula is unsafe. Reconcile the current prospectus and confirm all 2027 school-specific rules before enabling one institution-wide score. [SMU 2026/2027 Undergraduate Prospectus](https://www.smu.ac.za/3d-flip-book/smu-prospectus-2026_2027/) · [Medicine requirements](https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/) · [Health Care Sciences requirements](https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/) · [Pharmacy requirements](https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/). |
| Sol Plaatje University (SPU) | A copy of SPU's 2027 Undergraduate Prospectus is now available on a third-party host (not an SPU-controlled document URL). Its 2027 points table confirms NSC 90–100% = 8 points, 80–89% = 7, then 1–6 for lower bands; additional points apply to Mathematics and any official language taken as Home Language (not only one presumed home-language subject), while Life Orientation has its own separate points column. The guide also confirms English HL level 4 or English FAL level 5 for all programmes. SPU's official 2027 application page confirms the 2027 intake, but the official page currently does not link directly to this prospectus copy. The 2027 guide does not explicitly state the number or selection rule for academic subjects included in the APS. Keep the SPU score method pending rather than guessing a six-subject basket or treating the 2026 rule as confirmed. [2027 prospectus copy (third-party host)](https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf) · [Official SPU 2027 application page](https://www.spu.ac.za/index.php/how-to-apply/) · [Official SPU 2026 prospectus](https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf). |
| Tshwane University of Technology (TUT) | The official 2027 General Information for First Year Enrolment confirms that Life Orientation and achievement level 1 subjects are excluded from APS, publishes the NSC 1–7 conversion bands, and requires at least six NSC subjects including English plus the programme-required Mathematics / Technical Mathematics / Mathematical Literacy and other prescribed subjects. TUT's Students' Rules and Regulations explicitly allow programme-specific scoring systems that weight required and critical subjects. The official 2027 programme entries show materially different thresholds, subject combinations and assessment routes (including a potential assessment weighted 60% APS / 40% assessment for one Science route). This means the general six-subject statement is not proof of a universal best-six basket: retain TUT as pending until the programme-specific scoring rules and exact subject selection are reconciled, rather than applying a guessed generic total. [Official 2027 General Information for First Year Enrolment (PDF)](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf) · [Official Students' Rules and Regulations, section 1.2.6 (PDF)](https://www.tut.ac.za/media/tshwane-interim/site-content/images/prospectus/Part1_Students_Rules_and_Regulations.pdf) · [Official 2027 First-Year Course Information (PDF)](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf). |
| University of Mpumalanga (UMP) | The official 2026 UMP Almanac confirms that NSC admission is based on the subjects taken and their achievement levels, with the seven-subject structure consisting of four compulsory subjects (Life Orientation, Mathematics or Mathematical Literacy, and two languages including English) plus three learner-selected subjects. It does **not** publish a university-wide conversion table or explicitly confirm that every faculty uses the same APS basket. The current official BEd Foundation Phase page is much more specific for that programme: it counts the prescribed seven subjects, halves the Life Orientation achievement rating, and, where more than three electives were taken, uses the four compulsory subjects plus the best three electives. It publishes the 7-point bands (80–100=7; 70–79=6; 60–69=5; 50–59=4; 40–49=3; 30–39=2; 0–29=1). This is strong evidence for the BEd route, but it must not be silently generalized to every other UMP programme. Current official programme pages also show course-specific subject gates and APS thresholds; the legacy Diploma in Hospitality Management page explicitly says it was phased out for new entrants from 2024 and points applicants to a revised curriculum, so the legacy route must not be catalogued as current. Keep the institution-wide calculator method pending until UMP confirms the common rule and any faculty exceptions for the relevant intake. [Official UMP 2026 Almanac](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US) · [Official BEd Foundation Phase requirements and scoring bands](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching) · [Official BSc requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Biology-and-Environmental-Sciences/Bachelor-of-Science-Degree.aspx) · [Official Plant Production Diploma requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Agricultural-Sciences/Diploma-in-Agriculture-in-Plant-Production.aspx) · [Official Diploma in Entrepreneurship requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Development-Studies/Diploma-in-Entrepreneurship) · [Official revised Hospitality Management curriculum](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Hospitality-and-Tourism-Management/Diploma-in-Hospitality-Management-%28Revised-Curricu.aspx) · [Official 2027 application information](https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications). |

| University of Zululand (UNIZULU) | Further review of the official 2026 faculty handbooks confirms that the published method is faculty-dependent. The Faculty of Education handbook explicitly counts six relevant NSC subjects (four prescribed/designated plus two recognised NSC subjects), excludes Life Orientation, and publishes the 8-point NSC bands (90–100=8; 80–89=7; 70–79=6; 60–69=5; 50–59=4; 40–49=3; 30–39=2; 0–29=1). The Faculty of Commerce, Administration and Law handbook describes the same six-subject structure and LO exclusion, but has its own designated-subject and programme rules. Humanities' 2026 handbook uses its own designated-subject list and programme-specific English and subject requirements; Science faculty pages also set course-specific combinations (for example, Computer Science requires English and Mathematics at 50% plus either IT or Physical Sciences at 50%, alongside a 30-point minimum). These examples show that a single six-best-subject calculator would be unsafe without the faculty's exact basket and programme-specific selection rules. A further current Science faculty undergraduate page explicitly describes that faculty's NSC method as the six best subjects excluding LO, with the standard seven-point NSC-level conversion (level 7 = 7 points down to level 1 = 1 point). This conflicts with the Education handbook's published eight-point bands (90–100%=8, 80–89%=7, down to 0–29%=1), even though both describe six relevant subjects and exclude LO. The Science page is faculty-specific and does not establish the rules for the other faculties; the different conversion scales are an additional reason not to enable a single institution-wide calculator. [Official Science faculty undergraduate studies and scoring page](https://www.science.unizulu.ac.za/undergraduate-studies/). The evidence reviewed from faculty handbooks is for 2026; no 2027 faculty handbook was verified in this review. A university-published 2027 Undergraduate Programmes booklet is also available through the official UNIZULU publisher account on FlipHTML5 (published 4 March 2026). It displays an eight-point percentage table, but the worked example lists five academic subjects plus Life Orientation (the LO row contributes zero) and does not state clearly whether this is the full scoring basket or an illustrative subset. Several faculty tables still show closing dates of 31 October 2025 despite the 2027 cover label. This booklet therefore does not resolve the six-subject/faculty-specific evidence conflict and should not be used to infer a universal 2027 method. [UNIZULU Official — 2027 Undergraduate Programmes booklet](https://fliphtml5.com/prrgi/jzqr/). A separate current 2027 change-control source is now available through the Central Applications Office (CAO): its 9 November 2026 notice updates the BEd Foundation Phase NSC subject gates (26 points; isiZulu Home Language level 4, English level 4, and Mathematics level 3 or Mathematical Literacy level 4) and retains a first- or second-choice preference note. Its 3 December 2026 notice records further Education changes for the Senior & FET English/Geography/Tourism and English/History/Tourism routes (codes ZU-M-ILI and ZU-M-ILZ); the wording for the ZU-M-ILI Geography/Tourism alternative is ambiguous in the notice and must be checked with UNIZULU before it is encoded. These CAO notices are programme-level change notices, not evidence of a common UNIZULU APS formula or a complete faculty subject-selection basket. Keep the institution-wide method pending, and build faculty/programme routes only against the relevant current handbook plus clarified programme selection rules rather than copying one faculty's rules across UNIZULU. A structured change log is maintained in [UNIZULU 2027 CAO change log](./unizulu-2027-cao-change-log.md). [Official FCAL 2026 Handbook](https://www.fcal.unizulu.ac.za/wp-content/uploads/2026/01/FCAL-Handbook-2026.pdf) · [Official Faculty of Education 2026 Handbook](https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf) · [Official Faculty of Humanities 2026 Handbook](https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FHSS-Undergrad-Handbook-2026.pdf) · [Official Science faculty undergraduate programmes](https://www.science.unizulu.ac.za/undergrad-programmes/) · [Official Computer Science application requirements](https://www.science.unizulu.ac.za/cs/apply-now/). |
| Vaal University of Technology (VUT) | The official 2027 Applied & Computer Sciences prospectus states that a maximum of six subjects are counted and Life Orientation is excluded; its programme tables distinguish Mathematics/Technical Mathematics and Mathematical Literacy routes. A separate official 2027 Faculty of Management Sciences prospectus publishes an NSC conversion table (90–100=8, 80–89=7, 70–79=6, 60–69=5, 50–59=4, 40–49=3, 30–39=2, 0–29=1), excludes LO from points and bonus calculations, and adds programme-dependent Mathematics, language and other-subject bonus points. These two faculty sources demonstrate why one generic total is unsafe: faculty rules may include different bonus structures and subject requirements. Keep VUT pending until all 2027 faculty prospectuses and their common/exception rules are reconciled. [Official 2027 Applied & Computer Sciences Prospectus (PDF)](https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf) · [Official 2027 Faculty of Management Sciences Prospectus (PDF)](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf). |

## Implementation quality rules

An institution stays pending until the current official source confirms:
1. The complete point conversion table, including low and high mark bands.
2. How many subjects count and whether they must be 20-credit academic subjects.
3. Whether Life Orientation, language subjects, technical subjects or other subjects are excluded or treated specially.
4. Whether required programme subjects must be included in the score basket.
5. Faculty-specific and alternative subject routes, including different minima for Mathematics and Mathematical Literacy.
6. Selection processes, capacity limits and any first-choice or application conditions that are material to the course.

When a university-specific formula is verified but its course catalogue is incomplete, Bokamoso displays the score method separately from the missing programme catalogue. It does not imply that a university's full set of programmes has been added. The 175 selected UL, UFS, UNISA and WSU course records carry direct links to their official 2027 prospectus or qualification source.

## Engineering note

Programme matching distinguishes:
- a score minimum,
- mandatory subject minimums,
- university-wide admission gates,
- alternative subject routes,
- subject groups that must form part of the APS/AP basket.

Duplicate subject entries are collapsed to the highest recorded mark before scoring, and empty marks are not treated as zeroes. A score is marked incomplete until the number of subjects required by that institution's method is present; an incomplete score cannot be presented as having met a programme minimum. Grade 11 certificate-pass estimates are explicitly provisional, and results distinguish academic minimums from guaranteed admission. Programme-level subject baskets, NSC Diploma/Bachelor-pass endorsement and combined subject AP rules are handled separately from general APS/AP totals. WSU's two-language Category 1 and four-subject Category 2 method is calculated separately, with the Foundation Phase LO exception applied only to that specific course. Rhodes' point scores are displayed to one decimal place and only count subject marks of 40% or higher; the 2027 programme catalogue remains disabled while the available official faculty table is still dated 2024. Near-miss labels are limited to an APS/AP gap of at most two points or one subject threshold missed by no more than ten percentage points.

The implementation is being prepared on the `admissions/2027-aps-ul-unisa-ufs` feature branch. It has not been merged into `main`. GitHub Actions now checks catalogue integrity (26 universities, unique IDs, valid course-to-university references, source links and minimum record counts), lints the changed admissions modules, then type-checks and builds the full application. The latest push and pull-request checks passed on 15 December 2026.


### Additional UFH verification note (15 December 2026)

The current UFH admissions page advertises 2027 applications, says its calculator uses the NSC seven-point scale, and lists the bachelor-level baseline: English at 50%+, four other subjects at 50%+, one at 30%+, and Life Orientation at 50%+. The 2027 Study Guide contains faculty-specific programme thresholds and repeatedly caps Life Orientation at level 4. However, the prior General Prospectus 2026 publishes a separate University APS conversion that awards 8 points for 90–100% and 0 for 0–29%. The 2027 Study Guide does not clearly restate this full point conversion in the accessible pages. UFH therefore remains pending until the current 2027 score conversion and counting rules are confirmed; programme minima alone are not enough to safely enable a calculator.

Sources: [UFH 2027 admissions page](https://www.ufh.ac.za/admission), [UFH Study Guide 2027](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf), [UFH General Prospectus 2026](https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf).


### National Senior Certificate endorsement reference (15 December 2026)

The NSC pass-pattern helper is separate from each university's APS/AP calculation. It follows the Department of Basic Education's published NSC requirements for the NSC, Higher Certificate, Diploma and Bachelor's Degree pass patterns. The Bachelor's Degree pattern requires 40% in Home Language, 50% in four other subjects excluding Life Orientation, 30% in the institution's language of learning and teaching, 30% in one other subject, and at least six of seven subjects passed. Diploma and Higher Certificate patterns are evaluated separately. Bokamoso currently uses English as a clearly disclosed language-of-learning proxy; applicants must confirm the institution's actual language requirement and their final Umalusi-certified endorsement.

Official references: [DBE 2025 NSC Technical Briefing, page 44](https://www.education.gov.za/Portals/0/Documents/Reports/2025%20DG%20Technical%20Briefing%20NSC.pdf), [DBE NSC Examinations and minimum admission requirements](https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations.aspx), [DHET minimum admission requirements policy](https://www.dhet.gov.za/HED%20Policies/Entry%20into%20Higher%20Education%20-%20the%20National%20Senior%20Certificate.pdf).


### Additional NMU verification note (15 December 2026)

The official Nelson Mandela University Undergraduate Guide 2026 explicitly calls its measure an **Applicant Score (AS)** rather than a conventional APS. It adds raw percentages for six 20-credit subjects, giving a base score out of 600. Home Language, First Additional Language, and one of Mathematics, Mathematical Literacy or Technical Mathematics must be included. Life Orientation is excluded from the six; applicants from quintile 1–3 schools who achieve at least 50% in Life Orientation receive a separate seven-point bonus. Where an applicant has eight or more subjects, the three fundamental subjects and programme-required subjects must be included before the next-highest subjects fill the remaining places.

This is enough to define a prior-year method, but not enough to claim that the same specification and every programme table are confirmed for the 2027 intake. The official 2027 guide link and the faculty programme requirements must be checked before NMU is enabled in the calculator. In particular, a future implementation must capture school quintile eligibility as a separate input; it must not award the +7 bonus based on the LO mark alone.

Official source: [NMU — Undergraduate Guide 2026 (PDF)](https://publications.mandela.ac.za/publications/media/Store/documents/Prospective%20students/2026-MandelaUni-Undergraduate-Guide.pdf).


### TUT programme-scoring model clarification (15 December 2026)

A closer reading of TUT's own rules clarifies why its score method must remain pending rather than being reduced to a generic six-best calculation:

- The official Students' Rules and Regulations, section 1.2.6, explicitly says the admissions policy may allow programme-specific scoring systems with weighting of required and critical subjects. It also excludes Life Orientation and achievement level 1 from the APS calculation and publishes the NSC achievement-level bands.
- The official First-Year Course Information says applicants need at least six NSC subjects, including English, the relevant Mathematics / Technical Mathematics / Mathematical Literacy route and other programme-required subjects. This is a minimum subject-set statement, not a complete rule for selecting six score-bearing subjects.
- The official 2027 First-Year Enrolment guide contains course-by-course variations. For example, one Science route specifies a potential assessment weighted 60% APS and 40% assessment, while other programmes publish different APS thresholds and subject combinations. A single institution-wide formula would therefore hide meaningful selection differences.

Implementation decision: keep TUT's institution-wide method pending. The evidence is sufficient to state LO and level-1 exclusions and the six-subject application baseline, but not sufficient to compute a defensible common score basket. Programme-specific scoring and assessment routes should be represented separately when each route is transcribed; do not turn an APS minimum into an admission guarantee.

Official sources: [TUT 2027 General Information for First-Year Enrolment](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf), [TUT Students' Rules and Regulations, section 1.2.6](https://www.tut.ac.za/media/tshwane-interim/site-content/images/prospectus/Part1_Students_Rules_and_Regulations.pdf), [TUT First-Year Course Information](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf).


### TUT 2027 selected Engineering routes — score comparison deliberately withheld (15 December 2026)

Four 2027 TUT Bachelor of Engineering Technology routes have been transcribed from the official *General Information for First Year Enrolment* guide: Mechanical Engineering (BPME18), Civil Engineering (BPCE18), Electrical Engineering (BPEE19) and Industrial Engineering (BPIE19). The records capture the programme-specific English, Mathematics / Technical Mathematics, and Physical / Technical Sciences minimums, the Bachelor endorsement, published APS threshold and recommended-subject information. Electrical Engineering also requires at least three additional subjects at 50% or higher; this is modelled as a distinct additional-subject group so the three compulsory academic subjects cannot satisfy that extra count.

These routes are intentionally stored with `publishedApsMinimum`, not `minAps`. The official 2027 guide confirms that Life Orientation and NSC level 1 subjects are excluded and supplies programme-level APS thresholds, but the complete current programme-specific scoring baskets/weightings have not yet been reconciled. The 2026 Students' Rules and Regulations (valid for 2026 only) describe programme-specific weighting of required and critical subjects; that supports caution, not a blanket 2027 calculation. Bokamoso therefore displays the published threshold and checks encoded subject conditions while clearly marking the institutional APS as unverified. These are partial screening routes, not eligibility decisions or a complete TUT catalogue.

Official sources: [TUT 2027 General Information for First Year Enrolment](https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/General-Information-First-Year-Enrolment.pdf) (printed January 2026; Engineering pages 36–40); [TUT Students' Rules and Regulations 2026, sections 1.2.4–1.2.6](https://www.tut.ac.za/media/tshwane-interim/site-content/images/prospectus/Part1_Students_Rules_and_Regulations.pdf) (2026 validity only).


### UNIVEN 2027 selected programme catalogue expanded (16 December 2026)

The official 2027 UNIVEN Undergraduate Prospectus has been transcribed into 48 selected programme records across the four faculties: Humanities, Social Sciences and Education; Health Sciences; Management, Commerce and Law; and Science, Engineering and Agriculture. Records include the course-specific published NSC point threshold, explicit subject gates, programme-level subject-count rules, OR alternatives where the prospectus says “or”, and selection-test notes where applicable. Selected routes include BAs, all three Senior Phase/FET BEd streams, health degrees and the Nursing diploma, commerce and law qualifications, science and computer science degrees, selected Earth Sciences and Disaster Risk routes, and eight agriculture qualifications.

**Scoring interpretation:** UNIVEN's prospectus calls its metric an Admission Point Score. The calculator's 2027 method adds the seven highest eligible NSC percentages divided by ten (for example, 65% contributes 6.5 points), excludes Life Orientation and excludes any subject below 40%, and uses a maximum of 70. The prospectus states a general degree minimum of 26 points and programme-specific tables then publish higher NSC point thresholds such as 30, 34, 35, 36 and 38. These programme values are stored as numeric thresholds against the same UNIVEN scale. Four recognised 20-credit subjects at 50% or higher and the Bachelor endorsement are represented separately for degree routes. Diploma Nursing checks the four-subject 40% baseline, Diploma endorsement and its specific Life Sciences, English, Physical Sciences and Mathematics gates.

Three qualification families were deliberately not encoded as full executable rules in this pass: the Foundation Phase BEd wording lists multiple African languages without making clear whether all or one is required; Environmental Sciences general wording does not specify the exact number of listed subject results at level 4; and Urban and Regional Planning includes “Technical Drawing” while repeating threshold wording in a way that requires clarification of the precise subject combination. The extended BSc tables also contain apparent copy/paste inconsistencies for several course requirements; those routes were left out rather than normalising ambiguous entries. The Higher Certificate in Music is represented without a fabricated numeric cutoff, with its NSC certificate / English condition and a note to confirm additional faculty selection.

The canonical subject list now includes Setswana, isiNdebele and siSwati at Home Language and First Additional Language level. This closes a subject-catalogue omission that would otherwise prevent learners taking these NSC languages from entering their marks.

Official source: [UNIVEN 2027 Undergraduate Prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf). Admission minimums are not guarantees; the prospectus states that faculty selection procedures may still apply.


### MUT current admissions-page recheck (16 December 2026)

The live official Admission Requirements page now explicitly states a best-five-subject faculty aggregate and publishes the NSC points bands from 40–49% = 3 through 90–100% = 8. It also requires a Diploma pass (or N3 equivalent), five subjects at level 4 for diploma study or level 3 for Access courses, English at level 4, programme-specific subject combinations and faculty thresholds as listed in the CAO handbook. It still does not state the common treatment of Life Orientation or marks below 40%. The official Apply page summarises further faculty-specific subject gates and departmental screening. The official 2026 First-Year Prospectus has a selected Information Technology route with an explicit best-six, LO-excluded minimum of 25 points (23 for ECP), which conflicts with treating every MUT qualification as a simple five-best formula. For that reason, the common score method remains pending and the current learner-facing note now distinguishes the best-five general statement from the IT-specific best-six exception.

Official evidence: [MUT Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/), [MUT Apply](https://www.mut.ac.za/prospective-students/apply/), [MUT First-Year Prospectus 2026](https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf).


### VUT 2027 selected programme routes added — score calculation remains pending (16 December 2026)

The official 2027 VUT Undergraduate Minimum Admission Requirements leaflet and the approved 2027 Faculty of Management Sciences prospectus have been transcribed into 46 selected routes across Applied & Computer Sciences, Engineering & Technology, Management Sciences and Human Sciences, including nine four-year Extended Engineering routes.

Applied & Computer Sciences routes: Analytical Chemistry, Biotechnology, Agricultural Management, Environmental Science, mainstream and extended Information Technology, Non-Destructive Testing, and Bachelor of Health Sciences in Medical Laboratory Science.

Engineering & Technology routes: mainstream diplomas in Chemical, Civil, Industrial, Mechanical, Metallurgical, Electronic, Power, Process Control and Computer Systems Engineering; nine corresponding four-year Extended Engineering routes; and Operations Management.

Management Sciences routes: Cost and Management Accounting, Internal Auditing, Financial Information Systems, Human Resource Management, Logistics, Marketing, Retail Business Management and Sport Management.

Human Sciences routes: Fashion / Photography / Graphic Design / Fine Art, Food Service Management, Tourism Management, Public Relations Management, Ecotourism Management, Legal Assistance, Labour Law, Safety Management, Policing, BEd Senior Phase & FET Teaching, and Bachelor of Communication Studies.

The records preserve conditional Mathematics / Technical Mathematics / Mathematical Literacy paths. The extended Engineering routes are separate four-year pathways with a 22-point threshold and level-3 (40%) subject minimums, rather than being presented as the three-year mainstream route. They also keep separate Bachelor and Diploma NSC endorsement checks, subject thresholds, portfolio / interview requirements, and additional-language marks where the prospectus names another language. For Analytical Chemistry, the three additional subjects are checked as distinct results at level 3 or higher, with a separate 9-point subtotal. For IT, four additional subjects are checked separately from English and the selected Mathematics route; the leaflet explicitly limits the IT score basket to six subjects excluding Life Orientation.

**Why VUT remains pending:** the 2027 FMS prospectus publishes NSC score bands, excludes LO and awards subject-category bonus points, but the available sources do not establish one common subject-basket calculation and bonus implementation across all faculties. The general leaflet explicitly sets a six-subject maximum for IT, but that programme-specific rule is not generalised to all courses. Bokamoso therefore stores published programme minimums, checks the visible subject gates, and labels the result score-pending. It does not calculate a VUT score, compare a learner against the published threshold, or present these routes as confirmed eligibility recommendations.

Known limits: selected TVET N3–N6 equivalency pathways are not represented in this NSC-only screen; the Human Sciences subjects named “Hotel” and “Catering” are not separate canonical NSC subject keys and are only partially represented by related-subject options; and the HR prospectus separately requires three further subjects totalling 9 points with at least 3 each, which is described in the selection note but not fully modelled beside the additional-subject gate. These 46 records are a selected subset, not the full VUT programme catalogue.

Official sources: [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf); [VUT Faculty of Management Sciences 2027 Prospectus](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf).


### VUT programme-rule corrections and Extended Engineering pathways (16 December 2026)

A second line-by-line check against the two-page official 2027 Undergraduate Minimum Admission Requirements flyer corrected three programme gates that were too strict or too broad in the first transcription:

- Agricultural Management accepts Mathematical Literacy at NSC achievement level 3 (40–49%), not level 4. Bokamoso's minimum is now 40%.
- Biotechnology's NSC row specifies Mathematics, Physical Science and Life Sciences at level 4; Engineering Mathematics / Engineering Science are alternative TVET pathways. Technical Mathematics is no longer substituted into the NSC Mathematics requirement.
- Public Relations Management requires Mathematics / Technical Mathematics or Mathematical Literacy at level 4. The Mathematical Literacy route is now 50%, not 40%.

Nine four-year Extended Engineering pathways have also been added separately from the nine three-year mainstream diplomas. The official flyer specifies Mathematics, Physical Sciences and English at level 3 or higher and a total minimum of 22 points excluding Life Orientation. The separate routes are marked as pathways and retain the Diploma NSC endorsement check.

The VUT Faculty of Management Sciences 2027 prospectus confirms the NSC point conversion (90–100=8, 80–89=7, 70–79=6, 60–69=5, 50–59=4, 40–49=3, 30–39=2, 0–29=1), excludes Life Orientation from scores and bonus points, and publishes category-based bonus points. The learner-facing VUT score therefore remains pending until the precise subject basket and bonus treatment are reconciled per programme. However, programme-level APS thresholds are now visible on Accountancy, HR, Logistics, Marketing, Retail and Sport routes, including the higher Mathematical Literacy alternative where specified.

The VUT results card has also been tightened: when a university score method is pending, it no longer shows a computed subject breakdown under the misleading heading “Subjects used in this score.” Where two programme thresholds are published for separate subject routes, both are now shown on the card.


### UFH APS method enabled after current 2027 cross-check (16 December 2026)

The official General Prospectus 2026 section 3.5 defines UFH's NSC APS as the sum of the points for seven NSC subjects. Its conversion is 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 0–29%=0. Life Orientation is the seventh subject and is capped at four APS points.

The current official 2027 admissions page confirms a general Bachelor entry floor of 26 points, with English at 50% or higher, four additional 20-credit subjects at 50% or higher, one additional 20-credit subject at 30% or higher, and Life Orientation at 50% or higher. The official 2027 Study Guide provides current faculty-level thresholds and subject combinations; for Management & Commerce it explicitly confirms the LO cap at level 4 for degree APS. These rules are modelled as separate course-screening gates from the APS calculation.

The calculator requires exactly six academic NSC results plus Life Orientation for a complete score. When more than seven NSC results are entered, the score remains incomplete rather than assuming an undocumented best-six selection rule. When fewer than seven are present, it displays only the partial total and explains what is missing. Programme-specific subject combinations, selection and competitive cut-offs still apply.

Official sources: [UFH General Prospectus 2026, section 3.5](https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf), [UFH 2027 official admission page](https://www.ufh.ac.za/admission), [UFH 2027 Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf).


### UFH 2027 selected programme catalogue added (16 December 2026)

The official UFH 2027 Undergraduate Study Guide has been transcribed into **64 selected route records** across Science & Agriculture, Management & Commerce, Law, Health Sciences, Social Sciences & Humanities and Education. Routes include the named BSc Agriculture majors (Soil Science, Horticulture, Crops, Animal Production and Pasture Science), Agricultural Economics, Bachelor of Agriculture and Agricultural Extension; mainstream and Extended Curriculum Programme Commerce routes; LLB and BCom in Law subject routes; Human Movement Science, Speech Language Pathology and Nursing.

The records preserve the 2027 guide's programme thresholds and alternative subject-level routes rather than applying one generic subject rule across a faculty. Examples: UFH BSc Agriculture majors require English, Mathematics, Physical Sciences, one of Life Sciences / Geography / Agricultural Sciences / IT, and two further subjects; the listed route minimum is 28 APS. The Bachelor of Agriculture Mathematical Literacy route carries a 29-point threshold and requires Mathematical Literacy level 5, while the Mathematics route carries 28. BAdmin has a 26-point Mathematics route and a 28-point Mathematical Literacy route. Law and Health records similarly split programme variants where the guide publishes a different APS threshold for Mathematical Literacy or Technical Mathematics.

Extended pathways are recorded separately and marked as pathways, including the two subject-level routes for the extended BSc where either Mathematics or Physical Sciences may be at level 3 provided the other is at level 4. The shared UFH scoring method remains six academic subjects plus Life Orientation capped at four points; programme subject checks and APS minimums are evaluated separately. Bachelor endorsement is checked for every selected UFH degree record.

The Social Sciences & Humanities routes now represent the guide's separate English, additional-language and other-subject pattern. To avoid double-counting, the four additional-subject pool is restricted to non-language subject keys; learners whose exact basket uses another language among those four should confirm that combination with the Faculty. The Accounting specialisation remains excluded pending a clearer encoding of its multiple 50% / 60% subject-count tiers. This is still a **selected catalogue, not all UFH qualifications**. Do not treat an absent route as unavailable at UFH.

Official source: [UFH 2027 Undergraduate Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf). Programme minimums are subject to merit-based selection, availability and the current application rules.


### UFH Social Sciences & Humanities routes and tiered subject-count support (16 December 2026)

Eleven additional selected routes have been transcribed: BA, BA Extended, Fine Art, Library and Information Science, Music, Social Science, Social Science Extended, Social Science in Communication, Social Work, BA in Philosophy, Politics and Law, and the Diploma in Fine Art.

The programme matcher now supports several independent thresholds over the same subject pool. This is needed for patterns such as four subjects at level 3 (40%) or higher, of which at least three must be at level 4 (50%) or higher. Tests verify that these tiered requirements do not collapse into one minimum or allow fewer distinct subject results.

Caution: the current Social Sciences screen requires one other language separately and counts the four further subjects from the non-language pool to avoid double-counting the second language. The official guide's table does not list every possible basket in exhaustive prose, so unusual language combinations should be confirmed with the Faculty.

Official source: [UFH 2027 Undergraduate Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf).


### UFH Education and extended Agriculture routes added (16 December 2026)

Ten selected Faculty of Education entries have been added: BEd Senior Phase & FET specialisations in Agriculture (Mathematics and Mathematical Literacy variants), Commerce (Mathematics and Mathematical Literacy variants), Science and Social Science; plus Foundation Phase and Intermediate Phase (Mathematics and Mathematical Literacy variants). The routes preserve the programme-specific APS alternatives in the 2027 guide, including 28/29 for Agriculture, 27/28 for Commerce and 28/29 for Foundation and Intermediate Phase. Subject-count checks distinguish named specialisation subjects from the additional "Other Subjects" category.

Five discipline-specific Extended BSc Agriculture routes have also been added for Soil Science, Horticulture, Crops, Animal Production and Pasture Science. The guide publishes a 27-point minimum and requires Mathematics and Physical Sciences at level 3 or higher, with one of the two at level 4, plus one of the listed science-related options and two other subjects. These are separate extended pathways, not conflated with mainstream programme entries.

The subject pools deliberately exclude the named programme prerequisites so the same NSC result is not counted twice. The new routes are a selected subset of the full UFH prospectus.

Official source: [UFH 2027 Undergraduate Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf).


### Seven-subject basket audit: Wits, UWC and Stellenbosch (17 December 2026)

A second calculator audit identified three subject-selection rules that needed to be represented more precisely. The scoring bands were already present, but the earlier implementation could count too many entered subjects or treat the wrong language as a compulsory score component.

- **Wits:** the score now selects the best seven results, including Life Orientation, and keeps English plus any programme-required score subjects in the basket. Further Studies subjects are eligible for inclusion in the seven; the code no longer adds every entered mark to the total. The English/Mathematics bonus and separate Life Orientation scale remain intact.
- **UWC:** the calculator now follows the university's seven-part basket: English, one additional language, Mathematics or Mathematical Literacy, Life Orientation, and the three best other subjects. Mathematics Literacy uses the other-subject points column, not the pure-Mathematics column. Missing the additional language is reported as an incomplete estimate.
- **Stellenbosch:** the compulsory language is the highest Language of Learning and Teaching result in English or Afrikaans. A different Home Language, such as Sepedi, cannot replace that category. The score then adds the five best other eligible 20-credit NSC subjects; Life Orientation and Advanced Programme/non-NSC results are excluded.

Regression tests now cover extra results beyond the seven-subject limit, a programme-required Wits subject, UWC's additional-language requirement and fixed seven-subject total, and Stellenbosch's English/Afrikaans language-of-learning rule.

Official references reviewed:
- [Wits — Entry requirements and APS calculation](https://www.wits.ac.za/undergraduate/entry-requirements/)
- [UWC — South African APS calculator and seven-subject basket](https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator)
- [UWC — Admissions criteria for 2027 (PDF)](https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf)
- [Stellenbosch University — Admission and selection requirements](https://www.su.ac.za/en/apply/undergrad/apply-0/admission-and-selection-requirements)

These formulas remain planning estimates. Faculty/course prerequisites, selection limits and the live prospectus still take precedence.


### Wits Further Studies input and NSC separation (18 December 2026)

The learner subject selector now includes the four IEB Further Studies courses named by the IEB: Afrikaans, English, Mathematics and Physics. These are explicitly labelled as non-NSC subjects. Wits' current entry page says Further Studies (formerly Advanced Programme) subjects are included in its seven-subject APS, while the IEB confirms they are not registered NSC subjects and are issued on a separate statement/certificate.

Implementation safeguards:
- Wits may include an entered Further Studies result in its seven-subject APS basket.
- Standard 7-point/8-point NSC calculators exclude Further Studies from their NSC subject basket.
- The NSC certificate-pass estimator filters Further Studies results before counting the seven NSC subjects. This prevents a Further Studies result from displacing an NSC result or inflating an NSC Bachelor endorsement estimate.
- The learner wizard requires at least two NSC results (including English) before advancing; Further Studies marks alone cannot satisfy the NSC subject-count gate.
- Regression tests cover a Further Studies result entered before the seven NSC results, and check that Wits can count Further Studies without changing the certificate-pass estimate.

Official sources:
- [Wits — Undergraduate entry requirements and APS](https://www.wits.ac.za/undergraduate/entry-requirements/)
- [IEB — Categories of Achievement in the NSC (Further Studies note)](https://www.ieb.co.za/assessment/high-schools/national-senior-certificate/categories-of-achievement-in-the-nsc)
- [DBE — Subject choice and career pathing](https://www.education.gov.za/lnformationfor/Leamers/SubjectChoiceandCareerPathing/tabid/980/Default.aspx)

The IEB says Further Studies Afrikaans, English, Mathematics and Physics are not registered NSC subjects. The implementation therefore keeps their effect confined to institutional score formulas that explicitly permit them. This does not change the NSC pass rules or other universities' score baskets.


### CUT admission-score evidence rechecked (18 December 2026)

The official CUT Admission Points page was checked again against the current 2027-facing information. It still publishes the NSC 2–8 conversion table (30–39%=2 through 90–100%=8), a general 27-point benchmark, Life Orientation as part of the final score capped at one point, a general English expectation of 50%, and possible selection assessment for scores of 22–26. The official Course Calculator currently presents 45 programme entries and collects programme-subject categories, but it does not itself state a universal six-academic-subject selection basket.

The latest accessible CUT Calendar remains the 2026 calendar. Its NSC section explicitly describes the best six subjects plus Life Orientation, with LO contributing one point. This is strong corroborating evidence for the calculation, but it is not a direct confirmation that no 2027 programme/faculty exceptions have changed. CUT therefore remains method-pending for the general calculator: Bokamoso records the verified bands and LO cap, but does not infer the 2027 subject basket from a prior-year calendar.

Official references rechecked:
- [CUT — Admission Points](https://www.cut.ac.za/admission-points-ap)
- [CUT — Course Calculator (45 programme entries)](https://www.cut.ac.za/Course-calculator)
- [CUT — Academic and Institutional Calendars (2026 Calendar)](https://www.cut.ac.za/calendar/)


### NSC certificate endorsement logic re-audited against current DBE sources (18 December 2026)

The certificate-pass helper was rechecked against the DBE's current NSC examination FAQ and the 2025 National Senior Certificate Examination Report, Table 3.7.2. It separates the baseline NSC pass estimate from Higher Certificate, Diploma and Bachelor's admission thresholds.

- The baseline estimate checks a Home Language result at 40%, two other subjects at 40%, and at least six passed NSC subjects.
- Higher Certificate access adds at least 30% in the intended institution's language of learning and teaching.
- Diploma access checks at least four 20-credit academic subjects at 40% or above (including Home Language), at least six academic subjects at 30% or above, and the language-of-learning threshold. Life Orientation is excluded from these academic counts.
- Bachelor's access checks at least four academic subjects at 50% or above (excluding Life Orientation), at least 40% in Home Language, and at least 30% in the language of learning and teaching.
- All registered NSC results supplied by the learner are considered; the estimator no longer truncates at seven or relies on the order in which results were entered. The DBE policy permits additional subjects where they have been offered across Grades 10–12 and the applicable internal-assessment requirements are met. Bokamoso cannot independently verify those conditions.
- IEB Further Studies results are excluded from NSC certificate and endorsement counts, even though Wits may include them in its own APS.
- The LoLT value uses English as a default proxy and must be checked against the learner's actual language of learning and teaching. The mark-only estimate cannot verify SBA evidence, subject registration, condonation, practical components or final Umalusi certification.

Regression tests cover the DBE thresholds, use of additional registered subjects, the Home Language boundary, Diploma subject counts and Further Studies exclusion.

Official references:
- [DBE — FAQs on NSC Examinations](https://www.education.gov.za/Curriculum/NationalSeniorCertificate(NSC)Examinations/FAQsonExams.aspx) (accessed 18 December 2026)
- [DBE — 2025 National Senior Certificate Examination Report, Table 3.7.2](https://www.education.gov.za/Portals/0/Documents/Reports/2025%20NSC%20Examination%20Report.pdf#page=29)
- [DBE — Policy for the National Senior Certificate, additional-subject conditions](https://www.education.gov.za/Portals/0/DoE%20Branches/FET/FET%20Policies/NationalSeniorCertNQF4.pdf#page=13)

This remains an estimate from marks entered by the learner, not a replacement for the Umalusi-certified statement of results or an institution's own admission decision.


### Final APS regression refinements (18 December 2026)

Two further edge cases are now covered by the scoring and matching tests:

- When a learner reports more than one official-language Home Language subject, the NSC certificate estimator uses the highest entered Home Language mark for the minimum Home Language threshold. It still counts distinct subject keys for the other subject requirements.
- For programme rules that publish alternatives (for example Mathematics **or** Mathematical Literacy, or Life Sciences **or** Physical Sciences), an otherwise-complete profile that is within 10 percentage points of one permitted alternative can be labelled **Within reach** rather than a full miss. This does not override any APS shortfall, any additional failed subject requirement or pending institutional scoring method.

The latest branch CI run validates the data, executes the expanded admission-logic regressions, lints the changed admission modules, and completes the TypeScript production build.
