# 2027 university APS verification — outstanding institutions

Checked: 13 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

## Completed in this change: University of South Africa (UNISA)

**Status: configured — source method is explicit.**

UNISA's official 2027 general-admission page states that its APS uses six recognised 20-credit subjects, excludes Life Orientation because it is a 10-credit subject, and applies the NSC achievement levels: 80–100 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; 0–29 = 1. Maximum = 42.

- General method source: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa%2Flms.xsl
- 2027 selection and capacity caveat: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027

Implementation notes:
- Added a dedicated `unisa` method; did not reuse a generic method label that could conceal institutional differences.
- Six highest eligible subjects are selected; course-required subject groups can be forced into those six when verified programme data supplies them.
- Life Orientation and Advanced Programme subjects are excluded.
- Programme-specific subject prerequisites and minimum APS thresholds remain separate. A general APS score is not an admission guarantee.
- Added regression cases for band boundaries, six-subject selection, Life Orientation exclusion and programme-required subject inclusion.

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
**Status: pending — faculty/programme scoring is not yet a single verified general method.**

Current official faculty pages show programme-specific subject baskets and totals, including Life Orientation in several health-sciences routes. The BSc pages publish APS minima and required subject points; the Medicine and Health Care Sciences pages use separate selection criteria. Do not assume one universal best-six formula or treat a faculty-specific total as the university-wide APS method.

Sources:
- https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/

### Sol Plaatje University (SPU)
**Status: pending — current programme minimums surfaced; common scoring formula not fully verified.**

The official site publishes programme information and a 2027 application page. A 2026 official prospectus search result shows programme-specific minimum APS and subject thresholds, but a current 2027 source defining the common score conversion and subject-counting method is still required. Do not treat an individual programme's minimum as the institution's scoring formula.

Sources:
- https://www.spu.ac.za/index.php/how-to-apply/
- https://www.spu.ac.za/

### University of Zululand (UNIZULU)
**Status: pending — official faculty handbook source is dated 2026 and should be reconciled with 2027 rules.**

The official Faculty of Education 2026 handbook describes six relevant NSC subjects, four prescribed/designated plus two recognised subjects, exclusion of Life Orientation, and a 1–8 scale (90–100 = 8; 80–89 = 7; continuing down to 0–29 = 1). It is a faculty handbook and not sufficient by itself to generalise the method to every faculty or the 2027 intake. Confirm the current 2027 general rules and subject designation.

Source:
- https://www.education.unizulu.ac.za/undergraduate/
- https://www.unizulu.ac.za/

### Durban University of Technology (DUT)
**Status: pending — current official application page confirms CAO route, not the complete APS algorithm.**

The current DUT 2027 application and registration information directs undergraduate applicants to CAO and points learners to DUT's programme information for requirements. The APS formula and programme-specific scoring must be sourced from the current official prospectus/CAO programme entries before coding.

Source:
- https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/
- https://www.dut.ac.za/

### Vaal University of Technology (VUT)
**Status: pending — official 2027 minimum-requirements tables found; full method and programme coverage need review.**

The official 2027 minimum-admission-requirements PDF publishes programme-specific totals, including six-subject APS examples that exclude Life Orientation, and different thresholds for Mathematics/Technical Mathematics versus Mathematical Literacy. It is a useful implementation source, but every programme's subject basket and route-specific formula needs to be transcribed and tested before enabling a general VUT calculator.

Sources:
- https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf
- https://vut.ac.za/en_gb/how-to-apply/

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
