# 2027 university APS verification — outstanding institutions

Checked: 14 December 2026  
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
**Status: pending — official general scoring table is incomplete and programme-level sources show different subject baskets.**

The current official general admissions page (checked 14 December 2026; the page does not identify a specific intake year) says faculty aggregates use the best five subjects. Its NSC matrix publishes 40–49% = 3, 50–59% = 4, 60–69% = 5, 70–79% = 6, 80–89% = 7 and 90–100% = 8. It does not publish a value for 0–39%, and it does not state a general Life Orientation rule. The page says faculty minimums are programme-specific and points applicants to the CAO handbook.

The official department pages do not establish one uniform five-subject method:
- Information and Communication Technology states a minimum of 23 points from the **best six subjects excluding Life Orientation**, including English and Mathematics or Mathematical Literacy. It also warns that final placement can use ranking and/or an entrance test.
- Accounting and Law lists a 25-point minimum and specific English, Accounting, Mathematics/Mathematical Literacy and three-additional-subject requirements; the additional subjects are explicitly excluding Life Orientation.
- Marketing lists a 25-point total, requires English plus Mathematics, Mathematical Literacy or Accounting and four other subjects, and explicitly excludes Life Orientation and subjects at achievement levels 1 or 2 from selection.

The official 2026 First-Year Prospectus repeats the 40–100% points bands and a general 25-point minimum, but it is a **2026** publication and does not fill the missing 0–39% bands or establish a universal Life Orientation rule for 2027. The 2026 prospectus therefore cannot be silently treated as a complete 2027 scoring specification.

**Implementation decision:** retain `pending`. Do not encode a generic five-subject calculator: the general page leaves the lower bands and LO treatment unresolved, while official programme pages show different subject counts and explicit programme-specific exclusions. Programme-specific admission requirements may be recorded separately only with their own source year and pathway; they do not resolve the institution-wide calculator.

Sources (official MUT pages checked 14 December 2026; source year stated where published):
- General admissions requirements and points matrix (current page; intake year not stated): https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- Official 2026 First-Year Prospectus (2026): https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf
- ICT department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/
- Accounting and Law department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-accounting-and-law/
- Marketing department admission requirements (current page; intake year not stated): https://www.mut.ac.za/faculty-of-management-sciences/department-of-marketing/
- Official application and faculty requirement information: https://www.mut.ac.za/prospective-students/apply/

### University of Fort Hare (UFH)
**Status: pending — 2027 programme requirements are transcribed, but the 2027 institution-wide score conversion is not sufficiently specified.**

Checked against current official material on **14 December 2026**:

1. The live 2027 admissions page says the online calculator uses the **National Senior Certificate seven-point scale**. Its visible calculator exposes seven subject slots: first language, second language, Mathematics, Life Orientation and three additional selections. The page does not expose the full conversion table or explain the exact APS treatment of each slot.
2. The same 2027 page publishes a general bachelor-entry baseline: English at NSC Level 4 or higher; four subjects at Level 4 or higher; one subject at Level 2 or higher; Life Orientation at Level 4 or higher; and a stated minimum APS of 26, subject to programme-specific requirements.
3. The official 2027 Undergraduate Study Guide provides programme names, ITS qualification codes, SAQA IDs, subject requirements, minimum achievement levels and APS thresholds for a range of programmes. Its Management and Commerce selection section specifically says Life Orientation is capped at Level 4 for APS calculation for that faculty. The guide does not give a complete, institution-wide score-conversion table.
4. The official **2026 General Prospectus** gives a different UFH-specific conversion: 0–29% = 0; 30–39% = 2; 40–49% = 3; 50–59% = 4; 60–69% = 5; 70–79% = 6; 80–89% = 7; and 90–100% = 8. It also states that LO is capped at 4 points for all undergraduate academic programmes. This is a 2026 source, not confirmation that the same conversion remains in force for 2027.

The 2027 page's "seven-point scale" description is therefore not enough to replace the 2026 UFH-specific 0–8 table. It is also not safe to infer that the seven visible calculator slots are a universal best-seven formula: they are fixed subject categories, and the 2027 programme guide gives faculty-specific requirements. The Management and Commerce LO cap must not be generalised to every faculty without explicit 2027 evidence.

**Programme data added separately from calculator logic:** 41 source-linked 2027 programme entries have been transcribed into `src/data/courses.ts`. They cover Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. The catalogue includes both published mainstream and extended variants where the guide lists them, including the Law ECP, Crops and Agricultural Extension routes, plus Fine Art, Library and Information Science, Music, Communication, and Philosophy/Politics/Law. The records preserve official ITS programme codes, SAQA IDs, published APS floors, explicit subject thresholds and source year. The programme guide does not map every route to a delivery campus, so no campus is inferred. The Speech Language Pathology row retains the guide's instruction to contact the faculty about availability; it is not presented as an open intake. The guide says international applicants are not eligible for UFH extended programmes; this qualification restriction is noted in the ECP entries.

**Learner-facing implementation decision:** keep the UFH university-wide APS method as `pending`. All 41 records are displayed as source-backed, unscored programme research leads. They are labelled **not assessed**; the app does not calculate an APS, compare learner marks, or report a qualify/close/miss outcome for these routes until UFH clarifies the current 2027 conversion and subject-counting rule. This avoids turning useful programme information into false eligibility guidance.

Sources (official UFH material):
- Live 2027 admissions page and APS calculator: https://www.ufh.ac.za/admission
- 2027 Undergraduate Study Guide (programme codes, SAQA IDs, APS floors and subject requirements): https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- 2026 General Prospectus, APS conversion table and LO cap: https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

### Sefako Makgatho Health Sciences University (SMU)
**Status: pending — current school pages contain different scoring conversions and faculty-specific subject baskets; they do not establish one 2027 institution-wide calculator.**

Checked against official SMU material on **14 December 2026**. The current Undergraduate Students page links the **2026/2027 Undergraduate Prospectus** and lists 2026 school calendars for Medicine, Dentistry, Pharmacy and Science and Technology; the Health Care Sciences school calendar linked there is 2025. The faculty admission pages do not consistently identify an intake year, and the university states that school admission rules may be amended after publication. Treat these as dated official research evidence, not a verified 2027 calculator specification.

The scoring evidence is not internally uniform:
- **Medicine:** the MBChB page publishes a 1–7 NSC conversion (80–100% = 7, 70–79 = 6, 60–69 = 5, 50–59 = 4, 40–49 = 3, 30–39 = 2, 0–29 = 1). MBChB's published minimum is APS 38: English, Mathematics, Physical Sciences and Life Sciences each at 6 points, an additional subject at 5, another at 4, and Life Orientation at 5. Final selection then ranks actual percentages in English, Mathematics, Physical Sciences, Life Sciences and Life Orientation, with limited places and quota/selection rules. Diagnostic Radiography is listed separately with its own APS/subject basket.
- **Dentistry:** the NSC conversion also gives 80–100% = 7 and uses a 1–7 band table. BDS publishes APS 37 with English 5, Mathematics/Physical Sciences/Life Sciences 6 each, additional subjects at 5 and 4, and Life Orientation 5. Final ranking uses the four core subjects; Life Orientation is used as a tie-breaker. Dental Therapy and Oral Hygiene have separate totals and selection criteria. Oral Hygiene publishes APS 28 with Mathematics and APS 31 with Mathematical Literacy, plus a distinct Mathematics Literacy point requirement.
- **Pharmacy:** the BPharm admission page labels the qualification **BPRA01**, publishes minimum total 32, and gives five points each for English, Mathematics, Physical Sciences and Life Sciences, four for Life Orientation and four for each of two additional subjects. Its NSC conversion lists only 50–100% (50–59 = 4, 60–69 = 5, 70–79 = 6, 80–89 = 7, 90–100 = 8); it does not publish 0–49% bands. The separate Pharmacy programme page identifies **BPHA01**, so the programme code is deliberately left blank in the structured record until SMU resolves the mismatch. The Medicine scale must not be substituted for Pharmacy.
- **Health Care Sciences:** the admissions page gives programme-specific subject baskets, usually including Life Orientation. Dietetics is APS 25; Nursing and Midwifery is APS 25 or a combined score of 16 on its first four subjects; Occupational Therapy is APS 25; Physiotherapy is APS 28; Speech Language Pathology and Audiology are APS 25. The separate Health Care Sciences programme page gives Nursing and Midwifery an alternative **21-point** NSC construction (any two of Mathematics, Physical Sciences and Life Sciences; English; three additional subjects) plus computer literacy at NQF Level 3. The admissions page and programme page therefore disagree on the Nursing entry construction; that record stays review-only rather than choosing one rule.
- **Science and Technology:** normal BSc admission requires an NSC bachelor endorsement and APS 25, with English 4, Mathematics 5, Life Sciences 4, Physical Sciences 4 and any two other NSC subjects at 4 each. Subject-stream selection then requires the relevant stream subject at 5. The BSc Extended Curriculum Programme requires a bachelor endorsement, APS 24, English/Mathematics/Life Sciences/Physical Sciences at 4 each and any two other NSC subjects at 4; the ECP is described as four years.

**Programme data added separately from calculator logic:** 19 source-linked SMU programme leads have been added across Medicine, Dentistry, Pharmacy, Health Care Sciences, and Science and Technology. They retain the published programme name, subject basket, published programme minimum, available official code, source URL and 2026 evidence year. The MBChB ECP (BMCA01) is listed on the official Medicine programme page, but the live admission page does not publish a separate current NSC entry threshold for that ECP; it is therefore not given an inferred minimum or shown as a scored route. Where the programme code is conflicted or absent, it is left blank. No campus or intake availability is inferred.

**Learner-facing implementation decision:** retain SMU's university-wide APS method as `pending`. All 19 records are source-backed research leads marked **not assessed**. The app does not calculate an SMU APS, compare marks, or issue qualify/close/miss results for them. The current evidence supports programme discovery, but it is not enough to build a single common 2027 scoring engine.

Sources (official SMU material checked 14 December 2026):
- Undergraduate Students page and 2026/2027 prospectus link: https://www.smu.ac.za/students/apply/undergraduate-students/
- Medicine admission requirements: https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- Medicine undergraduate programme list (BMC01, BDR01, BMCA01): https://www.smu.ac.za/schools/medicine/school-of-medicine-undergraduate-programmes/
- Dentistry admission requirements: https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
- Dentistry programme list: https://www.smu.ac.za/schools/oral-health-sciences/school-of-oral-health-academic-programmes/
- Pharmacy admission requirements (BPRA01): https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
- Pharmacy programme list (BPHA01): https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
- Health Care Sciences admission requirements: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- Health Care Sciences programme list (including Nursing and Midwifery): https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/
- Science and Technology admission requirements: https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- Science and Technology programme list: https://www.smu.ac.za/schools/science-and-technology/school-of-science-and-technology-undergraduate-programmes/

### Sol Plaatje University (SPU)
**Status: pending — the latest located undergraduate scoring guide is for 2026, not the 2027 intake.**

The current official application page states that undergraduate and postgraduate applications for the **2027 academic year** were open until **31 October 2026**. That deadline has passed as at this register's 14 December 2026 review. The university's prospectus page still links the latest located undergraduate guide as the **2026 Undergraduate Prospectus**; the page does not provide a confirmed 2027 undergraduate prospectus.

The 2026 prospectus publishes a distinctive weighted system: an eight-point NSC conversion (90–100% = 8, 80–89% = 7, descending to 0–29% = 1), additional points for Mathematics and the Home Language, and a separate Life Orientation points column. This is not a plain six-best-subject APS. It must not be carried forward to 2027 without a current source confirming the same subject slots, bonus rules, and programme-specific exceptions.

**Implementation decision:** keep SPU pending. The 2026 conversion is retained as historical research only; no 2027 score is calculated and no live application availability is implied.

Sources (official SPU pages, reviewed 14 December 2026):
- 2027 application page and deadline: https://www.spu.ac.za/index.php/how-to-apply/
- Prospectus index showing the latest undergraduate prospectus as 2026: https://www.spu.ac.za/index.php/prospectus-2026/
- 2026 Undergraduate Prospectus, admission scoring table: https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf

### University of Zululand (UNIZULU)
**Status: pending — explicit 2026 Faculty of Education scoring rules found, but not a verified 2027 university-wide method.**

The official **2026 Faculty of Education Undergraduate Handbook** explicitly states that its APS uses six relevant NSC subjects: four prescribed/designated subjects and two recognised NSC subjects. Life Orientation is excluded. Its table publishes the following conversion: 90–100% = 8; 80–89% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; and 0–29% = 1. It also requires a Level 4 pass in two languages, including the language of teaching and learning at Home or First Additional Language level.

The official 2026 undergraduate brochure gives faculty-specific programme minimum points and subject requirements, and explicitly warns that meeting minimums makes an applicant eligible for selection but does not guarantee acceptance. It is dated for 2026 entry (the brochure lists an October 2025 closing date). These 2026 materials do not establish that the same designated-subject rules and table apply unchanged across all faculties for 2027. The Faculty of Education handbook must not be generalised to the whole university without confirmation.

**Implementation decision:** retain UNIZULU as pending. Do not calculate a general score or an eligibility result until the current 2027 general rules and faculty-specific subject designations are verified.

Sources (official UNIZULU publications):
- 2026 Faculty of Education Undergraduate Handbook: https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf
- 2026 Undergraduate Programmes brochure: https://www.unizulu.ac.za/wp-content/uploads/2025/02/2026-Brochure-for-undergraduate.pdf

### Durban University of Technology (DUT)
**Status: pending — 15 source-linked 2027 faculty programme leads transcribed; the institutional APS/AP scoring method remains unverified.**

The official DUT 2027 application information routes undergraduate applications through the Central Applications Office (CAO) and gives **30 September 2026** as the general closing date, with programmes able to set earlier or different faculty-level deadlines. The current 2027 programme announcement links two faculty-specific extension notices that must be kept distinct:

- **Faculty of Applied Sciences:** the official extension flyer lists seven programmes and gives **31 October 2026** as the closing date. This deadline has passed as at 14 December 2026.
- **Faculty of Engineering and the Built Environment:** the official ECP notice lists eight extended-curriculum routes and gives **31 December 2026** as the closing date. This deadline has not yet passed as at 14 December 2026. Do not state that every DUT 2027 programme application is closed.

The seven Applied Sciences records are:
- **Bachelor of Applied Science in Biotechnology** (CAO `DU-D-BBT`): published 28 points; English, Mathematics, Physical Sciences and Life Sciences at NSC Level 4, plus one additional 20-credit subject at Level 4.
- **Bachelor of Applied Science in Food Science and Technology** (CAO `DU-D-BFS`): published 28 points; English, Mathematics and Physical Sciences at Level 4, plus one Level 4 additional subject. The flyer includes Life Science but does not visibly state its level; no requirement level is inferred.
- **Bachelor of Applied Science in Industrial Chemistry** (CAO `DU-D-BSY`): no numeric APS total in the notice; NSC degree entry; English, Mathematics and Physical Sciences at Level 4; plus two Level 4 additional 20-credit subjects, with no more than one language.
- **Bachelor of Applied Science in Sport Science and Management** (CAO `DU-D-SSM`): published 28 points; English and Mathematics at Level 4; one of Physical Sciences, Life Sciences or Sport Science at Level 4; plus three Level 4 additional 20-credit subjects, with no more than one language. Sport Science is not currently a separate selectable CAPS subject in Bokamoso, so that alternative cannot be validated by the subject picker.
- **Bachelor of Applied Science in Textile Science** (CAO `DU-D-ATT`): no numeric APS total in the notice; English, Mathematics and Physical Sciences at Level 4; plus two Level 4 additional 20-credit subjects, with no more than one language.
- **Diploma in Nautical Studies (Sea Going)** (CAO `DU-D-NS3`): no numeric APS total in the notice; NSC diploma entry; English, Mathematics and Physical Sciences at Level 4; plus two Level 3 additional 20-credit subjects, with no more than one language.
- **Diploma in Sustainable Horticulture and Landscaping** (CAO `DU-D-SHL`): no numeric APS total in the notice; NSC diploma entry; English at Level 4; Mathematics at Level 3 or Mathematical Literacy at Level 4; Life Science at Level 4; plus two Level 3 additional 20-credit subjects, with no more than one language.

The eight Engineering and Built Environment records are separate ECP routes:
- **Bachelor of the Built Environment in Architecture (ECP)** (CAO `DU-D-BXA`): NSC degree entry; English, Mathematics and Technical Mathematics at Level 4 and three additional recognised 20-credit subjects at Level 4. The flyer lists both Mathematics and Technical Mathematics without making the alternative relationship explicit; confirm whether both are required.
- **BEngTech Chemical Engineering (ECP)** (CAO `DU-D-BXC`): NSC degree entry; English Level 4; Mathematics or Technical Mathematics Level 4; Physical Sciences or Technical Sciences Level 5; two additional recognised 20-credit subjects at Level 4.
- **BEngTech Civil Engineering (ECP)** (CAO `DU-D-BXV`): same core engineering subject levels as the Chemical ECP, plus three additional recognised subjects at Level 4.
- **BEngTech Electronic Engineering (ECP)** (CAO `DU-D-BXE`): same core engineering subject levels as the Chemical ECP, plus two additional recognised subjects at Level 4.
- **BEngTech Industrial Engineering (ECP)** (CAO `DU-D-BXI`): NSC degree entry; English, Mathematics and Physical Sciences at Level 4; three additional recognised 20-credit subjects at Level 4, excluding any additional official language.
- **BEngTech Mechanical Engineering (ECP)** (CAO `DU-D-BXM`): NSC degree entry; English Level 4; Mathematics or Technical Mathematics Level 4; Physical Sciences or Technical Sciences Level 5; two additional recognised subjects at Level 4.
- **BEngTech Power Engineering (ECP)** (CAO `DU-D-BXP`): same core engineering alternatives as Mechanical ECP, plus three additional recognised subjects at Level 4, excluding any additional official language.
- **Bachelor of the Built Environment in Construction Studies (ECP)** (CAO `DU-D-BXN`): NSC degree entry; English Level 4; Mathematics or Technical Mathematics Level 4; Physical Sciences or Technical Sciences Level 5; three additional recognised subjects at Level 4.

**Implementation decision:** retain DUT's institution method as `pending`. The seven Applied Sciences entries preserve the numeric 28-point minima only where the flyer states them. The remaining eight ECP entries have no numeric APS in the published notice; they are labelled “NSC degree entry and published subject levels; no numeric APS total stated” rather than receiving an invented zero- or guessed-score calculation. All 15 records are shown as **review / not assessed**, with no APS total, points deficit, qualify or miss status. Faculty additional-subject limits (including no more than one language) are preserved in source notes; the app's standard subject-group matching does not claim a final CAO points calculation. Dates are recorded as the exact published faculty deadlines, not a live capacity or offer-status feed.

Sources (official DUT pages and faculty notices reviewed 14 December 2026):
- 2027 Application and Registration Information: https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/
- DUT 2027 programme announcement: https://www.dut.ac.za/2027-programmes-open-for-applications/
- Faculty of Applied Sciences 2027 CAO extended applications flyer: https://www.dut.ac.za/wp-content/uploads/2026/10/FAS-CAO-EXTENDED-APPLICATIONS-ADVERT.pdf
- Faculty of Engineering and the Built Environment 2027 ECP CAO extended applications flyer: https://www.dut.ac.za/wp-content/uploads/2026/10/FEBE-CAO-EXTENDED-APPLICATIONS.pdf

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
