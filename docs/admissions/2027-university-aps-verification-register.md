# 2027 university APS verification — outstanding institutions

Checked: 17 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

## Completed source review: University of Cape Town (UCT) — 2027 programme routes

**Status: configured UCT six-subject NSC score; 28 2027 programme references, all flagged for faculty selection review. Rechecked 16 December 2026.**

The official 2027 NSC admissions guide confirms the UCT six-subject formula: the six best NSC percentages, excluding Life Orientation and Advanced Programme subjects, including English and any programme-required subjects; marks below 40% score zero. For Commerce, EBE, Humanities and Law, the FPS equals this school-subject score out of 600. Health Sciences adds three NBT components to the subject APS for a full FPS out of 900. WPS is a separate adjusted score and is not calculated by Bokamoso.

**The 2027 catalogue now has 28 UCT programme references:**
- Commerce: mainstream BCom/BBusSc, Computer Science/Statistics/Data Science specialisation, and Actuarial Science/Quantitative Finance.
- Engineering and the Built Environment: Chemical, Civil, Mechanical, Mechanical & Mechatronic, Electrical, Electrical & Computer, Mechatronics, Geomatics, Construction Studies, Property Studies and Architectural Studies.
- Humanities: BA, BSocSc, PPE, Social Work, Fine Art, Theatre & Performance and Music.
- Law: four-year undergraduate LLB.
- Health Sciences: MBChB, Physiotherapy, Occupational Therapy, Audiology and Speech-Language Pathology.

The previous generic BSc Engineering row was removed. It used one threshold for all engineering disciplines even though UCT's 2027 table specifies different subject combinations and offer bands. Individual engineering records now preserve the actual Mathematics and Physical Sciences thresholds. Architecture also carries its separate portfolio requirement.

Commerce's 2027 guide distinguishes **FPS 430 for possible consideration** from **Band A guaranteed admission at FPS 435** for mainstream and Computer Science/Statistics routes. It publishes WPS Band B thresholds and NBT AL/QL conditions. The Actuarial/Quantitative Finance route uses its separate Band A FPS 500, Mathematics 80%, English HL 60% / FAL 80% and NBT requirements.

Humanities entries preserve the FPS, English and NBT Academic Literacy conditions; PPE also includes Mathematics and Quantitative Literacy. The BSW note retains the possible interview/professional-suitability requirement. Fine Art requires a satisfactory portfolio evaluation, Theatre & Performance requires a satisfactory audition, and both state that portfolio/audition performance is the leading selection indicator. BMus adds an audition, NSC Music 60% or equivalent, Unisa Music Theory Grade V and Music Practical Grade VII or above. These non-matric assessments are not reduced to percentages by Bokamoso.

The four-year undergraduate LLB publishes Band A FPS 500 with NBT AL Proficient and QL Intermediate or above, Band B WPS 500 with the same NBT levels, and a targeted Band C route at FPS 470 with both NBTs Proficient. International applicants with NSC have a separate probable-admission threshold of FPS 510 and NBT requirements. The app does not collect NBT results, calculate WPS or infer which Band C applicant category applies.

Health Sciences programme records preserve school-subject APS subminimums (MBChB 450; Physiotherapy 360; Occupational Therapy, Audiology and Speech-Language Pathology 340), the required subject profiles, and the full-FPS/NBT caveat. These subminimums are not the full FPS. Bokamoso does not claim that a learner meets the complete Health Sciences offer profile without the NBT components.

**Implementation safeguard:** all 28 UCT routes have `sourceYear: 2027`, official source links and programme-specific `admissionReview` text. Because NBT scores, WPS, portfolio/audition outcomes or other faculty selection conditions are not captured, matches stay **review / not assessed** rather than "qualify" or "miss". The existing UCT score calculation is a school-subject score only; it is not a complete admission selection model.

Official sources:
- 2027 NSC admissions guide (general UCT APS/FPS method, Commerce, Humanities, Law and Health Sciences NBT conditions): https://www.video.uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf
- 2027 EBE NSC entrance requirements (programme subject baskets and EBE bands): https://ebe.uct.ac.za/sites/default/files/media/documents/ebe_uct_ac_za/53/ebe-2027-nsc-entry-requirements.pdf
- 2027 UCT Undergraduate Prospectus (Health Sciences subminimum APS, LLB NBT requirement, programme details and selection rules): https://undergrad.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf
- EBE admissions requirements page: https://ebe.uct.ac.za/apply-ebe/entrance-requirements

These entries increase the university programme catalogue to **492 records across all 26 public universities**. They do not change the configured institutional-method count: 19 methods remain configured and seven remain pending.

## Completed in this change: University of South Africa (UNISA)

**Status: configured — source method is explicit.**

UNISA's official 2027 general-admission page states that its APS uses six recognised 20-credit subjects, excludes Life Orientation because it is a 10-credit subject, and applies the NSC achievement levels: 80–100 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; 0–29 = 1. Maximum = 42.

- General method source: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa%2Flms.xsl
- 2027 selection and capacity caveat: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027

Implementation notes:
- Added a dedicated `unisa` method; did not reuse a generic method label that could conceal institutional differences.
- Six recognised 20-credit NSC subjects are scored on the 1–7 scale; Life Orientation (10 credits) and Advanced Programme subjects are excluded.
- Qualification-specific subject prerequisites are checked separately from the general APS. Unless an official programme source explicitly instructs otherwise, a required subject is not forced into the six APS slots. This avoids replacing a higher-scoring recognised subject with a lower-scoring prerequisite and keeps the displayed general APS consistent with the published six-subject method.
- UNISA's 2027 selection process also considers factors beyond APS, including the school attended and other socio-economic factors, and is subject to available spaces. Meeting a programme minimum is not an admission offer.
- Added regression cases for band boundaries, six-subject selection, Life Orientation exclusion, independent programme prerequisites and six source-linked 2027 qualification routes.

### UNISA 2027 programme catalogue tranche — implementation record

Nine current official UNISA 2027 qualification pages have been transcribed into `src/data/courses.ts`:

| Qualification | Published APS | Qualification code | NSC entry checks represented |
| --- | ---: | --- | --- |
| Bachelor of Commerce (General) | 21 | 98314 - GEN | Bachelor endorsement; 50% language of teaching and learning; 50% pure Mathematics |
| Bachelor of Business Administration | 21 | 98316 - BBA | Bachelor endorsement; 50% language of teaching and learning; 50% Mathematics |
| Bachelor of Accounting Sciences in Financial Accounting | 21 | 98302 - FA1 | Bachelor endorsement; 50% language of teaching and learning; 50% Mathematics or 60% Mathematical Literacy |
| Bachelor of Education in Foundation Phase Teaching | 23 | 90102 | Bachelor endorsement; 50% language of teaching and learning; 40% Mathematics or 50% Mathematical Literacy |
| Diploma in Information Technology | 18 | 98806 - ITE | Diploma endorsement; 50% language of teaching and learning; 50% Mathematics |
| Higher Certificate in Economic and Management Sciences | 15 | 98237 | 30% language of teaching and learning |
| Higher Certificate in Marketing | 15 | 98229 | 30% language of teaching and learning |
| Higher Certificate in Mathematics and Statistics | 15 | 90129 | 30% language of teaching and learning; 40% Mathematics |
| Higher Certificate in Physical Sciences | 15 | 90101 | 30% language of teaching and learning; 40% Mathematics |

Every record includes the 2027 source year, official qualification code, SAQA identifier and direct official qualification-page URL. Higher Certificates are labelled as alternative entry/pathway options. The Diploma in IT record models the published NSC route only; UNISA also publishes a separate N4 entry route that is not calculated from matric subject marks. The BCom page also allows certain applicants with prior UNISA Higher Certificates or College of Economic and Management Sciences diplomas; those routes are not assessed by this NSC-mark model.

As at 14 December 2026, UNISA’s official FAQs say undergraduate applications for the 2027 academic year are closed. These are historical 2027 requirements snapshots, not an open intake or invitation to submit an application. The Unisa qualification pages state that qualification-specific prerequisites and the academic APS operate alongside a selection process with capacity limits and other selection factors. Bokamoso therefore describes its output as listed minimums, not an admission decision. The six-subject APS is calculated independently from these programme subject prerequisites; the prerequisites do not displace a higher-scoring subject from the six APS slots without an explicit official instruction.

Official sources (UNISA 2027 qualification pages):
- BCom General: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Bachelor-of-Commerce-%2898314-%E2%80%93-GEN%29
- Bachelor of Business Administration: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Bachelor-of-Business-Administration-%2898316-%E2%80%93-BBA%29
- Bachelor of Accounting Sciences in Financial Accounting: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Bachelor-of-Accounting-Sciences-in-Financial-Accounting-%28Revised-Curriculum-2020%29-%2898302-%E2%80%93-FA1%29
- Bachelor of Education in Foundation Phase Teaching: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Bachelor-of-Education-in-Foundation-Phase-Teaching-%2890102%29
- Diploma in Information Technology: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Information-Technology-%2898806-%E2%80%93-ITE%29
- Higher Certificate in Economic and Management Sciences: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Higher-Certificate-in-Economic-and-Management-Sciences-%2898237%29
- Higher Certificate in Marketing: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Higher-Certificate-in-Marketing-%2898229%29
- Higher Certificate in Mathematics and Statistics: https://mobi.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Higher-Certificate-in-Mathematics-and-Statistics-%2890129%29
- Higher Certificate in Physical Sciences: https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Higher-Certificate-in-Physical-Sciences-%2890101%29

## Completed source review: North-West University (NWU) — 2027

**Status: configured — Council-approved eight-point NSC APS method rechecked 16 December 2026.**

The NWU Admissions Policy (Council-approved 13 March 2025, review date 2028) takes precedence where it conflicts with other NWU guidelines or frameworks (section 1.2). Sections 6.1.2 and Appendix 2 define APS as three compulsory 20-credit subjects plus the next best three. Table 3 identifies the compulsory subjects as two official languages and Mathematics or Mathematical Literacy. Table 1 uses an eight-point NSC scale: 90–100% = 8, 80–89% = 7, down to 0–29% = 1. Life Orientation is excluded. Maximum = 48.

The 2027 Grade 12 Prospectus confirms six subjects excluding LO but illustrates only results up to 85%; it does not show the 90%+ NSC band. The official live NWU APS Calculator asks for two language results, a Mathematics result and three additional subject results. This is consistent with the Council policy's core-subject construction. Bokamoso now uses a dedicated `nwu` method instead of the former standard 7-point /42 method. The result reserves two different official languages and Mathematics / Mathematical Literacy, then selects the next three highest eligible subjects. It will not allow two levels of the same language to fill both language slots.

Added `docs/admissions/2027-nwu-aps-audit.md` and regression coverage for the 89/90 boundary, compulsory subject selection, LO exclusion, the maximum score and missing / duplicate-language core cases. Programme prerequisites and selection conditions remain separate from the general APS.

Official sources:
- Council-approved 2025 Admissions Policy: https://www.nwu.ac.za/sites/www.nwu.ac.za/files/files/i-governance-management/policy/2025/7P_7.1_Admissions-Policy-approved-Council-13-March-2025.pdf
- 2027 Grade 12 Prospectus: https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf
- Live NWU APS Calculator: https://studies.nwu.ac.za/studies/aps-calculator

## Completed source review: University of Pretoria (UP) — 2027

**Status: configured with a review safeguard when more than six recognised 20-credit marks are entered. Rechecked 16 December 2026.**

UP's APS conversion uses the NSC 1–7 scale on six recognised 20-credit subjects, excludes Life Orientation (a 10-credit subject), and has a maximum of 42. The 2027 admission requirements tables supply current programme APS floors and subject-level conditions; these are separate checks from the general APS.

The unresolved point is subject selection when more than six eligible 20-credit subjects are entered. UP's official materials describe six recognised subjects, and an older official guide uses the wording “any six”, but the accessible current sources do not explicitly confirm a highest-six selection rule. Bokamoso therefore calculates the six highest marks provisionally in this edge case, adds a review warning, and prevents the learner's result from being presented as a confirmed qualify/miss outcome. Profiles with exactly six eligible subjects are not affected by this ambiguity.

Added `docs/admissions/2027-up-aps-audit.md` and regression tests for the ordinary six-subject profile and the additional-subject review safeguard. UP's programme-specific English, Mathematics, Physical Sciences and other minima remain separate unless a course rule explicitly states otherwise.

Official sources:
- 2027 admission requirements tables: https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf
- 2026 NSC/IEB Undergraduate Prospectus: https://www.up.ac.za/media/shared/368/2025/up_ug-prospectus-2026_nsc-ieb_devv4_web.zp260601.pdf
- UP student recruitment APS explainer: https://www.up.ac.za/media/shared/434/ZP_Files/become-a-proud-tuks-student.zp70841.pdf

## Completed source review: University of Johannesburg (UJ) — 2027

**Status: configured — six-subject 1–7 NSC method rechecked 16 December 2026.**

UJ's official 2027 Undergraduate Prospectus, page 15, confirms that its NSC APS adds the achievement ratings for six school subjects and excludes Life Orientation. The published conversion runs from 1 point for 0–29% to 7 points for 80–100%. The prospectus also says Mathematics Paper 3 does not count.

UJ's official FAQ clarifies that the six APS subjects **must include the required subjects for the selected programme**. Bokamoso's UJ matcher therefore reserves the course's stated required subject groups within the six APS places, while checking their minimum percentages separately. A learner cannot meet a programme subject minimum merely because that subject was included in the APS calculation.

Added the UJ audit at `docs/admissions/2027-uj-aps-audit.md` and regression tests for conversion boundaries, LO exclusion, six-subject selection, programme-required subject inclusion and separate subject minima. The catalogue currently holds ten UJ programme references and is explicitly a starter tranche, not a complete prospectus transcription.

Official sources:
- 2027 Undergraduate Prospectus: https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf
- UJ FAQ: https://www.uj.ac.za/frequently-asked-questions/

## Completed source review: University of KwaZulu-Natal (UKZN) — 2027

**Status: configured with a score-review safeguard when a selected subject is 90% or higher. Rechecked 16 December 2026.**

The official 2027 Undergraduate Prospectus states that the general NSC-Deg APS adds the performance ratings of six subjects and excludes Life Orientation. Mathematics Paper 3 is not a full subject and is excluded. For applicants with more than seven subjects, the prospectus specifies English (HL or FAL), Mathematics or Mathematical Literacy, and the four best remaining subjects, excluding LO and Mathematics Paper 3. All listed school subjects are treated equally.

A source discrepancy remains at the top band: the prose on prospectus page 17 says that 90–100% receives eight points, but the printed table below shows 80–100% as a seven-point row. Bokamoso follows the explicit prose instruction and calculates 90–100% as eight points. Whenever a selected subject is at least 90%, the result is labelled **Confirm with institution**, including cases that would otherwise be shown as a miss. This avoids presenting a score affected by the conflicting table as definitive.

The dedicated audit is `docs/admissions/2027-ukzn-aps-audit.md`. Primary source: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf

## Completed source review: Tshwane University of Technology (TUT) — 2027

**Status: configured with a review safeguard for subject selection when more than six eligible marks are entered.**

The official 2027 first-year guide explicitly excludes Life Orientation and achievement Level 1 from APS and requires a National Senior Certificate with at least six subjects. It publishes the NSC achievement-level conversion and programme-specific APS thresholds. The official 2027 text available for this review does not explicitly state which six subjects must be selected when an applicant has more than six eligible marks. Some secondary summaries describe a best-six calculation, but Bokamoso does not treat those summaries as proof of TUT's exact 2027 selection rule.

Bokamoso retains the six-highest calculation as a provisional estimate, not a confirmed institution-wide selection rule. When more than six eligible non-LO, non-Advanced-Programme marks are present, the APS result carries a review warning and programme outcomes are labelled **Confirm with institution**, including cases that would otherwise be shown as a miss. When six or fewer eligible marks are present, no best-six selection is required by the input set, although course-specific subject levels and programme thresholds still apply. Programme-required subjects are kept in the provisional calculation when the programme record calls for them; this is also surfaced as provisional when the learner has a larger eligible pool.

The 2027 guide separately requires at least six NSC subjects, including English (Home or First Additional Language) at Level 3 or higher and the programme-specific Mathematics / Technical Mathematics / Mathematical Literacy and further compulsory subjects. The guide explicitly excludes Life Orientation from APS, even though it may still appear as a school-result or admission field.

The directory method remains a 42-point maximum for six seven-point NSC bands. The programme catalogue contains 47 source-linked 2027 routes across Arts and Design, Economics and Finance, Engineering and the Built Environment, and Science. This is a partial catalogue, not a claim of complete faculty coverage.

Sources:
- Official TUT 2027 General Information for First Year Enrolment: https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf
- TUT 2027 First Year Course Information prospectus: https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf

## Remaining seven institutions — evidence review

### Second-pass APS verification snapshot — 16 December 2026

| Institution | What the current official evidence establishes | Why the universal calculator remains disabled |
|---|---|---|
| DUT | The 2027 FAQ directs applicants to programme leaflets; current route rules differ. The 9 November 2026 CAO changes notice revises six 2027 route records (including the Sport Science subject count and Pulp and Paper alternatives), but still does not publish a university-wide points formula. | Programme-specific points tables, ranking systems and subject baskets cannot establish the common counted-subject set, weights and LO policy needed for one university calculator. DUT remains pending with 27 dated 2027 programme leads plus three undated current departmental-page references; all 30 are review-only. |
| MUT | The current admissions page explicitly says faculty aggregates use the best five subjects. Its NSC table defines 40–100% bands, including 90–100%=8. | The page gives no 0–39% points and does not specify general Life Orientation handling. Faculty and department pages also use different baskets and exclusions, including a department that says best six excluding LO. |
| UFH | The live 2027 calculator explicitly says NSC seven-point scale and shows seven fields: Home Language, First Additional Language, Mathematics, LO and Subject 5–7. The 2027 guide explicitly caps LO at Level 4 for Management and Commerce degrees. | The 2027 material does not define selection of the final three fields for learners with more than seven subjects or a common LO rule across faculties. The historical 2026 0–8 table is not substituted for 2027. |
| SMU | Current Medicine and Dentistry pages publish 1–7 NSC conversion tables and separate seven-subject baskets. Pharmacy publishes a different conversion table starting at 50%, and current Health Care Sciences pages contain conflicting routes. | Scoring is school/programme-specific and some source pages do not identify the 2027 intake. No one university-wide conversion and basket can be safely applied to all SMU courses. |
| SPU | The official 2026 prospectus and calculator image publish base NSC bands, Mathematics/Home Language bonus points and a separate LO score. A document titled 2027 Undergraduate Prospectus has surfaced on a third-party host with the same table. | The 2027 copy is not on an SPU-controlled host and its official short-link could not be inspected. The official admission page still states 2026 requirements; the full 2027 subject-slot and bonus aggregation rule is not primary-source verified. |
| UNIZULU | The current official handbooks located are 2026 faculty publications. Education and Commerce/Administration/Law describe six relevant subjects and an 8-point scale; Science/Agriculture/Engineering describes six best subjects on a 1–7 scale; Humanities publishes a different designated-subject route. | These are dated faculty rules, not one 2027 university-wide calculation. Current Computer Science pages also disagree on points and Mathematics thresholds. |
| VUT | The new 17th-edition 2027 Management Sciences prospectus defines the full NSC 0–29% to 90–100% score bands, bonus categories and LO exclusion. The 2027 Applied & Computer Sciences prospectus confirms a six-subject/LO-excluded cap for IT and Extended IT only; other routes publish distinct minima and bonuses. | The FMS APS subject set/aggregation and bonus addition order remain unclear, and the FACS IT rule cannot be generalised. The 2027 Engineering & Technology and Human Sciences evidence still needs faculty-level reconciliation. |

**Audit outcome:** this second pass confirms the seven pending statuses rather than weakening the safeguards. No university is promoted to a configured APS method on the basis of a programme minimum, a partial points table or a rule confined to one faculty. Each remains pending until the current official source defines the conversion, counted subjects, exclusions and faculty scope needed by the calculator.

### Durban University of Technology (DUT)
**Status: pending — official 2027 programme routes and points bands have been located, but one university-wide counted-subject method has not been verified. Rechecked 16 December 2026.**

**Original CAO 2027 programme tranche:** eight NSC-facing routes were transcribed from the official CAO Handbook: Business & Information Management and ECP, Accounting Foundation at two campuses, Clothing Management, Pulp and Paper Technology, Management Sciences: Operations, and BEd Civil Technology. Only Operations (25) and BEd Civil Technology (28) carry single numeric point values. Accounting Foundation says 24–25 points will be considered, so no fixed threshold is encoded. The other five routes do not print numeric points totals. All remain review-only while the institution-wide scoring method is pending. Source: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf

The official DUT 2027 Application and Registration FAQ says undergraduate applications go through the Central Applications Office (CAO) and gives **30 September 2026** as the general 2027 closing date. It says some programmes have earlier closing dates and directs applicants to the official Study Opportunities and Career Leaflets pages to check compulsory subjects and points. The FAQ does not publish a common APS subject-counting formula.

Two named official faculty notices publish later, route-specific dates:
- **Faculty of Applied Sciences:** the official extension flyer gives **31 October 2026** and lists seven programmes. Three publish 28 points; four state subject levels without a numeric points total. The extension date has passed.
- **Faculty of Engineering and the Built Environment:** the official “New Programmes for 2027 Entry” flyer gives **31 December 2026** for eight ECP routes. It publishes NSC Degree entry and named subject levels, but no numeric APS total. This date remains future on 15 December 2026 and applies only to those eight routes.

The current Career Leaflets index links programme-specific documents. The inspected Analytical Chemistry and Food Science and Technology leaflets use an NSC points table with 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 20–29%=1. The table alone does not define the number or categories of subjects counted for every DUT qualification:
- **Diploma in Analytical Chemistry:** NSC Diploma entry, English Level 4, Mathematics Level 4, Physical Sciences Level 3 and two further recognised 20-credit subjects at Level 3; no numeric APS total is stated in the leaflet.
- **Bachelor of Applied Science in Food Science and Technology:** 28 points excluding Life Orientation, English/Mathematics/Physical Sciences/Life Sciences Level 4, and one additional recognised 20-credit subject at Level 4.

A further check of current official route pages gives two distinct examples:
- **ND: Financial Information Systems:** requires English HL Level 3 or FAL Level 4; Mathematics Level 3 or Mathematical Literacy Level 5; Accounting Level 3; and two additional 20-credit subjects at Level 3. The two additional subjects cannot include Life Orientation or more than one language. Applicants are ranked using their six best subjects excluding LO. No fixed APS total is published. Source: https://www.dut.ac.za/course/career_leafletsaccinfo-fin-info-systems-tech-pdf/
- **ND: Surveying:** publishes a route-specific NSC score of 28 for conditional acceptance. It maps NSC levels 1–7 to points 1–7, doubles Mathematics and Physical Sciences, sums the scores and gives no points for LO; final selection remains at HOD discretion. It does not establish a formula for other DUT courses. Source: https://www.dut.ac.za/course/career_leafletsebe-surveying-pdf/

These current pages do not all identify a 2027 intake year. They are retained as route-level evidence only, not as a common 2027 institutional APS method.

The 2027 faculty flyers and career leaflets should be treated as programme-specific evidence. A common points conversion does not establish a universal subject-counting or Life Orientation rule.

**Implementation decision:** retain DUT as `pending`, maximum 0. Keep all 27 programme leads review / not assessed; preserve route-specific published minimums and descriptive NSC-entry routes without inventing scores. Retain route-specific deadlines without applying them to all DUT programmes. Do not implement the leaflet points table as a university-wide calculator until DUT confirms subject count, subject categories, Life Orientation handling and faculty/programme selection rules.

**Later CAO 2027 Entry Requirement Changes notice (9 November 2026):** this update explicitly marks its left-hand entry rules “No longer valid” and its right-hand column “NEW Entry Requirements”. It was compared with both the original Handbook and the October DUT faculty notices. It:
- reduces Bachelor of Applied Science in Sport Science and Management (DU-D-SSM) from three to **two** additional 20-credit Level 4 subjects while retaining the printed 28-point score;
- confirms Diploma in Tourism Management (DU-D-DTM) at 26 points with English HL/FAL 4, Mathematics 2 / Mathematical Literacy 3 or Accounting 3, and three other Level 3 20-credit subjects;
- publishes current NSC requirements without a points total for mainstream BEngTech Chemical Engineering (DU-D-ECH);
- changes Diploma in Engineering Technology in Civil Engineering (DU-I-DNC) to three additional 20-credit Level 4 subjects and removes Technical Sciences as an NSC alternative to Physical Sciences;
- updates Pulp and Paper Technology (DU-D-DPP) to English 4, Mathematics 4 or Technical Mathematics 5, Physical Sciences 4 or Technical Sciences 5, and two further 20-credit Level 3 subjects; and
- replaces the older Ecotourism points figure of 25 with a blank new NSC score cell while publishing the revised English, Mathematics/Mathematical Literacy, designated subject and two-additional-subject requirements.

The blank new score cells are not zero-point APS thresholds. The app adds four route records (DU-D-ECH, DU-I-DNC, DU-D-DTM and DU-P-ET3) and updates the existing DU-D-SSM and DU-D-DPP records. The 27 DUT programme records remain review-only because the institution-wide APS conversion, subject selection and Life Orientation rules have not been established.

Source: https://www.cao.ac.za/download/Entry%20Requirement%20Changes%202027%20Entry%20-%2009.11.2026.pdf

Official sources (checked 16 December 2026):
- 2027 Application and Registration FAQ: https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/
- 2027 programmes open page: https://www.dut.ac.za/2027-programmes-open-for-applications/
- 2027 Faculty of Applied Sciences extension flyer: https://www.dut.ac.za/wp-content/uploads/2026/10/FAS-CAO-EXTENDED-APPLICATIONS-ADVERT.pdf
- 2027 Faculty of Engineering and the Built Environment ECP flyer: https://www.dut.ac.za/wp-content/uploads/2026/10/FEBE-CAO-EXTENDED-APPLICATIONS.pdf
- Career Leaflets index: https://www.dut.ac.za/student_services/career_leaflets/
- Analytical Chemistry leaflet: https://www.dut.ac.za/wp-content/uploads/career_leaflets/FAS%20Chemistry.pdf
- Food Science and Technology leaflet: https://www.dut.ac.za/wp-content/uploads/career_leaflets/FAS%20Food%20Tech.pdf

### Mangosuthu University of Technology (MUT)
**Status: pending — rechecked against the current official general admissions and application pages on 16 December 2026; important calculator inputs remain unspecified.**

The official general admissions page says faculty aggregates use the best five subjects. Its NSC matrix publishes 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7 and 90–100% = 8. It still publishes no value for 0–39%, and it does not state a general Life Orientation rule. The page says faculty minimums are programme-specific and points applicants to the CAO handbook.

A fresh check of MUT's official **Apply** page adds faculty-specific requirements but does not close those gaps:
- **Management Sciences:** the page states a minimum of 25 points for all programmes and lists English, Mathematics and Accounting at 50% or above, with further departmental screening. It does not define how these named requirements interact with the general best-five aggregate or publish a complete 2027 scoring table.
- **Engineering:** English, Mathematics and Physics are listed at 50% or above, with further departmental screening; the page does not publish a faculty-wide numeric points floor or a complete subject-counting formula.
- **Applied and Health Sciences:** English, Mathematics, Physical Science, Agricultural Science and Life Sciences are listed at 50% or above, with further departmental screening; no complete faculty-wide points formula is supplied on this page.

The official department pages also demonstrate programme-level differences:
- Information and Communication Technology states a minimum of 23 points from the **best six subjects excluding Life Orientation**, including English and Mathematics or Mathematical Literacy. It warns that final placement can use ranking and/or an entrance test.
- Accounting and Law lists a 25-point minimum and specific English, Accounting, Mathematics/Mathematical Literacy and three-additional-subject requirements; the additional subjects are explicitly excluding Life Orientation.
- Marketing lists a 25-point total, requires English plus Mathematics, Mathematical Literacy or Accounting and four other subjects, and explicitly excludes Life Orientation and subjects at achievement levels 1 or 2 from selection.

The official 2026 First-Year Prospectus repeats the 40–100% points bands and a general 25-point minimum, but it is a **2026** publication and does not fill the missing 0–39% bands or establish a universal Life Orientation rule for 2027. The current Apply page does not identify a complete replacement 2027 scoring specification. These programme/faculty requirements must not be combined into a fabricated university-wide calculator.

**Implementation decision:** retain `pending`. Do not encode a generic five-subject calculator: the general page leaves the lower bands and LO treatment unresolved, while official faculty and programme pages publish different subject baskets and exclusions. Programme-specific admission requirements may be recorded separately only with their own source year and pathway; they do not resolve the institution-wide calculator.

Sources (official MUT pages; rechecked 16 December 2026, with source year stated where published):
- General admissions requirements and points matrix (current page; intake year not stated): https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- Official application page and faculty minimum subject requirements (current page; intake year not stated): https://www.mut.ac.za/prospective-students/apply/
- Official 2026 First-Year Prospectus (2026): https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf
- ICT department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/
- Accounting and Law department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-accounting-and-law/
- Marketing department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-marketing/

**New programme coverage from the official CAO Handbook Entry 2027:** 19 MUT NSC-facing route records are included in the programme registry. Eleven routes have explicit CAO points minima (22–34); eight engineering routes publish subject-level entry requirements without a numeric point total. The source includes the programme-specific Office Management & Technology note excluding LO and achievement levels 1 and 2 from selection, but that note is not a general MUT scoring rule. Three additional current MUT departmental webpage leads are also in the registry (Diploma in Human Resource Management, Diploma in Marketing and Diploma in Public Management); none of the pages identifies an intake year, so these are stored without a 2027 source-year tag and remain separate from the dated CAO tranche. The Public Management record omits the programme code because the department page title and the separate faculty index's Public Administration code are not reconciled. The Office Management & Technology CAO route now includes the current departmental page as a supplementary source. All 22 records remain review-only because the general points conversion is still incomplete and faculty-specific subject baskets are not interchangeable.

Official 2027 programme source: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf

**New 2027 programme evidence from the official CAO Handbook:** nine UNIZULU NSC-facing route records have been added, covering BCom, augmented BCom, BSc Human Movement Science, BSc Hydrology and Higher Certificate Accountancy routes. Their published CAO programme minima range from 22 to 28 points. These records do not supply a general UNIZULU APS calculation and remain review-only.

Official 2027 source: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf

**Additional CAO 2027 Education catalogue notice:** the CAO “New Programmes Not Listed in the Handbook” page lists ten four-year UNIZULU BEd Senior/FET subject-specialisation routes (codes ZU-M-IEO, IEP, IEQ, ILK, ILV, ILX, ILQ, ILF, ILI and ILZ) with a 30 November 2026 closing date. The index does not show their detailed minimum entry requirements, so these remain catalogue-only leads: no numeric points minimum, NSC endorsement or subject thresholds are inferred. Source: https://www.cao.ac.za/download/New_Programmes.html

### University of Fort Hare (UFH)
**Status: pending — the live 2027 calculator now explicitly confirms an NSC seven-point scale and seven named input fields, but the available 2027 material does not establish a safe institution-wide subject-selection and Life Orientation rule for every faculty. Rechecked 16 December 2026.**

The current official admissions page is explicitly labelled **2027 Applications**. It says the calculator uses the **National Senior Certificate seven-point scale** and exposes exactly seven fields: Home Language, First Additional Language, Mathematics, Life Orientation, Subject 5, Subject 6 and Subject 7. This is stronger evidence than the earlier 2026 prospectus alone: the current 2027-facing source names the scale and the calculator's input structure. It still calls the result an estimate and says final admission depends on programme entry requirements. The page does not explain how to choose the three additional subject slots when an applicant has more than seven NSC subjects, or state a universal faculty rule for Life Orientation scoring.

The same live page gives the general Bachelor entry baseline: English Home Language or English First Additional Language at Level 4 or higher (50–59%); four subjects at Level 4 or higher; one subject at Level 2 or higher; Life Orientation at Level 4 or higher; and a general APS of 26 or higher, subject to higher programme-specific requirements.

The official **2027 Undergraduate Study Guide**, linked directly from the admissions page and hosted on the university domain, records programme titles, ITS codes, SAQA IDs, named subject thresholds, minimum achievement levels and programme APS floors. It confirms meaningful differences between mainstream and extended routes. Examples include BCom mainstream 28 / extended 27; BSc mainstream 28 / extended 27; and different subject baskets and totals for Law, Education and other programmes. The guide also describes merit selection and, for some routes, further assessment or faculty availability confirmation.

The 2027 guide lists Life Orientation at Level 4 in programme requirements. Its Faculty of Management and Commerce selection section explicitly says that, for all degrees in that faculty, LO is capped at Level 4 when calculating APS. This is verified for Management and Commerce only; it is not safe to apply the cap to other faculties without matching 2027 evidence. The live calculator includes LO as a separate field but does not define the cross-faculty treatment.

The **2026 General Prospectus** contains a historical University APS table with a separate 0–8 conversion and an LO cap of 4 across undergraduate programmes. That is a dated source, whereas the live 2027 calculator now explicitly says it uses the NSC seven-point scale. Bokamoso should not silently substitute the 2026 university-specific conversion for the 2027 calculator. Conversely, the 2027 guide only states the LO cap explicitly in the Management and Commerce selection section. Until UFH publishes a 2027 conversion table or confirms how the seven calculator fields and LO are handled across all faculties, the institution-wide method remains unconfigured.

**Programme data remains separate from calculator logic:** 41 source-linked 2027 programme entries are recorded in src/data/courses.ts across Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. They include mainstream and extended variants where the guide distinguishes them, preserving published programme floors and subject requirements. No campus is inferred where the guide does not map a programme to one. Speech Language Pathology retains the guide's instruction to contact the faculty about availability; it is not presented as an open intake. International applicants are not eligible for the listed extended programmes, as stated in the 2027 guide.

**Learner-facing implementation decision:** keep UFH's university-wide APS method as pending. All 41 records remain source-backed, unscored programme research leads marked **not assessed**. The calculator's seven-point description and field labels are now documented, but Bokamoso must not invent a best-seven selection rule or extend the Management and Commerce LO cap to other faculties. No learner APS, points deficit or qualify/close/miss decision is generated.

Sources (official UFH material rechecked 16 December 2026):
- Live 2027 admissions page and APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus, APS conversion and LO cap (historical reference only): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

### Sefako Makgatho Health Sciences University (SMU)
**Status: pending — current live school pages confirm several distinct scoring constructions, not one common 2027 institutional APS method. Rechecked 16 December 2026.**

The official Undergraduate Students page links a **2026/2027 Undergraduate Prospectus** and lists 2026 school calendars for Medicine, Dentistry, Pharmacy and Science and Technology; the linked Health Care Sciences calendar is 2025. The online application page says 2027 undergraduate applications opened 1 April 2026 and closed 31 July 2026. The school admission pages reviewed are live but do not consistently identify the intake year.

Current official pages show important scoring differences:
- **Medicine:** MBChB publishes an NSC 1–7 conversion (0–29%=1; 30–39%=2; 40–49%=3; 50–59%=4; 60–69%=5; 70–79%=6; 80–100%=7). Its Grade 11 pre-selection table gives APS 38: English, Mathematics, Physical Sciences and Life Sciences at 6 each, two additional subjects at 5 and 4, and LO at 5. The same table separately lists an SMU Admission Score of 29 for pre-selection (the four core subjects at 6 plus LO at 5); this is not the 38-point APS and must not be merged with it.
- **Dentistry:** BDS publishes the same 1–7 conversion but a different basket and APS 37: English 5, Mathematics 6, Physical Sciences 6, Life Sciences 6, additional subjects 5 and 4, and LO 5. Its separate pre-selection Admission Score is 23. Dental Therapy and Oral Hygiene use distinct routes; Oral Hygiene differentiates Mathematics and Mathematical Literacy.
- **Pharmacy:** the BPharm admissions page says code **BPRA01**, requires 32 points, and publishes a different 8-point conversion only for 50–100% (50–59%=4 through 90–100%=8). It says nothing about 0–49%. The programme list labels BPharm **BPHA01**. Do not fill the missing bands using the Medicine/Dentistry conversion.
- **Health Care Sciences:** the live page publishes programme-specific subject-point tables rather than a common percentage-to-point conversion. Examples include Dietetics 25 points, Nursing and Midwifery APS 25 or a combined first-four score of 16, Occupational Therapy 25, and Physiotherapy 28. Nursing's separate programme page describes a different 21-point route plus Computer Literacy at NQF Level 3.
- **Science and Technology:** the live page lists normal BSc APS 25 and BSc ECP APS 24, with different subject baskets. These programme minima do not establish one common scoring rule across SMU's other schools.

These are current official page findings, but the pages do not consistently state that each rule governs the 2027 intake. The school rules are also subject to amendment. A single calculator would incorrectly conflate the 1–7 Medicine/Dentistry conversion, Pharmacy's incomplete 8-point table, and Health Care Sciences' programme-specific point constructions. The separate Medicine and Dentistry pre-selection scores are selection-stage metrics, not substitute APS totals.

**Programme data remains separate from calculator logic:** 19 source-linked SMU programme leads are present across Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology. Where official codes conflict or are absent, the code remains blank; no campus or intake availability is inferred. The MBChB ECP does not receive an inferred NSC entry threshold.

**Learner-facing implementation decision:** keep SMU's university-wide APS method as `pending`. All 19 leads remain review / not assessed, with no APS total, points deficit or eligibility decision. Do not choose between BPRA01/BPHA01, fill Pharmacy's missing 0–49% bands, or resolve the Nursing mismatch by assumption. A future feature may need explicit school/programme-level score models rather than one SMU institution-wide score.

Sources (official SMU pages checked 16 December 2026; source year is stated where supplied):
- Undergraduate Students page, 2026/2027 prospectus link and school calendars: https://www.smu.ac.za/students/apply/undergraduate-students/
- 2027 online application cycle: https://www.smu.ac.za/students/apply/online-application/
- Medicine admission requirements (APS and separate pre-selection score): https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- Dentistry admission requirements (BDS APS and separate pre-selection score): https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
- Pharmacy admission requirements (BPRA01; incomplete 8-point conversion): https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Pharmacy programme list (BPHA01): https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
- Health Care Sciences admission requirements: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- Health Care Sciences programme list: https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/
- Science and Technology admission requirements: https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- Science and Technology programme list: https://www.smu.ac.za/schools/science-and-technology/school-of-science-and-technology-undergraduate-programmes/

### Sol Plaatje University (SPU)
**Status: pending — the latest official undergraduate prospectus located remains the 2026 edition; no complete 2027 scoring specification has been verified. Rechecked 16 December 2026.**

The official SPU application page states that applications for the **2027 academic year** were open until **31 October 2026**. That deadline has passed.

The official undergraduate prospectus index says to download the “latest” undergraduate prospectus, but exposes only a short-link. The redirect destination was not readable during this recheck. SPU's separate official admission-requirements page explicitly states that its minimum academic requirements are for **2026**. The latest directly verifiable prospectus hosted on SPU's own domain remains the **2026 Undergraduate Prospectus**.

A document titled **Sol Plaatje University Undergraduate Prospectus 2027** has surfaced on a third-party host:
https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf

Its cover identifies it as the 2027 edition, and its admission-requirements page reproduces the same points table as SPU's official 2026 prospectus and official calculator image. This is useful discovery evidence, but the third-party host does not establish the PDF's provenance or prove that it is the copy linked by SPU. The table is not enough to verify the full subject-slot selection or bonus aggregation rule. The 2027 copy therefore remains a research lead, not an authoritative source for enabling the calculator.

The 2026 prospectus does publish a weighted points table:
- NSC score: 90–100% = 8; 80–89% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1.
- The same table has a separate additional-points column headed **Mathematics and Language (HL)**: +2 for 60–100%, +1 for 40–59%, and 0 below 40%.
- Life Orientation has its own separate points column: 4 at 90–100%, 3 at 80–89%, 2 at 70–79%, 1 at 60–69%, and 0 below 60%.
- The prospectus states English Home Language at NSC Level 4 or English First Additional Language at Level 5 as the language minimum, and says the language bonus applies to any official Home Language.

This evidence is not enough to configure a reusable calculator for 2027. The official 2026 table is historical for the 2027 intake; the published table does not, by itself, fully define the number and selection of subjects to sum, the treatment/cap of the additional points, or all programme-specific exceptions. The PDF was checked for an explicit “six best” / “best six” rule and none was found in the prospectus text. Programme minima from the 2026 PDF (for example, BSc APS 30 and Higher Certificate in Court Interpreting APS 25) are not promoted as verified 2027 thresholds.

**Historical programme-reference tranche added to the catalogue (16 December 2026):** eight programme rows have been transcribed from the official 2026 Undergraduate Prospectus: BA (APS 30), BCom Accounting (30), BCom Economics (30), BEd Foundation Phase / EDU720 (30), BEd Intermediate Phase / EDU723 (30), BEd Intermediate Phase / EDU724 (30), Diploma in ICT: Applications Development (25) and Diploma in Agriculture (25). All eight are tagged with source year 2026, linked to the official prospectus PDF page, and display an explicit historical-only warning. The source-backed subject conditions are represented where they can be modelled without flattening alternatives; BCom Accounting's Mathematics 5 OR Mathematics 4 plus Accounting 3 remains in the route note. These eight rows increase the registry to **459 university programme records across 26 programme-bearing institutions**. They do not establish 2027 requirements, a live intake or campus availability. SPU remains pending, and every route is review / not assessed with no learner APS, maximum or points deficit.

The third-party-hosted 2027 prospectus copy is recorded above as a discovery lead. Its scoring table matches the official 2026 matrix, but the copy's provenance and its subject-slot/bonus aggregation rules are not confirmed through an SPU-controlled source. It is not used to activate the calculator.

**Implementation decision:** keep SPU pending, with maximum 0 and no calculated learner score. Do not copy the 2026 score table into a 2027 method or infer subject-selection and weighting rules from programme APS thresholds. Recheck when SPU publishes a verifiable 2027 prospectus or a complete official admissions calculator specification.

Sources (official SPU pages; reviewed 16 December 2026):
- 2027 application page and closing date: https://www.spu.ac.za/index.php/how-to-apply/
- Official prospectus index (latest undergraduate prospectus link): https://www.spu.ac.za/index.php/prospectus-2026/
- Official 2026 Undergraduate Prospectus, admission scoring table (PDF page 2): https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf
- Official SPU admission-requirements page (states its requirements are for 2026): https://www.spu.ac.za/index.php/admission-requirements-2/
- Official SPU APS scoring-table image: https://www.spu.ac.za/wp-content/uploads/2018/11/SPU-Admission-calculator-295x300.png
- Third-party 2027 prospectus copy (discovery lead only; not used as a primary source): https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf

### University of Zululand (UNIZULU)
**Status: pending — four different 2026 faculty frameworks and inconsistent Computer Science pages prevent one safe 2027 calculator. Rechecked 16 December 2026.**

The current official source set still does not establish one common university-wide NSC score method. The 2026 documents are useful evidence for faculty-specific research, but are not a substitute for an official 2027-wide specification.

**Faculty evidence (all documents explicitly identify themselves as 2026):**

- **Education:** the 2026 Undergraduate Handbook describes six relevant NSC subjects (four prescribed/designated plus two recognised), excludes Life Orientation, and publishes an 8-point conversion. It also states language-level requirements. This method cannot be generalised to other faculties without a matching university-wide rule.
- **Commerce, Administration and Law (FCAL):** the 2026 Handbook is unusually explicit: for Grade 12 learners since 2008, APS uses six relevant NSC subjects, comprising four prescribed/designated and two other NSC subjects; Life Orientation is excluded. Its table is 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 0–29%=1. The handbook says programme minimums do not guarantee admission and strict quotas/additional selection may apply.
- **Science, Agriculture and Engineering (FSAE):** the 2026 Undergraduate Prospectus describes the six best NSC subjects, excluding Life Orientation, and a different 1–7 scale: above 80%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and below 30%=1. It separately says more than seven subjects means only the best six are considered. The faculty has programme-specific thresholds; for example, BSc routes commonly publish 28 points with Mathematics 60%, English 50% and Physical Sciences 50%, while Engineering routes publish 30 points, Mathematics 65%, English 50% and Physical Sciences 60%. A Life Orientation mark can still be a subject prerequisite in some Consumer Sciences routes even though LO is excluded from the score; those are separate checks.
- **Humanities and Social Sciences (FHSS):** its 2026 Handbook states that the faculty's rules supersede departmental rules. For bachelor/professional-degree entry it requires Level 4 or better in five selected 20-credit subjects from a named designated list, plus English Level 4, and a minimum of 26 points. Diploma entry has a different four-subject rule, English condition and 24-point floor. This is not the same six-subject construction as other faculties.
- **General 2026 undergraduate brochure:** the overview table lists an NSC top band of 80–100%=7, while its worked example assigns 8 points to a 90% additional-language row and 0 points to 68% Life Orientation. The example's category handling is not explained sufficiently to be used as a universal bonus formula. This further reinforces the need to use faculty-specific rules rather than infer a single score from the brochure.

**Additional current Computer Science page conflict (checked 16 December 2026):**

- The departmental **Apply Now** page says mainstream Computer Science requires at least 30 NSC points, Mathematics 50%, English 50%, and Information Technology or Physical Sciences 50%.
- The departmental **Undergrad Programmes** page says at least 28 NSC points, Mathematics 60%, English 50%, and Physical Sciences 50%.
- Individual programme pages for Computer Science and Mathematics (SBSC21), Computer Science and Physics (SBSC22), and Computer Science and Statistics (SBSC23) each state 30 NSC points and Mathematics 60%. The 2026 FSAE Prospectus gives 28 points and Mathematics 60% for several Computer Science BSc combinations. These pages do not agree on the minimum total or all subject alternatives. They are not presented as a confirmed 2027 rule.

**Implementation decision:** retain `UNIZULU.method = 'pending'`, its maximum at zero, and no computed APS/eligibility result. No programme records have been added from the 2026 tables because they are not confirmed as 2027 routes. Keep programme prerequisites, endorsement, faculty quotas and selection criteria conceptually separate from the score formula. Do not copy the FCAL 8-point method across FSAE/FHSS or choose the lowest/most recent Computer Science threshold by assumption.

Sources (official UNIZULU pages and publications; source year stated above):
- 2026 Faculty of Education Undergraduate Handbook: https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf
- 2026 Faculty of Commerce, Administration and Law Handbook, APS method and table: https://www.fcal.unizulu.ac.za/wp-content/uploads/2026/01/FCAL-Handbook-2026.pdf
- 2026 Faculty of Science, Agriculture and Engineering Undergraduate Prospectus: https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FSAE-Undergraduate-Handbook-2026.cleaned.pdf
- 2026 Faculty of Humanities and Social Sciences Undergraduate Handbook: https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FHSS-Undergrad-Handbook-2026.pdf
- 2026 General Undergraduate Programmes brochure: https://www.unizulu.ac.za/wp-content/uploads/2025/02/2026-Brochure-for-undergraduate.pdf
- Current Computer Science Apply Now page: https://www.science.unizulu.ac.za/cs/apply-now/
- Current Computer Science Undergrad Programmes page: https://www.science.unizulu.ac.za/cs/undergrad-programmes/
- Current Computer Science and Mathematics (SBSC21) page: https://www.science.unizulu.ac.za/cs/computer-science-and-mathematics-sbsc21/
- Current Computer Science and Physics (SBSC22) page: https://www.science.unizulu.ac.za/cs/computer-science-and-physics-sbsc22/
- Current Computer Science and Statistics (SBSC23) page: https://www.science.unizulu.ac.za/cs/computer-science-and-statistics-sbsc23/

### Vaal University of Technology (VUT)
**Status: pending — 46 official 2027 programme research leads transcribed; the general APS calculator remains disabled. Rechecked 17 December 2026.**

The original **2027 Undergraduate Minimum Admission Requirements** PDF publishes programme-specific totals and a partial conversion key from 40–49% = 3 through 90–99% = 8. On 17 December, a source refresh located two official 17th-edition 2027 faculty prospectuses that resolve part of the earlier uncertainty:

- **Management Sciences:** the 2027 faculty prospectus (17th edition, Senate-approved 6 November 2026) gives the full NSC table: 0–29% = 1, 30–39% = 2, 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7 and 90–100% = 8. LO is excluded from all points and bonuses. The generic NSC examination list names six academic examination components (two language components, one mathematics option and three other subjects) plus LO, but does not explicitly state whether that statutory examination list is the APS subject set or how additional academic subjects should be treated. The table has Maths/Language/Other bonus columns; programme-specific pages name additional bonus subjects, but the prospectus does not give a complete universal stacking/aggregation order. Its N3/N4/N5/N6 path is separate and expressly uses seven best subjects for the stated FET certificate combinations, with a separate scoring table.
- **Applied & Computer Sciences:** the 17th-edition 2027 prospectus explicitly limits the maximum-six-subject calculation excluding LO to Diploma IT and Extended IT. Other routes publish their own totals: NDT 19 excluding LO (no matching six-subject cap stated in its section); Biotechnology 23 excluding LO with the instruction to count any subjects except LO and route-specific Mathematics/Physical Sciences bonus notes; Medical Laboratory Science 27 excluding LO. The MLS table separately shows LO as “Max 3”, but does not include it in the stated 27-point total; Bokamoso preserves this as an unresolved separate condition rather than adding it to the APS.

The new source evidence does **not** establish one university-wide method. The link between FMS's statutory NSC exam list and the APS subject set, and its full bonus aggregation, remain unresolved; the IT-only FACS subject cap cannot be generalised to NDT, Biotechnology or MLS. The Engineering & Technology and Human Sciences routes still need reconciliation against current 2027 faculty-level specifications.

**Implementation decision:** retain VUT as `pending`. All 46 routes remain source-linked review-only leads; the matching engine does not compute a VUT APS, deficit or eligibility outcome. Eight Applied & Computer Sciences course records now link to the 2027 FACS prospectus and eight Management Sciences records now link to the Senate-approved 2027 FMS prospectus; the other 30 records retain the source document currently supporting their programme requirements. TVET N4 / NC(V) alternative routes are not mapped to NSC school subjects. No qualification codes, SAQA IDs or campus locations are invented.

**Programme coverage (46 routes):**
- **Applied and Computer Sciences (8):** Analytical Chemistry; Biotechnology; Agricultural Management; Environmental Science; mainstream and extended Information Technology; Non-Destructive Testing; and Medical Laboratory Science.
- **Management Sciences (9):** Financial Information Systems; Cost and Management Accounting; Internal Auditing; Human Resource Management; Logistics and Supply Chain Management; Marketing; Retail Business Management; Sport Management; and Operations Management.
- **Human Sciences (11):** Fashion / Photography / Graphic Design / Fine Art (the combined admissions row); Food Service Management; Tourism Management; Public Relations Management; Ecotourism Management; Legal Assistance; Labour Law; Safety Management; Policing; BEd Senior Phase and FET; and Bachelor of Communication Studies.
- **Engineering and Technology (18):** nine mainstream three-year diploma streams plus nine separate four-year extended streams.

Selected examples: Mechanical Engineering has a published minimum of 24 with English, Mathematics and Physical Sciences at Level 4; the separate extended route has a minimum of 22 and Level 3 requirements. Information Technology publishes 26 for the Mathematics / Technical Mathematics route and 28 for Mathematical Literacy; the explicit six-subject and LO exclusion rule applies to those IT rows. Medical Laboratory Science is 27, with Life Sciences at Level 5. The institution notes that meeting subject minimums does not guarantee acceptance.

The live VUT how-to-apply page currently states that **2027 online applications are closed**. These source-year 2027 programme details must not be presented as proof that a current intake is open, nor should any closing date be inferred from an older PDF.

**Application-date reconciliation (16 December 2026):** the 2027 requirements PDF cover lists 30 September for academic applications, while VUT's live How to apply page gives 30 October 2026 for national first-year applicants, 30 September 2026 for international applicants and 31 July 2026 early closures for named programmes. The live page labels 2027 online applications 'Now Closed'. Do not assign the PDF's single cover date to every programme; preserve this source conflict and verify any reopening through VUT's live portal.

Sources (official VUT material, rechecked 17 December 2026):
- 2027 Undergraduate Minimum Admission Requirements: https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf
- 2027 Faculty of Management Sciences Prospectus, 17th edition (Senate-approved 6 November 2026): https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf
- 2027 Faculty of Applied & Computer Sciences Prospectus, 17th edition: https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf
- Current Management Sciences programme listing: https://vut.ac.za/management-sciences-programmes-vaal-university-of-technology/
- Current Applied & Computer Sciences programme listing: https://vut.ac.za/applied-and-computer-sciences-programme/
- Current how-to-apply / intake status: https://vut.ac.za/how-to-apply/

## Decision rule

An institution remains `pending` until the current official source establishes all elements needed by the calculator: score bands, number and type of counted subjects, exclusions, compulsory subjects, programme-specific substitutions, and any faculty-specific variation. A programme minimum alone is not enough. Where the official source is incomplete or internally inconsistent, show a confirmation warning rather than silently filling the gap.

This audit is a research register, not a claim that the seven remaining methods have been fully verified. No score has been fabricated for them.

### TUT 2027 programme catalogue — implementation record

Forty-seven programme routes are now transcribed from the official 2027 First Year Course Information prospectus into `src/data/courses.ts`. The catalogue is still partial and is not a complete transcription of TUT's more than 300 programme options.

The 47 records are grouped as follows:

- **Arts and Design (13):** Commercial Photography; Fashion Design and Technology; Fine and Applied Arts; Integrated Communication Design; Interior Design; Jewellery Design and Manufacture; Motion Picture Production; Performing Arts (Dance, Jazz Music, Opera, Technical Theatre and Design, and Theatre Arts and Performance); and HCert Music.
- **Economics and Finance (7):** Accounting; Economics; Financial Management; Financial Planning; Internal Auditing; Public Finance; and HCert Accounting.
- **Engineering and the Built Environment (21):** BArch/Bachelor of Architecture; the separate five-year BArch Extended route; BGeomatics; BEngTech Chemical, Civil, Electrical, Industrial, Mechanical, Mechatronics and Metallurgical Engineering; BEng Materials Engineering (Polymer Technology); Diplomas in Building Science, Civil Engineering, Electrical Engineering, Geomatics and Industrial Design; and Higher Certificates in Construction Engineering (Material Test and Water and Waste), Electrical Engineering, Industrial Engineering and Mechanical Engineering.
- **Science (6):** BSc Industrial Chemistry; Diploma in Analytical Chemistry; BNursing; BEnvironmental Health; BPharm; and HCert Forestry Management.

Each route records the 2027 source year, APS minimum, compulsory subject thresholds and the campus stated by the faculty heading; additional campuses are included only where the prospectus lists them. The 13 Arts and Design routes use Arts Campus; the Economics and Finance routes use Ga-Rankuwa with Mbombela and Polokwane added only for the rows that list them; the new Engineering and Built Environment routes use Pretoria. The general TUT requirement of at least six NSC subjects, including English, is checked separately from APS completion. Diploma routes also apply the prospectus's general four-subject Level 3 NSC endorsement rule; bachelor routes apply the four-subject Level 4 rule. Higher Certificate routes are not assigned a bachelor or diploma endorsement.

Conditional APS floors are kept distinct from subject minima: Forestry Management uses 18 with Mathematics/Technical Mathematics and 21 with Mathematical Literacy; Accounting, Financial Management, Financial Planning and Internal Auditing use 22 with Accounting/Mathematics/Technical Mathematics and 24 with Mathematical Literacy; Economics uses 22 with Mathematics/Technical Mathematics and 24 with Mathematical Literacy; Public Finance uses 22 with Mathematics/Technical Mathematics, 23 with Accounting and 24 with Mathematical Literacy; HCert Accounting uses 22 with Mathematics/Technical Mathematics and 23 with Mathematical Literacy. These routes select the lowest published APS floor only when the learner's entered subject meets that route's own minimum.

Recommended subjects are not treated as compulsory: for example, Interior Design's named design/technology subjects remain recommendations. The 2027 First Year Course Information tables used for these records do not publish qualification codes or SAQA IDs, so those fields remain unset rather than guessed. Programme closing dates, live capacity and current intake availability are deliberately not modelled.

Source: https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf (2027 First Year Course Information; Arts and Design, Economics and Finance, and Engineering and the Built Environment programme tables, pages 3–6).

## Outstanding source review: University of Fort Hare (UFH) — 2027

**Status: 41 official programme leads present; institution-wide APS remains unscored. Rechecked 16 December 2026.**

The current official 2027 admissions page publishes seven calculator fields: Home Language, First Additional Language, Mathematics, Life Orientation and Subject 5–7. It describes the calculation as using the NSC seven-point scale. The 2027 Study Guide publishes programme-specific APS thresholds and subject baskets. It explicitly caps LO at Level 4 for Management and Commerce degrees, but does not confirm a single LO rule across all faculties or how extra subjects beyond the seven displayed fields are treated.

The official 2026 General Prospectus (section 3.5.3, pages 22–23) provides the detailed prior-year University APS method: points are assigned to seven NSC subjects and added. Its University APS conversion is 0 for 0–29%, 2 for 30–39%, 3 for 40–49%, 4 for 50–59%, 5 for 60–69%, 6 for 70–79%, 7 for 80–89% and 8 for 90–100%. It also states that LO is capped at 4 points across undergraduate programmes. This is strong historical evidence, but the 2027 live page does not explicitly confirm that this prior-year University APS conversion remains in force. The 2026 formula is therefore **not** silently carried forward.

Bokamoso keeps `UFH.method` as `pending`, with a zero score maximum and no counted subjects, deficits or qualify/miss outcome. The 41 2027 programme records remain official-source-linked research leads with qualification codes, SAQA IDs and review warnings.

Audit: `docs/admissions/2027-ufh-aps-audit.md`

Official sources:
- 2027 admission page and live calculator: https://dev.ufh.ac.za/admission/
- 2027 Study Guide: https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- 2026 General Prospectus, section 3.5.3–3.5.5: https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

