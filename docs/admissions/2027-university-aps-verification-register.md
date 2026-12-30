# 2027 university APS verification register — 2027 intake

Checked: 26 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

> **Current-state correction (29 December 2026):** This is a time-ordered research register and deliberately preserves earlier snapshots. Any later paragraph below that describes a university as `pending` records the status at the date of that audit; it is not the current runtime status. As of the 28 December verification pass, all 26 university directory entries have configured, non-pending calculation methods. Use [the current APS method overview](../APS_METHODS_OVERVIEW.md) and [the 2027 method release audit](2027-university-aps-method-release-audit.md) for the current 26/26 state. Programme-level review flags and the outstanding source questions remain active; this correction does not certify every programme as admission-verified.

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

Current development-branch snapshot (27 December 2026): the university catalogue contains **519 programme records across all 26 public universities**. **19 institutional APS/AP/AS methods are configured and seven remain pending:** MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT. The seven pending institutions have **180 programme research leads** retained as source-backed references only; none produces an APS or eligibility outcome. UMP was moved back to pending after the audit found that its half-Life-Orientation rule is published on the Foundation Phase BEd page only and cannot be generalised to every programme or assumed to be the 2027 method. See [the UMP audit](2026-ump-audit.md). DUT's general 2027 NSC method was resolved by the official 2027 Study Opportunities guide.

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

## Historical second-pass evidence review — six institutions pending as at 17 December 2026

The earlier second-pass snapshot below is retained as a dated research record; DUT has since been resolved by the official 2027 Study Opportunities guide and is no longer a pending method.

### Second-pass APS verification snapshot — 16 December 2026

| Institution | What the current official evidence establishes | Why the universal calculator remains disabled |
|---|---|---|
| MUT | The live official Admissions Requirements page says best five and publishes an NSC conversion from 40–100% only. The live ICT department page gives programme-specific baskets: mainstream Diploma IT 24 points and ICT ECP 23, both best six excluding LO and including English plus Mathematics/Mathematical Literacy. | The general page has no 0–39% points or university-wide LO rule and no intake year. The current ICT page is also undated and differs from the official 2026 prospectus's mainstream IT 25-point figure (ECP remains 23). The 2026 general handbook's six-subject/LO-excluded entry rule is historical, not a verified 2027 APS method. |
| UFH | The production 2027 calculator shows First Language 1, Second Language 1, Mathematics 1, LO and three Select 1 fields but does not publish its conversion scale; the official development-site calculator uses Home Language, First Additional Language and Subject 5–7 labels and explicitly describes the NSC seven-point scale. The 2027 guide explicitly caps LO at Level 4 for Management and Commerce degrees. | The 2027 material does not define selection of the final three fields for learners with more than seven subjects or a common LO rule across faculties. The historical 2026 0–8 table is not substituted for 2027. |
| SMU | Medicine and Dentistry publish 1–7 NSC conversions; Pharmacy publishes a different 8-point table only from 50%. Health Care Sciences and Science/Technology publish NSC subject points without a percentage conversion. Nursing has two unreconciled NSC descriptions (APS 25 / first-four combined 16 versus 21 points plus Computer Literacy NQF 3). All live school pages remain undated. | Scoring is school/programme-specific; Pharmacy bands below 50%, the Nursing route conflict and the current intake year remain unresolved. No one university-wide conversion can be safely applied. |
| SPU | The official all-faculty index explicitly lists a “2027 Prospectus” menu item and the official university LinkedIn post advertises the same prospectus short URL, but the link target remains unreadable in this check. The official 2026 prospectus and calculator image publish base NSC bands, one combined Mathematics/Language (HL) bonus column and separate LO points. The current faculty page also lists a three-year Diploma in Retail Business Management at APS 25, but does not state its intake year. | The 2027 short-link's content remains unverified; the 2026 table does not settle subject-slot selection, whether bonus points are per-subject or cumulative, or how LO enters the total. The published 2027 application close of 31 October 2026 has passed; later reopening is not assumed. |
| UNIZULU | 2026 faculty handbooks describe different systems. The current official FSAE Undergraduate Studies page (edition/intake year not stated) explicitly says post-2008 NSC scoring uses six best subjects excluding LO on a 1–7 scale; its Level 7 band is written as >80%, with exactly 80% not explicitly assigned. The two current parent CS pages both say 30 points/Maths 50%, while the individually coded SBSC21/22/23 pages have 14 May 2019 / 9 May 2020 metadata and say 30 points/Maths 60%; the 2026 FSAE Handbook gives 28/60 for several combinations. | The faculty page is FSAE-only and does not establish a university-wide 2027 rule. The 2019/2020 CS pages are not 2027 sources; the 2026 handbook is historical. Obtain current 2027 cross-faculty scoring rules and authoritative CS route thresholds before enabling any calculator. |
| VUT | The 17th-edition 2027 Management Sciences prospectus defines the full NSC 0–29% to 90–100% score bands, bonus categories and LO exclusion. The 2027 Applied & Computer Sciences prospectus confirms a six-subject/LO-excluded cap for IT and Extended IT only. A separate official 16th-edition 2026 Human Sciences PDF gives historical NSC bands, LO exclusion and a BEd six-prescribed-subject rule, but is not linked from the current index and contains a 23/26 versus 22/24 BEd threshold conflict; the index still links the 15th-edition 2025 PDF. | The FMS APS subject set/aggregation and bonus addition order remain unclear; FACS rules cannot be generalised; and no current 2027 Human Sciences or Engineering & Technology faculty method has been verified. Keep historical 2026 Human Sciences rules separate from 2027 routes. |

**Audit outcome:** this second pass confirms the six remaining pending statuses rather than weakening the safeguards. No university is promoted to a configured APS method on the basis of a programme minimum, a partial points table or a rule confined to one faculty. Each remains pending until the current official source defines the conversion, counted subjects, exclusions and faculty scope needed by the calculator.

### Durban University of Technology (DUT) — completed verification, 17 December 2026

**Status: configured — general 2027 NSC APS uses the top six subjects excluding Life Orientation, on the 1–7 scale (maximum 42).**

The official [DUT Study Opportunities 2027 guide](https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf) gives the rating-code conversion: 0–29%=1; 30–39%=2; 40–49%=3; 50–59%=4; 60–69%=5; 70–79%=6; and 80–100%=7. It explicitly instructs NSC applicants to use the top six subjects and exclude Life Orientation because it is not a 20-credit subject. Bokamoso now configures `DUT.method = 'standard7'` with a maximum of 42.

Programme rules remain separate from this general score:
- **Screen Arts and Technology** has a distinct weighted 36-point score, subject multipliers and interview; Bokamoso does not calculate that weighted score.
- **Internal Auditing and Taxation** use English plus the next five best results for ranking. The mainstream and ECP routes are distinct records with English reserved in their six-subject score basket. Alternative subject combinations, the one-language restriction and interview caution remain programme-level conditions.
- **Surveying, Financial Information Systems and Information Technology** have undated current departmental pages. Their partial/weighted scoring details are not assumed to define the 2027 general method; the three entries remain review-only and unscored.

The DUT catalogue contains 35 records: 32 dated 2027 programme routes and three undated current-page references. This verification enables the general institutional NSC calculation, not every route-specific selection score or live availability decision.

### Mangosuthu University of Technology (MUT)
**Status: pending — rechecked against the current official admissions, application, ICT and Management Sciences department pages on 21 December 2026; the general conversion and counted-subject rules remain incomplete.**

The current official [general admissions page](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/) says that faculty aggregates use the best five subjects. Its NSC matrix publishes 40–49%=3 through 90–100%=8, but no 0–39% value, and it does not define university-wide Life Orientation handling. The live page does not identify an intake year; its copyright footer is not a source-year label.

The current official [Apply page](https://www.mut.ac.za/prospective-students/apply/) adds faculty requirements without supplying a complete common scoring specification:
- **Management Sciences:** 25-point minimum stated for all programmes; English, Mathematics and Accounting at 50% or above; further departmental screening.
- **Engineering:** English, Mathematics and Physics at 50% or above; further screening; no complete faculty points formula on the page.
- **Applied and Health Sciences:** English, Mathematics, Physical Science, Agricultural Science and Life Sciences at 50% or above; further screening; no complete faculty points formula on the page.

The current official [ICT department page](https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/) is route-specific and more explicit:
- Mainstream Diploma in Information Technology: **24 points from the best six**, excluding LO and including English plus Mathematics or Mathematical Literacy; English HL/FAL Level 3; Mathematics Level 3 or Mathematical Literacy Level 5.
- Four-year IT ECP: **23 points from the best six**, also excluding LO and including English plus Mathematics or Mathematical Literacy; English HL/FAL Level 3; Mathematics Level 2 or Mathematical Literacy Level 3.
- The department reserves selection through ranking and/or entrance testing; minimums do not guarantee a place. The page does not identify an intake year.

The current official site navigation was also followed through on 20 December 2026. Its “University Calendar 2027” target is an institutional calendar, while “Information, Regulations and University Calendar” resolves to the **2026 General Rules and Regulations Handbook** dated 14 January 2026. The canonical “MUT First Year Prospectus” link still resolves to the 2026 prospectus. These 2027 calendar and 2026 policy documents are not interchangeable: no official 2027 general admissions/rules edition was verified in this check. The 2026 prospectus page 7 repeats the 90–100%=8 through 40–49%=3 table but has no published row below 40%, and it does not define a general LO or counted-subject rule. The 2027 calendar is not used as admissions evidence.

The currently linked official [2026 First-Year Prospectus](https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf) gives 25 points for mainstream IT and 23 for ECP, so the live department's mainstream 24-point threshold conflicts with the prospectus's 25-point figure. The 2026 prospectus is not a confirmed 2027 replacement policy.

Other live department pages reinforce the route differences: Marketing has its own subject combination and excludes LO and achievement levels 1–2; Public Management explicitly describes 25 points excluding LO; Accounting and Law has its own subject and three-additional-subject requirements. The 2026 prospectus also prints different programme-specific subject baskets for Marketing, Office Management & Technology and Public Management. These conditions must not be collapsed into the general best-five method or used to infer a universal subject count.

A 21 December review of the official [Human Resource Management page](https://www.mut.ac.za/faculty-of-management-sciences/department-of-human-resource-management/) confirms English HL Level 3/FAL Level 4; Mathematics, Mathematical Literacy or Accounting Level 3; any other four subjects at Level 3 or higher; and 25 points for selection. It does not say whether LO forms part of the four other subjects or the 25-point total. The current [Marketing page](https://www.mut.ac.za/faculty-of-management-sciences/department-of-marketing/) confirms English HL Level 4/FAL Level 5; Mathematics Level 4, Mathematical Literacy Level 5 or Accounting Level 4; any other four subjects at Level 3 or higher; and 25 points. It explicitly excludes LO and Levels 1–2 from selection. The current [Public Administration and Economics page](https://www.mut.ac.za/faculty-of-management-sciences/department-of-public-administration-and-economics/) states English HL Level 3/FAL Level 4 and a 25-point minimum excluding LO, and also names a separate N6 Public Administration/Public Management route with a 60% average for consideration. The current Management Sciences index uses the title Public Administration and code MN-M-PA3, while the department page calls the route Diploma in Public Management; Bokamoso leaves the code unset pending confirmation. All three current department pages leave the intake year unstated and describe admission as selection-based. The routes remain undated review leads, not confirmed 2027 requirements. Their route-specific statements are not combined with the general best-five claim or generalized to other faculties.

**Implementation decision:** retain `pending`. No generic MUT calculator can safely handle the missing 0–39% bands and unstated general LO treatment, while the best-five general statement conflicts with route-specific best-six and other programme-specific requirements. The live ICT method may be a candidate for a future separately scoped route calculation, but its intake year and the mainstream 24-versus-25 threshold conflict must first be resolved; no route-scoped APS is enabled now.

Sources (all accessed/rechecked 20 December 2026; source year explicitly stated where known):
- General admissions requirements and points matrix (current; intake year not stated): https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- Apply page and faculty subject requirements (current; intake year not stated): https://www.mut.ac.za/prospective-students/apply/
- ICT department admission rules (current; intake year not stated): https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/
- First-Year Prospectus 2026 (2026): https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf
- 2026 General Rules and Regulations Handbook (dated 14 January 2026; not a 2027 rules edition): https://www.mut.ac.za/wp-content/uploads/2026/01/2026-General-Rules-and-Regulation-Handbook-14-Jan-2026.pdf
- University Calendar 2027 (institutional calendar, not APS policy): https://www.mut.ac.za/wp-content/uploads/2026/12/Institutional-Calendar-2027.pdf
- Marketing department requirements (current; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-marketing/
- Public Administration and Economics department requirements (current; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-public-administration-and-economics/
- Accounting and Law department requirements (current; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-accounting-and-law/

**New programme coverage from the official CAO Handbook Entry 2027:** 19 MUT NSC-facing route records are included in the programme registry. Eleven routes have explicit CAO points minima (22–34); eight engineering routes publish subject-level entry requirements without a numeric point total. The source includes the programme-specific Office Management & Technology note excluding LO and achievement levels 1 and 2 from selection, but that note is not a general MUT scoring rule. Three additional current MUT departmental webpage leads are also in the registry (Diploma in Human Resource Management, Diploma in Marketing and Diploma in Public Management); none of the pages identifies an intake year, so these are stored without a 2027 source-year tag and remain separate from the dated CAO tranche. The Public Management record omits the programme code because the department page title and the separate faculty index's Public Administration code are not reconciled. The Office Management & Technology CAO route now includes the current departmental page as a supplementary source. All 22 records remain review-only because the general points conversion is still incomplete and faculty-specific subject baskets are not interchangeable.

Official 2027 programme source: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf

**New 2027 programme evidence from the official CAO Handbook:** nine UNIZULU NSC-facing route records have been added, covering BCom, augmented BCom, BSc Human Movement Science, BSc Hydrology and Higher Certificate Accountancy routes. Their published CAO programme minima range from 22 to 28 points. These records do not supply a general UNIZULU APS calculation and remain review-only.

Official 2027 source: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf

**Additional CAO 2027 Education catalogue notice:** the CAO “New Programmes Not Listed in the Handbook” page lists ten four-year UNIZULU BEd Senior/FET subject-specialisation routes (codes ZU-M-IEO, IEP, IEQ, ILK, ILV, ILX, ILQ, ILF, ILI and ILZ) with a 30 November 2026 closing date. The index does not show their detailed minimum entry requirements, so these remain catalogue-only leads: no numeric points minimum, NSC endorsement or subject thresholds are inferred. Source: https://www.cao.ac.za/download/New_Programmes.html

**New undated current Computer Science programme leads — 18 December 2026:** three currently published UNIZULU department pages identify BSc Computer Science with Mathematics (SBSC21), BSc Computer Science with Physics (SBSC22), and BSc Computer Science with Statistics (SBSC23). The named pages publish 30 points and Mathematics 60%, but parent departmental pages disagree: Apply Now says 30 points and Mathematics 50%, while Undergrad Programmes says 28 points and Mathematics 60%. The 2026 FSAE Handbook also lists 28 points and Mathematics 60% for several Computer Science combinations. Because none of these current pages identifies an intake year and their thresholds conflict, the three leads are stored without source year, numeric APS floor or subject thresholds; they remain review-only. UNIZULU now has **22 references** (nine detailed 2027 CAO Handbook routes, ten index-only 2027 Education listings and three undated Computer Science leads), bringing the working university registry to **510 records**. The shared pending-method test ensures that even very high learner marks cannot generate an APS or eligibility outcome for these records.

### University of Fort Hare (UFH)
**Status: pending — the live 2027 calculator confirms the NSC seven-point scale and seven input slots, but production and development-site versions use different field labels; selection of the three variable subjects and cross-faculty LO score treatment remain unresolved. Rechecked 21 December 2026.**

The official production admissions page at `www.ufh.ac.za/admission` is labelled **2027 Applications** and says its APS calculator uses the NSC seven-point scale. The production calculator exposes seven input pairs: First Language 1, Second Language 1, Mathematics 1, LO and three further subject dropdowns labelled “Select 1”. The official development-site copy labels seven fields Home Language, First Additional Language, Mathematics, LO and Subject 5–7. Both versions show seven fields, but the labels are not identical; Bokamoso records this discrepancy rather than inferring a one-to-one mapping. The pages call the result an estimate and say final admission depends on programme requirements. They do not define how the final three subject slots are selected when a learner has more available subjects.

The same live page gives the general Bachelor entry baseline: English Home Language or English First Additional Language at Level 4 or higher (50–59%); four subjects at Level 4 or higher; one subject at Level 2 or higher; Life Orientation at Level 4 or higher; and a general APS of 26 or higher, subject to higher programme-specific requirements.

The official **2027 Undergraduate Study Guide**, linked directly from the admissions page and hosted on the university domain, records programme titles, ITS codes, SAQA IDs, named subject thresholds, minimum achievement levels and programme APS floors. It confirms meaningful differences between mainstream and extended routes. Examples include BCom mainstream 28 / extended 27; BSc mainstream 28 / extended 27; and different subject baskets and totals for Law, Education and other programmes. The guide also describes merit selection and, for some routes, further assessment or faculty availability confirmation.

The live 2027 admissions landing page includes Life Orientation at Level 4 or higher in the general Bachelor-entry baseline, and the 2027 guide also lists LO Level 4 in multiple faculty programme requirements. These are entry thresholds, not proof that LO contributes points to the APS. The Faculty of Management and Commerce selection section separately and explicitly says that, for all degrees in that faculty, LO is capped at Level 4 when calculating APS. This cap is verified for Management and Commerce only; the production calculator's dedicated LO field has no published cross-faculty weighting instruction. Do not turn the general LO entry minimum into score points or generalise the M&C cap to other faculties.

The **2026 General Prospectus** contains a historical University APS table with a separate 0–8 conversion and an LO cap of 4 across undergraduate programmes. That is a dated source, whereas the official development-site calculator explicitly describes the NSC seven-point scale, while the production 2027 page does not publish its conversion scale. Bokamoso should not silently substitute the 2026 university-specific conversion for the 2027 calculator. Conversely, the 2027 guide only states the LO cap explicitly in the Management and Commerce selection section. Until UFH publishes a 2027 conversion table or confirms how the seven calculator fields and LO are handled across all faculties, the institution-wide method remains unconfigured.

**Programme data remains separate from calculator logic:** 43 source-linked 2027 programme entries are recorded in src/data/courses.ts across Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. They include mainstream and extended variants where the guide distinguishes them, preserving published programme floors and subject requirements. No campus is inferred where the guide does not map a programme to one. Speech Language Pathology retains the guide's instruction to contact the faculty about availability; it is not presented as an open intake. International applicants are not eligible for the listed extended programmes, as stated in the 2027 guide.

**Learner-facing implementation decision:** keep UFH's university-wide APS method as pending. All 43 records remain source-backed, unscored programme research leads marked **not assessed**. The development-site calculator's seven-point description and the production/development field-label differences are now documented, but Bokamoso must not invent a best-seven selection rule or extend the Management and Commerce LO cap to other faculties. No learner APS, points deficit or qualify/close/miss decision is generated.

Sources (official UFH material rechecked 19 December 2026):
- Live 2027 production admissions page and APS calculator: https://www.ufh.ac.za/admission
- Official development-site copy of the admissions page and seven-field APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus, APS conversion and LO cap (historical reference only): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

#### Alternative access-route evidence — 25 December 2026

The CAO Handbook Entry 2027 (section 4.4, printed pages 204–206) lists seven MUT access courses, codes MN-M-ANA, MN-M-BUB, MN-M-CEB, MN-M-CVB, MN-M-EEB, MN-M-MEB and MN-M-SVB. These are now separate source-year 2027 programme records, bringing MUT to 26 dated CAO routes plus three undated current-page leads (29 total). The access-course records have no numeric points total and are explicitly not calculated; the NSC subject thresholds are shown separately from Senior Certificate, N3/N4, NC(V) and international school-certificate alternatives. The CAO table's 31 May 2026 second-term dates are not stored as 2027 deadlines. The current MUT Access Programmes page provides no course-level list or current intake confirmation. The institution-wide APS method remains pending.

Official sources: https://www.cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf (CAO Handbook Entry 2027, sections 1.1 and 4.4); https://www.mut.ac.za/access-programmes/ (current MUT page, checked 25 December 2026).

### Sefako Makgatho Health Sciences University (SMU)
**Status: pending — current live school pages confirm several distinct scoring constructions, not one common 2027 institutional APS method. Pharmacy's current 8-point partial table conflicts with the historical 2025/2026 1–7 table; its qualification code also conflicts. Rechecked 20 December 2026.**

The official Undergraduate Students page links a **2026/2027 Undergraduate Prospectus** and lists 2026 school calendars for Medicine, Dentistry, Pharmacy and Science and Technology; the linked Health Care Sciences calendar is 2025. The online application page says 2027 undergraduate applications opened 1 April 2026 and closed 31 July 2026. The school admission pages reviewed are live but do not consistently identify the intake year.

Current official pages show important scoring differences:
- **Medicine:** MBChB publishes an NSC 1–7 conversion (0–29%=1; 30–39%=2; 40–49%=3; 50–59%=4; 60–69%=5; 70–79%=6; 80–100%=7). Its Grade 11 pre-selection table gives APS 38: English, Mathematics, Physical Sciences and Life Sciences at 6 each, two additional subjects at 5 and 4, and LO at 5. The same table separately lists an SMU Admission Score of 29 for pre-selection (the four core subjects at 6 plus LO at 5); this is not the 38-point APS and must not be merged with it. The same live page now gives a separate MBChB-ECP I table at 32 points (four core subjects at 5, LO 4 and two additional subjects at 4); the programme list identifies BMCA01. English 4 may be considered if the overall score remains competitive. This ECP route is recorded separately and remains review-only because the page does not state its intake year. The live page also gives B Rad APS 25 and a separate pre-selection score of 19; do not merge those measures.
- **Dentistry:** BDS publishes the same 1–7 conversion but a different basket and APS 37: English 5, Mathematics 6, Physical Sciences 6, Life Sciences 6, additional subjects 5 and 4, and LO 5. Its separate pre-selection Admission Score is 23. Dental Therapy and Oral Hygiene use distinct routes; Oral Hygiene differentiates Mathematics and Mathematical Literacy.
- **Pharmacy:** the current BPharm admissions page says code **BPRA01**, requires 32 points and includes LO at 4 in the seven-subject construction. Its current NSC conversion is 8-point for 50–100% only (50–59%=4 through 90–100%=8), with no 0–49% bands. The official programme list labels BPharm **BPHA01**. The official 2025/2026 prospectus historically publishes a complete 1–7 table (0–29%=1 through 80–100%=7), which conflicts with the current live table at the lower and upper ends; it cannot be used to fill current gaps. The live admissions page is undated, so no 2027 method is confirmed. Keep the code and lower bands unresolved.
- **Health Care Sciences:** the live admissions page publishes programme-specific NSC point tables but no percentage conversion. Nursing's admissions page states APS 25 or a combined score of 16 across Life Sciences, Mathematics, Physical Sciences and English; the separate programme page instead states a 21-point NSC route (any two of Life Sciences/Biology, Mathematics and Physical Sciences = 8; English at NQF Level 4 = 4; three additional subjects at 3 each = 9) plus Computer Literacy at NQF Level 3. The pages do not say whether these routes apply to different applicant groups or which governs the relevant intake. The two options are now shown separately in Bokamoso and are not scored. Dietetics, Occupational Therapy and Physiotherapy also publish school-specific point tables; these are not converted to percentages.
- **Science and Technology:** the live page lists normal BSc APS 25 and BSc ECP APS 24, with separate subject baskets. It publishes NSC subject points (including 4- and 5-point minima) but no NSC percentage conversion. Its pre-2008 Senior Certificate HG/SG scale is a different applicant route and is not used to convert current NSC marks.

These are current official page findings, but the live school pages do not identify an intake year; the 2026/2027 prospectus link is publication context only and does not date each page. The school rules are also subject to amendment. A single calculator would incorrectly conflate the 1–7 Medicine/Dentistry conversion, Pharmacy's incomplete 8-point table, and the Health Care Sciences / Science and Technology point tables. The separate Medicine and Dentistry pre-selection scores are selection-stage metrics, not substitute APS totals. Bokamoso now stores the HCS and Science/Technology NSC point requirements as source text rather than inferring 40%, 50% or 60% thresholds.

**Programme data remains separate from calculator logic:** 20 source-linked SMU programme leads are present across Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology. All 20 live school-page records now have no sourceYear and carry the label “intake year not stated”. The MBChB-ECP I has its own published 32-point table and is stored as a separate review-only route (BMCA01). The Nursing card displays the APS 25 / first-four combined 16 and 21-point / Computer Literacy routes separately; “BNAM” is not stored as a qualification code because the page does not label it as one. CEMC01 and DEMC01 are listed on the official School of Medicine programme page but are not yet in the registry; their NC(V)/NSC subject-rating routes require separate modelling. Where official codes conflict or are absent, the code remains blank; no campus or intake availability is inferred.

**Learner-facing implementation decision:** keep SMU's university-wide APS method as `pending`. All 20 leads remain review / not assessed, with no APS total, points deficit or eligibility decision. Do not choose between BPRA01/BPHA01, fill Pharmacy's missing 0–49% bands, or resolve the Nursing mismatch by assumption. A future feature may need explicit school/programme-level score models rather than one SMU institution-wide score.

Sources (official SMU pages rechecked 20 December 2026; live school pages do not state an intake year):
- Current Pharmacy admissions page: https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Current Pharmacy undergraduate programme list: https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
- Historical *SMU Prospectus 2025/2026*, p. 15: https://www.smu.ac.za/wp-content/uploads/2025/04/SMu-Prospectus-2025_2026.pdf
- Undergraduate Students page, 2026/2027 prospectus link and school calendars: https://www.smu.ac.za/students/apply/undergraduate-students/
- 2027 online application cycle: https://www.smu.ac.za/students/apply/online-application/
- Medicine admission requirements (mainstream MBChB, MBChB-ECP I, B Rad and Emergency Medical Care routes): https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- School of Medicine undergraduate programme list (BMC01, BDR01, BMCA01, CEMC01 and DEMC01): https://www.smu.ac.za/schools/medicine/school-of-medicine-undergraduate-programmes/
- Dentistry admission requirements (BDS APS and separate pre-selection score): https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
- Pharmacy admission requirements (BPRA01; incomplete 8-point conversion): https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Pharmacy programme list (BPHA01): https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
- Health Care Sciences admission requirements: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- Health Care Sciences programme list: https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/
- Science and Technology admission requirements: https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- Science and Technology programme list: https://www.smu.ac.za/schools/science-and-technology/school-of-science-and-technology-undergraduate-programmes/

### Sol Plaatje University (SPU)
**Status: pending — a 2027-labelled third-party prospectus copy has now been inspected, but the official SPU short-link remains unreadable and the copy does not define subject selection or bonus/LO aggregation. Rechecked 20 December 2026.**

The official SPU application page states that applications for the **2027 academic year** were open until **31 October 2026**. That deadline has passed.

The official all-faculty programme index explicitly lists a “2027 Prospectus” menu item, and SPU's official university LinkedIn post advertises the same undergraduate prospectus short URL, `https://bit.ly/42LY3gF`. The redirect target was not readable during the 19 December recheck, so the linked document's contents and scoring rules remain unverified. SPU's separate official admission-requirements page has a title referring to 2025 while its body explicitly says that minimum academic requirements are for **2026**; this title/body mismatch is not treated as 2027 evidence. The latest directly retrievable prospectus PDF hosted on SPU's own domain remains the **2026 Undergraduate Prospectus**.

A document titled **Sol Plaatje University Undergraduate Prospectus 2027** has now been opened and inspected on a third-party host:
https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf

Its cover identifies it as the 2027 edition. Printed page 2 gives the full base NSC bands (0–29%=1 through 90–100%=8), one combined “Mathematics And Language (HL)” bonus column (+2 for 60–100%, +1 for 40–59%, 0 below 40%) and a separate LO column (4, 3, 2, 1, then 0 below 60%). It says English HL Level 4 or FAL Level 5 is required and that the language bonus applies to any official Home Language. However, it does not state how many academic subjects count, how they are selected, whether the combined bonus is applied once or per eligible subject, or how LO is incorporated/capped.

The official SPU prospectus index still links the short URL `https://bit.ly/42LY3gF`, which remains unreadable in this inspection; its page title is “Prospectus 2026”, while the official all-faculty menu labels the same link “2027 Prospectus”. A second third-party mirror says it was downloaded from MyCourses, but does not authenticate the source file. The 2027-labelled copy also lists PGCE SAQA ID 119076, compared with 119074 in SPU's official 2026 prospectus. This identifier difference is unresolved. The table matches the official 2026 score matrix, which corroborates the content but cannot establish provenance or a complete 2027 method. The copy is now an inspected secondary source, not primary evidence for activating a calculator.

The official 2026 prospectus and the inspected third-party 2027-labelled copy both publish the same weighted points table:
- NSC score: 90–100% = 8; 80–89% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1.
- One combined additional-points column is headed **Mathematics and Language (HL)**: +2 for 60–100%, +1 for 40–59%, and 0 below 40%. It is not presented as two separate columns or as a clear per-subject multiplication rule.
- Life Orientation has its own separate points column: 4 at 90–100%, 3 at 80–89%, 2 at 70–79%, 1 at 60–69%, and 0 below 60%. The source does not explain how this LO column is incorporated into the final total or capped.
- The prospectus states English Home Language at NSC Level 4 or English First Additional Language at Level 5 as the language minimum, and says the language bonus applies to any official Home Language.

This evidence is not enough to configure a reusable calculator for 2027. The official 2026 table is historical for the 2027 intake; the published table does not, by itself, fully define the number and selection of subjects to sum, the treatment/cap of the additional points, or all programme-specific exceptions. The PDF was checked for an explicit “six best” / “best six” rule and none was found in the prospectus text. Programme minima from the 2026 PDF (for example, BSc APS 30 and Higher Certificate in Court Interpreting APS 25) are not promoted as verified 2027 thresholds.

**SPU catalogue tranche expanded (18 December 2026):** ten historical programme rows are transcribed from the official 2026 Undergraduate Prospectus: BA (APS 30), BCom Accounting (30), BCom Economics (30), BEd Foundation Phase / EDU720 (30), BEd Intermediate Phase / EDU723 (30), BEd Intermediate Phase / EDU724 (30), Diploma in ICT: Applications Development (25), Diploma in Agriculture (25), BSc Data Science (30) and Bachelor of Environmental Science (30). All ten retain `sourceYear: 2026`, direct official PDF-page links and historical-only learner warnings. Current undated EMS, Education and NAS pages are linked as secondary cross-checks where useful, without overwriting the historical source year. The Data Science overview table lists SAQA ID 96105 while the detailed programme page prints 97908; the SAQA register verifies 96105 as Data Science and 97908 as the general BSc, so the course record preserves 96105 and visibly notes the prospectus discrepancy. The current BEnvSc page omits detailed Level 4 science thresholds, which remain sourced to the 2026 prospectus only.

Three additional records are retained separately as **undated current-page leads**: BCom Tourism Management and Bachelor of Public Administration from the current SPU EMS page, plus Diploma in Retail Business Management from the official all-faculty page (three-year programme; NSC Diploma endorsement; English HL4/FAL5; Mathematics Level 3 or Mathematical Literacy Level 5; APS 25). These three records have no `sourceYear` because their pages do not identify an intake year; they are not represented as confirmed 2027 routes. SPU now has thirteen catalogue leads in total (ten historical 2026 rows plus three undated current-page leads). They increase the working registry to **511 programme records across all 26 public universities**. SPU remains pending, and every route is review / not assessed with no learner APS, maximum or points deficit.

The third-party-hosted 2027 prospectus copy is recorded above as a discovery lead. Its scoring table matches the official 2026 matrix, but the copy's provenance and its subject-slot/bonus aggregation rules are not confirmed through an SPU-controlled source. It is not used to activate the calculator.

**Implementation decision:** keep SPU pending, with maximum 0 and no calculated learner score. Do not copy the 2026 score table into a 2027 method or infer subject-selection and weighting rules from programme APS thresholds. Recheck when SPU publishes a verifiable 2027 prospectus or a complete official admissions calculator specification.

Sources (official SPU pages; reviewed 19 December 2026):
- Official all-faculty programme index (includes the “2027 Prospectus” menu item and current Retail diploma requirements): https://www.spu.ac.za/index.php/all-faculty-programmes/
- Official SPU LinkedIn announcement advertising the 2027 undergraduate prospectus short URL: https://www.linkedin.com/posts/sol-plaatje-university_study-at-spu-in-2027-undergraduate-and-postgraduate-activity-7459990029462007808-NFXz
- Official 2027 undergraduate prospectus short URL (target not readable during this check): https://bit.ly/42LY3gF
- 2027 application page and closing date: https://www.spu.ac.za/index.php/how-to-apply/
- Official prospectus index (latest undergraduate prospectus link): https://www.spu.ac.za/index.php/prospectus-2026/
- Official 2026 Undergraduate Prospectus, admission scoring table (PDF page 2): https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf
- Official SPU admission-requirements page (states its requirements are for 2026): https://www.spu.ac.za/index.php/admission-requirements-2/
- Official SPU APS scoring-table image: https://www.spu.ac.za/wp-content/uploads/2018/11/SPU-Admission-calculator-295x300.png
- Third-party 2027-labelled prospectus copy (inspected secondary evidence only; provenance not authenticated): https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf
- Second third-party mirror identifying MyCourses as its download source: https://schoolhive.co.za/wp-content/uploads/2026/04/Sol-Plaatje-University-SPU-Prospectus-1_compressed.pdf

### University of Zululand (UNIZULU)
**Status: pending — 2026 faculty frameworks differ; an undated FSAE faculty page clarifies only that faculty's six-best method, the 2027-labelled external-host booklet is not a verified university publication, and the old coded CS pages conflict with the current parent pages. Rechecked 20 December 2026.**

The current official source set still does not establish one common university-wide NSC score method. The 2026 documents are useful evidence for faculty-specific research, but are not a substitute for an official 2027-wide specification. The official FSAE Undergraduate Studies webpage adds a current but undated faculty-scoped description of the six-best NSC method, excluding LO and using a 1–7 scale; it does not apply to the other faculties.

**New discovery check — 20 December 2026:** a 2027-labelled booklet is visible on FlipHTML5 under a publisher account labelled “UNIZULU Official” (platform publication date 4 March 2026). Its table gives 8 points for 90–100% down to 1 point for 10–29%, with no 0–9% band. A worked example gives 0 points for a 68% Life Orientation mark, but does not state a universal LO rule or a counted-subject selection method. Multiple faculty sections show 31 October 2025 closing dates despite the booklet's statement that the 2027 cycle opens on 1 March 2026; one duplicated section shows 31 October 2026. The copy is externally hosted and its final official provenance is not independently confirmed. It is discovery evidence only and does not resolve the 2027-wide method. See the UNIZULU audit for the full distinction.

**Faculty evidence (all documents explicitly identify themselves as 2026):**

- **Education:** the 2026 Undergraduate Handbook describes six relevant NSC subjects (four prescribed/designated plus two recognised), excludes Life Orientation, and publishes an 8-point conversion. It also states language-level requirements. This method cannot be generalised to other faculties without a matching university-wide rule.
- **Commerce, Administration and Law (FCAL):** the 2026 Handbook is unusually explicit: for Grade 12 learners since 2008, APS uses six relevant NSC subjects, comprising four prescribed/designated and two other NSC subjects; Life Orientation is excluded. Its table is 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 0–29%=1. The handbook says programme minimums do not guarantee admission and strict quotas/additional selection may apply.
- **Science, Agriculture and Engineering (FSAE):** the 2026 Undergraduate Prospectus describes the six best NSC subjects, excluding Life Orientation, and a different 1–7 scale: above 80%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and below 30%=1. It separately says more than seven subjects means only the best six are considered. The faculty has programme-specific thresholds; for example, BSc routes commonly publish 28 points with Mathematics 60%, English 50% and Physical Sciences 50%, while Engineering routes publish 30 points, Mathematics 65%, English 50% and Physical Sciences 60%. A Life Orientation mark can still be a subject prerequisite in some Consumer Sciences routes even though LO is excluded from the score; those are separate checks.
- **Humanities and Social Sciences (FHSS):** its 2026 Handbook states that the faculty's rules supersede departmental rules. For bachelor/professional-degree entry it requires Level 4 or better in five selected 20-credit subjects from a named designated list, plus English Level 4, and a minimum of 26 points. Diploma entry has a different four-subject rule, English condition and 24-point floor. This is not the same six-subject construction as other faculties.
- **General 2026 undergraduate brochure:** the overview table lists an NSC top band of 80–100%=7, while its worked example assigns 8 points to a 90% additional-language row and 0 points to 68% Life Orientation. The example's category handling is not explained sufficiently to be used as a universal bonus formula. This further reinforces the need to use faculty-specific rules rather than infer a single score from the brochure.

**Computer Science source hierarchy (rechecked 19 December 2026):**

- The departmental **Apply Now** and **Undergrad Programmes** pages, when opened directly, currently show the same mainstream requirements: 30 NSC points, Mathematics 50%, English 50%, and Information Technology or Physical Sciences 50%. Neither page states an intake year.
- The individually coded SBSC21, SBSC22 and SBSC23 programme pages carry metadata showing publication on 14 May 2019 and update on 9 May 2020. Each states 30 points and Mathematics 60%, with route-specific Physical Sciences/Information Technology conditions. These are not confirmed 2027 requirements.
- The 2026 FSAE Handbook gives 28 points and Mathematics 60% for several Computer Science combinations.
- The official FSAE Undergraduate Studies page separately states a six-best-subject, LO-excluded NSC 1–7 method for qualifications in that faculty; the page does not state an edition/intake year and its Level 7 band is written as >80%, leaving exactly 80% unspecified. It is faculty-scoped and does not resolve the correct 2027 Computer Science thresholds or the other faculty methods.

No route threshold is selected in Bokamoso; the three programme records stay review-only, without numeric APS floors or encoded subject thresholds.

**Implementation decision:** retain `UNIZULU.method = 'pending'`, its maximum at zero, and no computed APS/eligibility result. No programme records have been added from the 2026 tables because they are not confirmed as 2027 routes. Keep programme prerequisites, endorsement, faculty quotas and selection criteria conceptually separate from the score formula. Do not copy the FCAL 8-point method across FSAE/FHSS or choose the lowest/most recent Computer Science threshold by assumption.

Sources (official UNIZULU pages and publications; source year stated above):
- 2026 Faculty of Education Undergraduate Handbook: https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf
- 2026 Faculty of Commerce, Administration and Law Handbook, APS method and table: https://www.fcal.unizulu.ac.za/wp-content/uploads/2026/01/FCAL-Handbook-2026.pdf
- 2026 Faculty of Science, Agriculture and Engineering Undergraduate Prospectus: https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FSAE-Undergraduate-Handbook-2026.cleaned.pdf
- Current FSAE Undergraduate Studies page (six-best NSC method excluding LO; edition/intake year not stated): https://www.science.unizulu.ac.za/undergraduate-studies/
- 2026 Faculty of Humanities and Social Sciences Undergraduate Handbook: https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FHSS-Undergrad-Handbook-2026.pdf
- 2026 General Undergraduate Programmes brochure: https://www.unizulu.ac.za/wp-content/uploads/2025/02/2026-Brochure-for-undergraduate.pdf
- Current Computer Science Apply Now page: https://www.science.unizulu.ac.za/cs/apply-now/
- Current Computer Science Undergrad Programmes page: https://www.science.unizulu.ac.za/cs/undergrad-programmes/
- Current Computer Science and Mathematics (SBSC21) page: https://www.science.unizulu.ac.za/cs/computer-science-and-mathematics-sbsc21/
- Current Computer Science and Physics (SBSC22) page: https://www.science.unizulu.ac.za/cs/computer-science-and-physics-sbsc22/
- Current Computer Science and Statistics (SBSC23) page: https://www.science.unizulu.ac.za/cs/computer-science-and-statistics-sbsc23/
- External-hosted 2027-labelled FlipHTML5 discovery lead (not independently authenticated as a university-hosted final publication): https://fliphtml5.com/prrgi/jzqr/

### Vaal University of Technology (VUT)
**Status: pending — 46 official 2027 programme research leads transcribed; current undated faculty-page cross-checks add scope questions; the general APS calculator remains disabled. Rechecked 20 December 2026.**

The original **2027 Undergraduate Minimum Admission Requirements** PDF publishes programme-specific totals and a partial conversion key from 40–49% = 3 through 90–99% = 8. On 17 December, a source refresh located two official 17th-edition 2027 faculty prospectuses that resolve part of the earlier uncertainty:

- **Management Sciences:** the 2027 faculty prospectus (17th edition, Senate-approved 6 November 2026) gives the full NSC table: 0–29% = 1, 30–39% = 2, 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7 and 90–100% = 8. LO is excluded from all points and bonuses. The generic NSC examination list names six academic examination components (two language components, one mathematics option and three other subjects) plus LO, but does not explicitly state whether that statutory examination list is the APS subject set or how additional academic subjects should be treated. The table has Maths/Language/Other bonus columns; programme-specific pages name additional bonus subjects, but the prospectus does not give a complete universal stacking/aggregation order. Its N3/N4/N5/N6 path is separate and expressly uses seven best subjects for the stated FET certificate combinations, with a separate scoring table.
- **Applied & Computer Sciences:** the 17th-edition 2027 prospectus explicitly limits the maximum-six-subject calculation excluding LO to Diploma IT and Extended IT. Other routes publish their own totals: NDT 19 excluding LO (no matching six-subject cap stated in its section); Biotechnology 23 excluding LO with the instruction to count any subjects except LO and route-specific Mathematics/Physical Sciences bonus notes; Medical Laboratory Science 27 excluding LO. The MLS table separately shows LO as “Max 3”, but does not include it in the stated 27-point total; Bokamoso preserves this as an unresolved separate condition rather than adding it to the APS.

A 20 December cross-check of the current undated live faculty pages adds a scope caution. The live Applied & Computer Sciences page shows the maximum-six-subject/LO-excluded wording for NDT as well as IT/EIT, while the dated 2027 FACS prospectus expressly states the six-subject cap for IT/EIT but does not repeat it in the NDT route section. The live Management Sciences programme page shows LO-excluded course minima and a partial conversion key from 40–49%=3 to 90–99%=8, without a complete lower-band or subject-count rule; the Senate-approved 2027 FMS prospectus provides the complete 0–29%=1 to 90–100%=8 table. These undated pages do not override the 2027 prospectuses, but require written confirmation of their 2027 scope.

The source evidence still does **not** establish one university-wide method. The link between FMS's statutory NSC exam list and the APS subject set, and its full bonus aggregation, remain unresolved; the NDT live-page six-subject cap needs year confirmation; and the 2027 FACS prospectus does not establish one common subject basket for NDT, Biotechnology and MLS. The official 2027 Undergraduate Minimum Admission Requirements brochure provides Human Sciences course-level minima and mainstream/extended Engineering & Technology thresholds. Those route rules do not resolve a universal counted-subject basket across the institution; the separate Human Sciences faculty landing page still links a 2025 edition.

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
- Current Management Sciences programme listing (intake year not stated; partial points key): https://vut.ac.za/management-sciences-programmes-vaal-university-of-technology/
- Current how-to-apply / intake status: https://vut.ac.za/how-to-apply/

## Decision rule

An institution remains `pending` until the current official source establishes all elements needed by the calculator: score bands, number and type of counted subjects, exclusions, compulsory subjects, programme-specific substitutions, and any faculty-specific variation. A programme minimum alone is not enough. Where the official source is incomplete or internally inconsistent, show a confirmation warning rather than silently filling the gap.

This audit is a research register, not a claim that the six remaining pending university methods have been fully verified. No score has been fabricated for them.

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



## UMP general-method release hold — 27 December 2026

The official UMP Almanac 2026 establishes a seven-subject NSC structure (two languages, Mathematics or Mathematical Literacy, Life Orientation and three programme-dependent electives), but is valid for the **2026 academic year** and does not supply a complete general percentage-to-points table or universal LO weighting. Rechecked on 27 December, the current Foundation Phase BEd page publishes a complete seven-point table (0–29%=1 through 80–100%=7), four compulsory subjects plus the three best electives, and half-LO weighting; it does not state an intake year, so the rule stays BEd-specific. The current Higher Certificate ICT User Support page publishes APS 20 with Mathematics Level 2 or APS 22 with Mathematical Literacy Level 4, English Level 4 and three other content subjects at Level 2, but no conversion or LO rule. Neither page proves a university-wide 2027 method.

The official 2027 online application page lists the undergraduate closing date as 30 November 2026, which had passed by this review; its later 30 January 2027 date applies to postgraduate programmes. UMP remains **pending / no score**. Its six 2026 programme references and one current undated Higher Certificate ICT lead retain source-published thresholds only and all seven stay review-only. The general calculator must not be re-enabled until UMP confirms the 2027 scale, subject basket, LO weighting and programme exceptions.

Sources:
- UMP Almanac 2026, printed pages 3 and 97: https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US
- UMP Foundation Phase BEd admissions page (programme-specific seven-point table and LO halving; intake year unstated): https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching
- UMP Higher Certificate ICT User Support page (APS 20/22 route thresholds; intake year unstated): https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Higher-Certificate-in-Information-Communication-Te
- UMP 2027 online applications: https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications


## UKZN top-band corroboration — 26 December 2026

The 2027 Undergraduate Prospectus prose explicitly says 90–100% earns 8 APS points, although its printed conversion table incorrectly assigns 7 points to 80–100%. The current official College of Agriculture, Engineering and Science APS calculator also displays 90–100%=8 and 80–89%=7, but clearly warns that the calculator is in testing and may not yet be accurate. UKZN's 2026 Health Sciences and Humanities handbooks show the same 8/7 split, but remain faculty-specific 2026 cross-checks.

Bokamoso continues to calculate 90–100% as 8 based on the prospectus prose and the corroborating official sources. Any result using a selected 90%+ mark remains flagged for institutional confirmation until UKZN corrects the printed 2027 table or supplies written clarification. The general more-than-seven-subject rule is English plus Mathematics/Mathematical Literacy plus the best four other subjects; LO and Maths Paper 3 are excluded and extra subjects earn no bonus.

Sources:
- UKZN 2027 Undergraduate Prospectus, printed page 17: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf
- Current CAES APS calculator (testing-phase disclaimer): https://caes.ukzn.ac.za/registration/undergraduate/caes-aps-calculator/
- UKZN Health Sciences Handbook 2026: https://medicine-school.ukzn.ac.za/wp-content/uploads/2026/01/Health-Sciences-HB-2026.pdf
- UKZN Undergraduate Selection Procedure: https://applications.ukzn.ac.za/selection-procedure/undergraduate-selection-procedure/


## UP subject-selection cross-check — 26 December 2026

The official 2026 Faculty of Economic and Management Sciences brochure states that UP's APS uses “any SIX recognised NSC 20-credit subjects” and excludes Life Orientation. The 2027 general admissions wording confirms six recognised 20-credit subjects but does not say that the six highest must be selected when more than six are available. The 2026 faculty wording is important evidence, but not a universal 2027 confirmation. Bokamoso therefore retains the current highest-six estimate only as provisional and keeps any result with more than six eligible marks in institutional review.

Sources:
- UP 2027 admission requirements tables: https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf
- UP 2026 Faculty of Economic and Management Sciences brochure, printed page 4: https://www.up.ac.za/media/shared/368/Faculty%20Brochures/2026/up_fb-ems-2026_devv6_web.zp260329.pdf
- UP Undergraduate Prospectus 2026: https://www.up.ac.za/media/shared/368/2025/up_ug-prospectus-2026_nsc-ieb_devv4_web.zp260601.pdf


## UFS 2027 Admission Point conversion recheck — 26 December 2026

The official Undergraduate Prospectus 2027, printed page 50, confirms the current South African NSC AP calculation used in Bokamoso:
- six best academic subjects are counted;
- 0–29% earns no AP points;
- 30–39%=2, 40–49%=3, 50–59%=4, 60–69%=5, 70–79%=6, 80–89%=7 and 90–100%=8;
- Life Orientation is a separate +1 point from 60% and does not occupy one of the six academic subject places.

The matching implementation and regression suite now explicitly test every published band, the six-best selection when more than six academic marks are entered, the separate LO component and the exact 60% LO boundary. The method maximum remains 49 (6 × 8 + 1). UFS programme-specific subject criteria and merit selection are not inferred from the general AP calculation.

Primary source: UFS, Undergraduate Prospectus 2027, printed page 50: https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf


## SMU school-page verification refresh — 26 December 2026

A current check of official live school pages reconfirms that SMU has several distinct NSC constructions, not one general APS:
- Medicine publishes the 1–7 conversion and APS 38, while its pre-selection score is 29.
- Dentistry publishes the same 1–7 conversion and APS 37, while its pre-selection score is 23.
- Pharmacy publishes an 8-point conversion only for marks 50–100%, so its 0–49% bands remain unavailable. Its admissions page says BPRA01; the School programme list and Registrar page say BPHA01.
- Health Care Sciences admissions currently publishes Nursing APS 25 or a combined 16 across the first four listed subjects. A separate department programme page still gives a different 21-point construction plus Computer Literacy NQF Level 3.
- Science and Technology publishes programme-specific subject-point requirements, not a common NSC percentage conversion.

The official 2027 application and first-time-entry registration notices establish dates for the 2027 cycle, but do not date-stamp the separate school scoring pages. Keep all 20 SMU records unscored and the institutional method pending until SMU confirms the applicable 2027 formula, the Pharmacy lower bands, the code mismatch and the Nursing route hierarchy.

Sources:
- Medicine: https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- Dentistry: https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
- Pharmacy: https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Health Care Sciences: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- Health Care Sciences programme list: https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/
- 2027 registration guidelines: https://www.smu.ac.za/students/apply/registration/


## WSU 2027 Category 3 scope confirmation — 26 December 2026

The official 2027 WSU Undergraduate Information Brochure (printed pages 4–5) confirms the Category 1 + Category 2 structure for the ordinary six-subject APS and gives an Education example in which Foundation Phase BEd uses Life Orientation as a separate Category 3 subject. In that example LO is scored using the full WSU conversion-table points (85% gives 7 points), while the other examples exclude LO and total Categories 1 and 2 only.

Bokamoso's implementation is appropriately programme-specific: ordinary WSU routes exclude LO; the WSU Foundation Phase BEd record adds LO as Category 3 through its course-level extra-subject configuration, and the course-specific maximum rises from 48 to 56. The admissions tests assert both sides of this scope distinction. The separate exact-30% band overlap remains unresolved and is still flagged for confirmation.

Sources:
- WSU 2027 Undergraduate Information Brochure & Admission Requirements, printed pages 4–5: https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf
- WSU current Admission Requirements page: https://www.waltersisulu.ac.za/index.php/en/study-with-us/undergraduate-programmes/new-students/admission-requirement
