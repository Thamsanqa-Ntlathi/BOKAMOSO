# 2027 university APS verification — outstanding institutions

Checked: 15 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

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

## Completed in this change: Tshwane University of Technology (TUT)

**Status: configured — dedicated 2027 APS method implemented and regression-tested.**

The official 2027 prospectus says Life Orientation and achievement Level 1 are excluded from APS, and lists the NSC level-to-point conversion. Bokamoso counts the six best eligible subjects, awards 2 points for 30–39%, and assigns zero to 0–29% because Level 1 is excluded. Programme-required subjects can be included in the six when their official requirements are entered. A separate `tut` method was added instead of reusing `standard7`, which awards one point below 30%.

The TUT directory entry is configured with a maximum of 42. The programme catalogue now contains 47 source-linked 2027 routes across Arts and Design, Economics and Finance, Engineering and the Built Environment, and Science. This remains a partial transcription of TUT's much larger prospectus; the new routes are not a claim of complete faculty coverage.

Source:
- TUT 2027 First Year Course Information prospectus: https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf

## Remaining seven institutions — evidence review

### Mangosuthu University of Technology (MUT)
**Status: pending — rechecked against the current official general admissions and application pages on 15 December 2026; important calculator inputs remain unspecified.**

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

Sources (official MUT pages; rechecked 15 December 2026, with source year stated where published):
- General admissions requirements and points matrix (current page; intake year not stated): https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- Official application page and faculty minimum subject requirements (current page; intake year not stated): https://www.mut.ac.za/prospective-students/apply/
- Official 2026 First-Year Prospectus (2026): https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf
- ICT department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/
- Accounting and Law department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-accounting-and-law/
- Marketing department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-marketing/

### University of Fort Hare (UFH)
**Status: pending — the official 2027 guide and live admissions calculator clarify programme requirements and score inputs, but do not publish one consistent 2027 conversion rule. Rechecked 15 December 2026.**

The official admissions page is explicitly labelled **2027 Applications**. It describes its APS calculator as using the **National Senior Certificate seven-point scale** and exposes seven labelled fields: Home Language, First Additional Language, Mathematics, Life Orientation, and Subject 5, Subject 6 and Subject 7. The page calls the result an estimate and says final admission depends on programme entry requirements. It does not publish the score-band values or explain exactly how each field contributes to the total.

The same live page gives the general Bachelor entry baseline: English Home Language or English First Additional Language at Level 4 or higher (50–59%); four subjects at Level 4 or higher; one subject at Level 2 or higher; Life Orientation at Level 4 or higher; and a general APS of 26 or higher, subject to higher programme-specific requirements.

The official **2027 Undergraduate Study Guide**, linked directly from the admissions page and hosted on the university domain, records programme titles, ITS codes, SAQA IDs, named subject thresholds, minimum achievement levels and programme APS floors. It confirms meaningful differences between mainstream and extended routes. Examples include BCom mainstream 28 / extended 27; BSc mainstream 28 / extended 27; and different subject baskets and totals for Law, Education and other programmes. The guide also describes merit selection and, for some routes, further assessment or faculty availability confirmation.

The guide lists Life Orientation at Level 4 in programme requirements. Its Faculty of Management and Commerce selection section explicitly caps LO at Level 4 for APS calculation for that faculty. This is evidence for that faculty's handling, not proof of a universal 2027 cap for all faculties. The live calculator includes LO as a separate input but does not explain a cross-faculty cap or conversion formula.

A material cross-year conflict remains. The official **2026 General Prospectus** publishes a UFH-specific University APS scale: 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4, 40–49% = 3, 30–39% = 2 and 0–29% = 0. It also says LO is capped at 4 for all undergraduate academic programmes. That historical table is not the same as the live 2027 page's description of an NSC seven-point scale. The 2027 Study Guide does not publish a general conversion table that resolves the difference. Neither an assumed standard 1–7 conversion nor the 2026 0–8 conversion should be silently hard-coded as the 2027 method.

**Programme data remains separate from calculator logic:** 41 source-linked 2027 programme entries are recorded in src/data/courses.ts across Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. They include mainstream and extended variants where the guide distinguishes them, preserving published programme floors and subject requirements. No campus is inferred where the guide does not map a programme to one. Speech Language Pathology retains the guide's instruction to contact the faculty about availability; it is not presented as an open intake. International applicants are not eligible for the listed extended programmes, as stated in the 2027 guide.

**Learner-facing implementation decision:** keep UFH's university-wide APS method as pending. All 41 records remain source-backed, unscored programme research leads marked **not assessed**. The matching engine must not calculate an APS, points deficit or qualify/close/miss decision until UFH confirms the 2027 conversion and how each calculator field is counted. Do not generalise the Management and Commerce LO cap to all faculties.

Sources (official UFH material checked 15 December 2026):
- Live 2027 admissions page and APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus, APS conversion and LO cap (historical reference only): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

### Sefako Makgatho Health Sciences University (SMU)
**Status: pending — rechecked against live official school pages and the university's 2026/2027 prospectus index on 15 December 2026. The evidence confirms school-specific scoring constructions rather than one common 2027 institutional calculator.**

The official Undergraduate Students page links a **2026/2027 Undergraduate Prospectus** and lists 2026 school calendars for Medicine, Dentistry, Pharmacy and Science and Technology; the linked Health Care Sciences calendar is 2025. The live school admissions pages do not consistently state an intake year, and the university says school rules may be amended after publication. The 2027 application page confirms that 2027 undergraduate applications opened 1 April 2026 and closed 31 July 2026; this confirms the cycle, not that every current school-page rule is a verified 2027 rule.

A fresh official-source recheck confirms material differences:
- **Medicine:** MBChB publishes a 1–7 NSC conversion, a minimum APS 38, and a named seven-subject basket: English, Mathematics, Physical Sciences and Life Sciences at 6 each, additional subjects at 5 and 4, and Life Orientation at 5. The selection process separately ranks marks in core subjects and LO and applies limited-place selection rules. This is not interchangeable with other schools' scoring.
- **Dentistry:** the BDS page also publishes a 1–7 conversion but has its own APS 37 basket and selection ranking; Dental Therapy and Oral Hygiene have separate totals and selection criteria. Oral Hygiene distinguishes Mathematics from Mathematical Literacy thresholds.
- **Pharmacy:** the live BPharm admissions page labels the route **BPRA01**, gives a total of 32, and requires English, Mathematics, Physical Sciences and Life Sciences at 5 each, LO at 4, and two additional subjects at 4 each. Its conversion table publishes only 50–100% bands (50–59 = 4 through 90–100 = 8), omitting 0–49%. The separate official Pharmacy programme list labels BPharm **BPHA01**. The programme-code discrepancy and missing lower bands remain unresolved; the Medicine 1–7 scale must not be substituted.
- **Health Care Sciences:** official programme rules specify subject baskets that commonly include LO, but the Nursing and Midwifery admission page and its separate programme page give different entry constructions (APS 25 / combined first-four score 16 versus an alternative 21-point construction plus computer literacy). Programme-level selection rules therefore need source-specific representation and reconciliation.
- **Science and Technology:** normal BSc requires APS 25 with English 4, Mathematics 5, Life Science 4, Physical Science 4 and two other NSC subjects at 4 each. BSc ECP requires APS 24 with its own subject basket and four-year route. The pages do not justify generalising this school's construction to other SMU schools.

**Programme data remains separate from calculator logic:** 19 source-linked SMU programme leads are present across Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology. Where official codes conflict or are absent, the code remains blank; no campus or intake availability is inferred. The MBChB ECP does not receive an inferred NSC threshold.

**Learner-facing implementation decision:** keep SMU's university-wide APS method as `pending`. The evidence is enough to support programme discovery and faculty-specific requirements, but not one common calculator. Do not fill Pharmacy's missing 0–49% bands, choose between BPRA01/BPHA01, or resolve the Nursing mismatch by assumption. Keep the 19 programme leads marked **not assessed** until the relevant programme-specific scoring rules and current intake status are verified.

Sources (official SMU pages checked 15 December 2026; page year is stated where the source itself supplies one):
- Undergraduate Students page, 2026/2027 prospectus link and school calendars: https://www.smu.ac.za/students/apply/undergraduate-students/
- 2027 online application cycle: https://www.smu.ac.za/students/apply/online-application/
- Medicine admission requirements: https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- Dentistry admission requirements: https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
- Pharmacy admission requirements (BPRA01; conversion table): https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Pharmacy programme list (BPHA01): https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
- Health Care Sciences admission requirements: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- Health Care Sciences programme list: https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/
- Science and Technology admission requirements: https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- Science and Technology programme list: https://www.smu.ac.za/schools/science-and-technology/school-of-science-and-technology-undergraduate-programmes/

### Sol Plaatje University (SPU)
**Status: pending — the latest official undergraduate prospectus located remains the 2026 edition; no complete 2027 scoring specification has been verified. Rechecked 15 December 2026.**

The official application page states that applications for the **2027 academic year** were open until **31 October 2026**. That deadline has passed as at this review. SPU's official undergraduate prospectus index links the latest undergraduate prospectus, and the linked official PDF is explicitly titled **2026 Undergraduate Prospectus**. The official page does not identify a university-hosted 2027 undergraduate prospectus.

The 2026 prospectus does publish a weighted points table:
- NSC score: 90–100% = 8; 80–89% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1.
- The same table has a separate additional-points column headed **Mathematics and Language (HL)**: +2 for 60–100%, +1 for 40–59%, and 0 below 40%.
- Life Orientation has its own separate points column: 4 at 90–100%, 3 at 80–89%, 2 at 70–79%, 1 at 60–69%, and 0 below 60%.
- The prospectus states English Home Language at NSC Level 4 or English First Additional Language at Level 5 as the language minimum, and says the language bonus applies to any official Home Language.

This evidence is not enough to configure a reusable calculator for 2027. The official 2026 table is historical for the 2027 intake; the published table does not, by itself, fully define the number and selection of subjects to sum, the treatment/cap of the additional points, or all programme-specific exceptions. The PDF was checked for an explicit “six best” / “best six” rule and none was found in the prospectus text. Programme minima from the 2026 PDF (for example, BSc APS 30 and Higher Certificate in Court Interpreting APS 25) are not promoted as verified 2027 thresholds.

An indexed copy described as a 2027 SPU prospectus is hosted on a third-party site rather than the official SPU domain or the official prospectus index. It is not used as evidence to activate a calculator. The official application page confirms the 2027 cycle dates, not that the 2026 scoring table is unchanged for 2027.

**Implementation decision:** keep SPU pending, with maximum 0 and no calculated learner score. Do not copy the 2026 score table into a 2027 method or infer subject-selection and weighting rules from programme APS thresholds. Recheck when SPU publishes a verifiable 2027 prospectus or a complete official admissions calculator specification.

Sources (official SPU pages; reviewed 15 December 2026):
- 2027 application page and closing date: https://www.spu.ac.za/index.php/how-to-apply/
- Official prospectus index (latest undergraduate prospectus link): https://www.spu.ac.za/index.php/prospectus-2026/
- Official 2026 Undergraduate Prospectus, admission scoring table (PDF page 2): https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf
- Official SPU admission-requirements page (currently labels the requirements as 2026): https://www.spu.ac.za/index.php/admission-requirements-2/

### University of Zululand (UNIZULU)
**Status: pending — additional 2026 evidence confirms faculty-level APS differences; no unified 2027 calculator can be safely inferred.**

The 2026 source review now covers four faculties and exposes material differences in the subject-counting and points rules:

- **Education (2026 Undergraduate Handbook):** six relevant NSC subjects — four prescribed/designated plus two recognised subjects — with Life Orientation excluded. Its table awards 8 points at 90–100%, 7 at 80–89%, 6 at 70–79%, 5 at 60–69%, 4 at 50–59%, 3 at 40–49%, 2 at 30–39% and 1 at 0–29%. It also requires Level 4 in two languages, including the language of teaching and learning at Home or First Additional Language level.
- **Commerce, Administration and Law (2026 Handbook):** six NSC subjects — four designated and two recognised — excluding Life Orientation. Its table also uses an 8-point top band (90–100%=8) and 1 point for 0–29%. The faculty stresses strict programme quotas and states that meeting minimum requirements does not guarantee admission. Its programme table includes Accountancy Higher Certificate (APS22), Logistics/Co-operative Management/Transport diplomas (APS24), BCom Augmented (26), BCom routes (28), BAdmin (28) and LLB (30), with programme-specific English and Mathematics/Mathematical Literacy levels. The National Higher Certificate in Marketing entry is a teach-out qualification with no new intake in 2026 and is deliberately not represented as an available route.
- **Science, Agriculture and Engineering (2026 Undergraduate Prospectus):** its NSC section describes the six best subjects, excluding Life Orientation, with 80%+ as 7 points, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and below 30%=1. This is a different published conversion from the 8-point top band in the 2026 Education and Commerce faculty documents. An example is BSc Geography and Zoology (UNIZULU code 4BSC27), with 28 points, NSC degree endorsement, English 50%, Mathematics 50% and Life Sciences 50%.
- **Humanities and Social Sciences (2026 Undergraduate Handbook):** the bachelor entry section states five designated 20-credit NSC subjects at Level 4 or above, plus English at Level 4, and a minimum of 26 points. This is not interchangeable with the six-subject formula stated in the other faculties.

Current departmental webpages add further uncertainty: the Science Faculty's Computer Science pages publish more than one subject/points combination for different programme descriptions, while the Engineering page still includes legacy Higher/Standard Grade symbols. These pages do not establish a complete 2027-wide NSC calculation method.

**Implementation decision:** retain UNIZULU as pending. Do not generalise the Education/Commerce eight-point rule to Science/Agriculture/Engineering, or the Science 1–7 conversion to other faculties. The 2026 source material is a dated reference, not confirmation of 2027 admission. No institution-wide score or qualification eligibility result is calculated.

Sources (official UNIZULU publications and current faculty pages):
- 2026 Faculty of Education Undergraduate Handbook: https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf
- 2026 Faculty of Commerce, Administration and Law Handbook: https://www.fcal.unizulu.ac.za/wp-content/uploads/2026/01/FCAL-Handbook-2026.pdf
- 2026 Faculty of Science, Agriculture and Engineering Undergraduate Prospectus: https://www.unizulu.ac.za/wp-content/uploads/2026/01/FSAE-Undergraduate-Handbook-2026.cleaned.pdf
- 2026 Faculty of Humanities and Social Sciences Undergraduate Handbook: https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FHSS-Undergrad-Handbook-2026.pdf
- Current Computer Science admissions page: https://www.science.unizulu.ac.za/cs/apply-now/
- Current Engineering admissions page: https://www.science.unizulu.ac.za/engineering/apply-now/

### Vaal University of Technology (VUT)
**Status: pending — 46 official 2027 programme research leads transcribed; the general APS calculator remains disabled.**

Checked against the official **2027 Undergraduate Minimum Admission Requirements** PDF on **14 December 2026**. The document publishes programme-specific subject levels and totals across Applied and Computer Sciences, Management Sciences, Human Sciences, and Engineering and Technology.

The conversion key on the brochure publishes 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7 and 90–99% = 8. It does not publish any score for 0–39% and does not explain the 100% boundary. More importantly, the explicit maximum-six-subject / Life Orientation exclusion is stated for Information Technology and its extended route. It is not safe to generalise that rule to all faculties without an explicit university-wide method.

**Implementation decision:** retain VUT as 'pending'. All 46 routes are source-linked research leads with the published programme minimums and CAPS-compatible subject requirements. The matching engine returns **review / not assessed** for every one of them; it does not compute APS totals, deficits or qualification outcomes. TVET N4 / NC(V) alternative routes in the PDF are not mapped to NSC school subjects. No qualification codes, SAQA IDs or campus locations are invented.

**Programme coverage (46 routes):**
- **Applied and Computer Sciences (8):** Analytical Chemistry; Biotechnology; Agricultural Management; Environmental Science; mainstream and extended Information Technology; Non-Destructive Testing; and Medical Laboratory Science.
- **Management Sciences (9):** Financial Information Systems; Cost and Management Accounting; Internal Auditing; Human Resource Management; Logistics and Supply Chain Management; Marketing; Retail Business Management; Sport Management; and Operations Management.
- **Human Sciences (11):** Fashion / Photography / Graphic Design / Fine Art (the combined admissions row); Food Service Management; Tourism Management; Public Relations Management; Ecotourism Management; Legal Assistance; Labour Law; Safety Management; Policing; BEd Senior Phase and FET; and Bachelor of Communication Studies.
- **Engineering and Technology (18):** nine mainstream three-year diploma streams plus nine separate four-year extended streams.

Selected examples: Mechanical Engineering has a published minimum of 24 with English, Mathematics and Physical Sciences at Level 4; the separate extended route has a minimum of 22 and Level 3 requirements. Information Technology publishes 26 for the Mathematics / Technical Mathematics route and 28 for Mathematical Literacy; the explicit six-subject and LO exclusion rule applies to those IT rows. Medical Laboratory Science is 27, with Life Sciences at Level 5. The institution notes that meeting subject minimums does not guarantee acceptance.

The live VUT how-to-apply page currently states that **2027 online applications are closed**. These source-year 2027 programme details must not be presented as proof that a current intake is open, nor should any closing date be inferred from an older PDF.

Sources (official VUT material, checked 14 December 2026):
- 2027 Undergraduate Minimum Admission Requirements: https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf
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
