# Application Schema Research Log

**Checked:** 12 December 2026  
**Purpose:** Record official-source evidence before any institution-specific application schema is added to the production registry.  
**Rule:** This log is research evidence, not a live application form. A source is not enough to mark a schema verified unless it supports the exact institution, programme, intake year, required fields and required documents.

## 1. University of Cape Town — 2027 undergraduate applications

**Institution ID:** `uct`  
**Intake:** 2027  
**Research status:** `needs_review` — official process documented, but no programme-specific application schema has been added.

Official sources:
- 2027 Directions for Undergraduate Applicants: https://www.researchoffice.uct.ac.za/sites/default/files/media/documents/ug-directions-for-applicants-2027.pdf
- Application forms and applicant guidance: https://www.uct.ac.za/students/applications-apply/forms
- Application procedure: https://www.onlinestudent.uct.ac.za/students/applications-apply-undergraduate-qualifications/application-procedure
- Application FAQ: https://uct.ac.za/students/prospective-students-faqs/applications-admissions-faq

Evidence recorded:
- UCT directs undergraduate applicants to its online application service and says a working email address is needed. The 2027 directions also state that the email address should not be shared with another UCT applicant.
- The 2027 guide allows applicants to select up to two programmes.
- Applicants currently at school must include their latest results, including final Grade 11 and interim Grade 12 results.
- Applicants currently or previously registered at another tertiary institution must include their latest transcript; translation requirements apply where the transcript is not in English.
- Applicants who have left school must include certified final school results.
- The guide describes programme-specific supplementary requirements, including portfolios for certain programmes and NBT requirements for defined applicant/programme groups.
- UCT's published 2027 undergraduate closing date was 31 July 2026. As at this research check, that date has passed.

Why no schema was added:
- The guide does not establish one universal required-field list for every applicant category and programme.
- Required supporting material varies by applicant history and programme.
- The 2027 application window has closed; do not display it as currently open.
- A programme-specific schema needs the relevant prospectus section and application portal form details to be mapped and reviewed.

## 2. Waterberg TVET College — online application process

**Institution ID:** `waterberg-tvet-college`  
**Intake:** Not established from the official page reviewed  
**Research status:** `needs_review` — useful college-level process evidence, but no exact programme/intake schema.

Official source:
- College application instructions: https://waterbergcollege.co.za/applications.php/courses.php

Evidence recorded:
- The college says first-time applicants should have certified digital PDF copies of the applicable Grade 10/11/12 certificate, statement of results or latest school report, an ID document, and proof of residence ready for upload when requested.
- The college describes three stages: career-guidance exploration, placement assessment (literacy, numeracy and course selection), and completion of the online application.
- The page says all application sections must be completed and the requested certified documents uploaded; incomplete applications cannot be processed.
- The college states that it does not charge administration or registration fees.
- The college says applicants are notified after the closing date and can track progress through their portal.
- The official page does not establish a current intake opening/closing date in the reviewed content.

Why no schema was added:
- The page does not identify a specific programme and intake year for these requirements.
- The exact online form fields are not listed in the public instructions.
- Document applicability is conditional (first-time applicants; “whichever is applicable”), so the app must not present the list as universal for every applicant.
- Portal account credentials must never be collected in BOKAMOSO.


## 3. UCT 2027 programme-level verification — NSC applicants

**Institution ID:** `uct`  
**Effective academic year:** 2027  
**Research status:** Academic selection rules verified from the official 2027 Undergraduate Prospectus; the application-form schema remains `needs_review`.

Official sources:
- 2027 Undergraduate Prospectus (full prospectus): https://www.its.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf
- UCT Engineering & the Built Environment entrance requirements: https://ebe.uct.ac.za/apply-ebe/entrance-requirements
- UCT Health Sciences eligibility and process: https://health.uct.ac.za/home/undergraduates/prospective-students/admissions/undergraduate-eligibility-and-process
- UCT application process: https://www.uct.ac.za/students/applications-apply-undergraduate-qualifications/application-procedure

### Confirmed programme selection criteria

The prospectus makes clear that UCT does not use one simple APS threshold across all faculties. FPS and WPS are selection scores; WPS applies the applicant's disadvantage factor to FPS. For Health Sciences, the FPS includes the NBT score. The following are NSC applicant criteria:

| Existing BOKAMOSO programme | 2027 official criteria found | Engineering decision |
|---|---|---|
| `uct-mbchb` | Sub-minimum APS 450; Mathematics 70%, Physical Sciences 70%, English 65%, next three best subjects 70% excluding LO. Band A: 810 FPS + Proficient AL/QL/Maths NBT; Band B: 807 WPS + Intermediate or above; Band C (targeted SA redress categories): 644 FPS + Intermediate or above. | Do not calculate eligibility using the generic UCT APS alone. |
| `uct-bsceng` (currently grouped) | Civil: Band A 500 FPS / Band B 480 WPS / Band C 420 FPS; Mathematics 80%, Physical Sciences 70%. Electrical, Electrical & Computer, Mechatronics: same score bands but Physical Sciences 75%. Other engineering disciplines have their own prospectus entries. | Existing grouping is not a safe single programme. Must split by exact qualification and model FPS/WPS. |
| `uct-geomatics` | Band A 450 FPS with Mathematics 75% and Physical Sciences 70%; Band B 420 WPS with Mathematics 65% and Physical Sciences 60%; Band C 390 FPS with Mathematics 65% and Physical Sciences 60%. NBTs required. | Band-dependent thresholds cannot be reduced to one simple APS check. |
| `uct-bas` | Band A 450 FPS, Maths 50%, English 50%, portfolio score 75%; Band B 408 WPS, Maths 50%, English 50%, portfolio score 68%; Band C 348 FPS, Maths 50%, English 50%, portfolio score 50%. NBTs required. | Portfolio and selection bands require dedicated fields and logic. 2027 portfolio deadline was 31 July 2026. |
| `uct-construction` | Band A 450 FPS, Maths 65%, Physical Sciences 60%; Band B 420 WPS, Maths 65%, Physical Sciences 55%; Band C 390 FPS, Maths 65%, Physical Sciences 55%. NBTs required. | Needs FPS/WPS band-aware matching. |
| `uct-property` | Band A 450 FPS, Maths 65%; Band B 420 WPS, Maths 65%; Band C 390 FPS, Maths 65%. NBTs required. | Needs FPS/WPS and NBT modelling. |

**Important:** The 2027 prospectus describes minimum criteria and selection bands; meeting a listed minimum does not guarantee an offer. UCT's 2027 undergraduate application deadline was 31 July 2026, so this is historical cycle evidence as at 6 December 2026, not a currently open application window.

### Code safeguards applied

- Marked the existing MBChB, broad Engineering, Geomatics, Architectural Studies, Construction Studies and Property Studies entries as `needsVerification` so they remain in the incomplete/verification-needed state instead of generating a false eligibility claim.
- Replaced the known incorrect generic MBChB and EBE subject thresholds with source-backed notes and criteria where safely representable.
- Removed misleading single-band subject thresholds from broad or band-dependent EBE entries where they would imply a universal rule.
- Updated result cards so a programme marked `needsVerification` no longer displays a misleading single "needs APS" figure; it instead says the programme-specific selection method is not yet modelled.


### Additional Health Sciences programmes checked

The same official prospectus also shows that UCT Health Sciences uses programme-specific subject thresholds, sub-minimum APS values, NBT bands and FPS/WPS selection scores:

| Programme | Sub-minimum APS | NSC subject thresholds | Band A | Band B | Band C FPS (redress categories 1/2/3&4) |
|---|---:|---|---:|---:|---|
| Physiotherapy | 360 | Maths 60%; Physical or Life Sciences 65%; English 65%; next three best 60% excluding LO | 730 FPS | 797 WPS | 580 / 610 / 680 |
| Occupational Therapy | 340 | Maths 60% or Maths Literacy 70%; Physical or Life Sciences 65%; English 65%; next three best 60% excluding LO | 730 FPS | 782 WPS | 565 / 580 / 670 |
| Audiology | 340 | Maths 60% or Maths Literacy 70%; Physical or Life Sciences 65%; English 65%; next three best 60% excluding LO | 720 FPS | 710 WPS | 550 / 565 / 610 |
| Speech-Language Pathology | 340 | Maths 60% or Maths Literacy 70%; Physical or Life Sciences 65%; English 65%; next three best 60% excluding LO | 715 FPS | 670 WPS | 510 / 515 / 600 |

For these programmes, NBT performance and Mathematical Literacy exceptions/individual consideration also apply as specified in the prospectus. The simple generic APS matcher cannot safely represent these conditions.

The existing BOKAMOSO records `uct-physio`, `uct-ot`, `uct-audiology` and `uct-slp` have therefore also been marked `needsVerification`, with the old generic thresholds removed from eligibility matching. Their result cards now identify that the programme-specific selection method is not modelled rather than presenting a misleading single APS threshold.

### Why no UCT application schema is marked verified

The prospectus verifies academic criteria, not the complete dynamic set of online form fields for each applicant category. The application procedure and applicant status affect supporting documents and subsequent steps. Until the current online form's exact fields and conditional document rules can be authoritatively mapped, do not add a UCT record to `VERIFIED_APPLICATION_SCHEMAS`. Do not collect applicant identity numbers, passwords, payment details or private documents in BOKAMOSO's local notes.


## 4. Waterberg TVET College — campus and programme directory verification

**Institution ID:** `waterberg-tvet-college`  
**Directory status:** Official website and four delivery sites verified from current college pages.  
**Application schema status:** `needs_review`; no exact programme/intake form schema is verified.

Official sources:
- College study materials and delivery-site programme lists: https://www.waterbergcollege.co.za/study_materials.php
- Business Studies Centre: https://www.waterbergcollege.co.za/business_studies.php
- IT and Computer Science Centre: https://www.waterbergcollege.co.za/it_centre.php/business_studies.php
- Engineering and Skills Training Centre: https://waterbergcollege.co.za/study_materials.php/engineering.php
- College application instructions: https://waterbergcollege.co.za/applications.php/courses.php
- College FAQ (programme and entry guidance): https://waterbergcollege.co.za/faq.php/business_studies.php

Delivery sites confirmed on the college's official pages:
1. Business Studies Centre (Mahwelereng)
2. IT and Computer Science Centre (Mahwelereng)
3. Engineering and Skills Training Centre (Lebowakgomo)
4. Thabazimbi Campus (Regorogile, Thabazimbi)

Programme catalogue evidence:
- The official study-materials page lists NC(V) and Report 191/NATED offerings across the delivery sites.
- Listed NC(V) programme families include Hospitality, Information Technology and Computer Science, Primary Agriculture, Tourism, Finance, Economics and Accounting, Office Administration, Primary Health, Safety in Society, Civil Engineering and Building Construction, Electrical Infrastructure Construction, Engineering and Related Design, and Education and Development.
- The college FAQ describes the application choice process and programme entry routes, but the reviewed FAQ is not clearly dated to a current intake. Its dates and score thresholds are therefore not treated as current verified requirements.

Implementation:
- Added the official Waterberg website to the TVET directory record.
- Added the four official delivery-site names with source URLs and verification date.
- Marked the Waterberg directory record as verified for directory purposes. This does not imply that every programme, intake, campus offering or admission requirement has been verified.
- No Waterberg programme application schema was added. Programme availability and exact entry requirements must be rechecked for the target intake before being used to drive an application form.

## Implementation decision

Neither research record is currently eligible for `VERIFIED_APPLICATION_SCHEMAS`. Keep both out of the registry until exact programme/intake requirements and form fields are confirmed from current official material. The learner workspace must continue to show the verification warning and keep submission review locked.

## Next verification tasks

1. Select one UCT programme already represented in BOKAMOSO and inspect its matching 2027 prospectus section, including any portfolio/NBT/subject-specific requirements.
2. Identify one Waterberg programme and intake with a currently published official prospectus or application notice.
3. Record each source's title, URL, relevant page/section, effective intake year and date checked.
4. Confirm exact field names and conditional document rules before creating a schema entry.
5. Keep any portal credentials, identity numbers, payment information and document contents outside local planning notes and the schema registry.


## 5. UCT 2027 faculty score calculation — official NSC method

**Institution ID:** `uct`  
**Effective academic year:** 2027  
**Research status:** Faculty score formulas verified from the official UCT 2027 Undergraduate Prospectus, page 17 and the admissions score guidance. The formulas below are implemented as a calculation foundation; programme-specific eligibility remains separate.

Official sources:
- 2027 Undergraduate Prospectus, points-score examples (page 17): https://www.its.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf
- UCT NSC requirements and score guidance: https://uct.ac.za/students/applications-admission-requirements/national-senior-certificate-requirements
- UCT disadvantage factor calculator: https://publicaccess.uct.ac.za/psc/public/EMPLOYEE/SA/c/UCT_PUBLIC_MENU.UCT_SS_DISADVANTAG.GBL

Verified formula:
- Commerce, Engineering & the Built Environment, Humanities and Law: FPS = APS, maximum 600.
- Faculty of Science: FPS = APS + Mathematics percentage + Physical Sciences percentage, maximum 800. The prospectus allows IT or Life Sciences alternatives only for certain majors where specified; the current helper does not yet model those exceptions.
- Health Sciences: FPS = APS + NBT Academic Literacy + NBT Quantitative Literacy + NBT Mathematics percentages, maximum 900. All three NBT component results are required for a complete Health Sciences FPS.
- WPS = FPS + (FPS × disadvantage factor). The published factor range is 0–10% for non-Health programmes and 0–20% for Health Sciences. BOKAMOSO must use a factor officially determined by UCT; it must not estimate one from learner profile information.

Official prospectus examples used as calculation checks:
- General faculty: APS 463 and a 10% factor gives WPS 509 after rounding.
- Health Sciences: APS 463 plus NBT results 55, 60 and 50 gives FPS 628; a 20% factor gives WPS 754 after rounding.
- Science: APS 463 plus Mathematics 84 and Physical Sciences 86 gives FPS 633.

Implementation in `src/lib/uct-scoring.ts`:
- Adds typed faculty identifiers, optional NBT component scores and optional official disadvantage factor.
- Returns the base APS, faculty FPS (when inputs are complete), WPS (only when an official factor is supplied), score maximum and explanatory notes.
- Does not infer the disadvantage factor or determine redress category.
- Does not determine programme-specific eligibility, NBT proficiency, portfolio outcomes or offers. Existing UCT programme entries stay `needsVerification` and the helper is not yet connected to result cards.

The UCT disadvantage factor is based on information about the applicant's school and family and is determined through UCT's process. BOKAMOSO should not collect or infer this sensitive contextual information merely to produce a preliminary score. A learner may enter the factor only if they already have an official result and choose to use it.

## 4. Waterberg TVET College — campus-linked programme catalogue

**Institution ID:** `waterberg-tvet-college`  
**Source checked:** 6 December 2026  
**Research status:** `officially_listed` — the college's official Study Materials page groups NC(V) and NATED course levels beneath four training-centre headings.

Official source:
- Study Materials / programme list: https://www.waterbergcollege.co.za/study_materials.php
- College FAQ and general entry guidance: https://www.waterbergcollege.co.za/faq.php
- Engineering and Skills Training Centre description: https://waterbergcollege.co.za/engineering.php/index.php

### Catalogue records added

The new `src/data/tvet-programmes.ts` file contains 64 campus-linked level listings under the four official centre records already represented in `src/data/tvet.ts`:

- IT and Computer Science Centre (Mahwelereng)
- Business Studies Centre (Mahwelereng)
- Engineering and Skills Training Centre (Lebowakgomo)
- Thabazimbi Campus (Regorogile)

The listed NC(V) families include Hospitality, Information Technology and Computer Science, Primary Agriculture, Tourism, Finance, Economics and Accounting, Office Administration, Primary Health, Safety in Society, Civil Engineering and Building Construction, Electrical Infrastructure Construction, Engineering and Related Design, and Education and Development. The listed NATED families include Tourism, Business Management, Management Assistant, Civil Engineering and Millwright.

### Important limits

- These records represent courses and levels displayed on the college's official Study Materials page when checked. They do not prove that every level is open for the next intake.
- Each record is deliberately marked `intakeStatus: 'not_confirmed'`.
- The page does not supply a complete programme-specific admission schema for every listed level. No universal APS threshold or subject requirement has been inferred.
- Waterberg's FAQ contains general entry guidance for broad study categories, but those statements are not automatically attached to every course-level record. Programme-specific eligibility must remain pending until the exact requirement is sourced.
- Current application dates and campus-level intake availability must be checked with the college for the relevant cycle.

### Validation

- Added `TvetProgrammeListing` as a separate data type from university admission requirements.
- Added `scripts/validate-tvet-programmes.mjs` to check unique programme IDs, valid campus references, HTTPS source URLs, qualification levels and the unconfirmed-intake safeguard.
- Updated `npm run validate:data` so GitHub Actions runs both the 26-university/50-college directory validator and the TVET programme validator.

## 5. Waterberg TVET College — admission guidance research

**Official FAQ page:** https://waterbergcollege.co.za/faq.php/courses.php  
**Research date:** 6 December 2026  
**Research classification:** `needs_review` for programme-level matching

The college FAQ publishes the following broad guidance:

- Engineering N1: Grade 12 with Mathematics and Physical Science.
- Engineering NC(V): Grade 9, 10, 11 or 12 with Mathematics and Physical Science.
- Business Studies N4: Grade 12.
- The same FAQ also lists minimum APS values in a compressed paragraph: 22 for Engineering Studies N1, 26 for NC(V) Engineering Studies, 22 for Business Studies N4 and 26 for NC(V) Business Studies.
- The FAQ says learners may select two study choices for NC(V) or Report 191 NATED.
- It describes NC(V) as Levels 2–4 and says NATED programmes are available across several fields.

### Why these rules are not yet attached to every programme

The FAQ does not provide a clean course-by-course table linking each subject/APS threshold to every exact programme and level in the Study Materials catalogue. Its wording combines grade-level and APS guidance, so automatically applying the APS values to all courses could incorrectly screen out or qualify a learner.

Therefore:
- Do not treat these broad statements as universal admission rules for all 64 catalogue listings.
- Do not use the FAQ's generic APS values as a substitute for programme-specific prospectus evidence.
- Keep programme eligibility at `needs_review` until the college confirms the exact course, level, campus, academic year and entry criteria.
- Recheck application opening/closing dates for each intake. The FAQ's general NC(V) dates are not a confirmed current intake calendar.

### Other official evidence

- The official Study Materials page groups the listed courses beneath the four delivery-centre headings: https://waterbergcollege.co.za/study_materials.php
- The official FAQ confirms that course availability differs by campus and depends on space availability when changing campuses.
- The college's published admission-examination requirements PDF concerns assessment/examination progression; it must not be mistaken for the entry requirements to enrol in each programme: https://www.waterbergcollege.co.za/documents/general/admission_requirements.pdf

**Decision:** Store the broad FAQ guidance as research evidence only. Do not yet use it for automated eligibility decisions.


## Capricorn TVET College — programme catalogue evidence (6 December 2026)

**Primary source:** [Capricorn TVET College 2025/2026 Prospectus](https://capricorncollege.edu.za/wp-content/uploads/2025/04/2025-2026-Capricorn-TVET-Prospectus.pdf)

The official prospectus identifies four delivery sites and provides programme-by-campus tables. The catalogue implementation transcribes NC(V) programme listings at Levels 2–4 and NATED/Report 191 listings at N4–N6 only where the prospectus names a campus. It excludes entries explicitly marked discontinued, including Marketing at Polokwane and Educare N4–N6 at Seshego.

The prospectus describes NC(V) Level 2 access using a Grade 11 year-end report/Grade 12 certificate or other specified routes, with Grade 9/10 considered only exceptionally. It describes NATED engineering admission separately from business/general programmes. These general notes are not yet encoded as automatic programme eligibility rules because the catalogue data model currently records programme listings, not the full entry-condition logic.

**Freshness limitation:** This is the 2025/2026 prospectus. It is historical evidence of what the college officially listed in that edition, not proof of what is accepting applications in December 2026 or for the 2027 cycle. All Capricorn records therefore retain `intakeStatus: not_confirmed`. Learners must check the current college prospectus or contact the college before making decisions.

**Campus cross-check:** The DHET TVET college directory identifies Capricorn TVET College and lists Polokwane, Senwabarwana and Seshego contact points. The college prospectus also identifies Ramokgopa and maps programmes to that campus; the four campus records therefore cite the college prospectus as their primary campus evidence.

**Not yet verified:** Current 2027 programme availability, current campus-by-campus intake, current application dates, programme-specific capacity and current fees.

## 4. Lephalale TVET College — directory and programme evidence

**Institution ID:** `lephalale-tvet-college`  
**Directory status:** `verified`  
**Programme/intake status:** `needs_review`; no programme listings added to the structured catalogue yet.

Official sources reviewed:
- DHET college directory: https://www.dhet.gov.za/SitePages/L.aspx
- College website: https://leptvetcol.edu.za/
- College-published NC(V)/NATED overview: https://leptvetcol.edu.za/uploads/Documents/DIFFERENCE%20BETWEEN%20NATED%20%26%20NCV.pdf
- College-published National N Diploma guidance: https://leptvetcol.edu.za/uploads/APPLICATION%20NATIONAL%20DIPLOMA.pdf

Evidence recorded:
- DHET lists Lephalale TVET College and identifies Lephalale and Modimolle as campus locations. The college's website is linked from the DHET directory.
- The college-published NC(V)/NATED overview names NC(V) offerings including Electrical Infrastructure Construction, Engineering and Related Design, Office Administration and Hospitality. It also names NATED areas including Marketing Management, Financial Management, Management Assistant, Human Resource Management, Educare, Electrical Engineering and Mechanical Engineering.
- The college-published National N Diploma document describes national qualification and diploma processes and a broad range of specialisation areas. It is not a current programme prospectus and does not establish which courses are open at which campus for a specific intake.
- The college's 2026 intake notice (published through its official social-media account) identifies a limited set of Level 2 NC(V) offerings and N4 engineering study at named campuses. This is historical evidence only and is not treated as a 2027 intake confirmation.

Why no programme records were added:
- The official programme overview does not map all named offerings to Lephalale versus Modimolle.
- The historical 2026 notice does not prove current availability or a 2027 intake.
- Third-party course directories conflict on programme names, delivery sites and whether additional occupational offerings are available.
- BOKAMOSO requires a defensible campus-specific source and retains `intakeStatus: not_confirmed`; no campus/programme combination is inferred.

Next evidence needed: a current official prospectus or programme schedule that maps each programme and level to a campus and intake year.

## 5. Letaba TVET College — directory and programme evidence

**Institution ID:** `letaba-tvet-college`  
**Directory status:** `verified`  
**Programme/intake status:** `needs_review`; no campus-specific programme listings added yet.

Official sources:
- College About Us page: https://www.letcol.co.za/ABOUT_US
- College homepage and campus contacts: https://www.letcol.co.za/
- DHET 2026 occupational qualification list: https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf

Evidence recorded:
- The college confirms four campuses: Giyani, Maake, Modjadji and Tzaneen; the central office shares premises with Tzaneen Campus.
- The college describes NC(V), Report 191/NATED and occupational programme activity. It identifies Farming Management at Maake and Mechanical Engineering at Giyani as programmes introduced in 2021; these historical statements are not sufficient to establish current intake availability.
- DHET's 2026 occupational list includes Letaba among participating colleges for selected qualifications, including Occupational Certificate: Bricklayer. The national list does not identify the Letaba delivery campus or a specific current application window.

Why no programme records were added:
- The public college overview does not provide a complete current programme-to-campus matrix.
- Historical campus examples and national occupational-participation lists do not establish 2027 availability.
- Third-party course lists are not used as substitutes for a current official campus schedule.

Next evidence needed: a current official prospectus or campus programme schedule identifying each qualification, level, delivery campus and intake year.


## 6. Mopani South East TVET College — directory and 2026/2027 catalogue (6 December 2026)

**Institution ID:** `mopani-south-east-tvet-college`  
**Directory status:** `verified`  
**Programme evidence:** 51 campus-linked NC(V) and NATED level listings transcribed from the college's official 2026/2027 prospectus. Intake remains `not_confirmed`.

**Primary official source:** [Mopani TVET College 2026/2027 Prospectus](https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf)  
**Official website:** https://mopanicollege.edu.za/

The prospectus identifies four programme delivery sites:
- Phalaborwa Campus — NC(V) Business Studies and NATED business programmes.
- Sir Val Duncan Campus — NC(V), NATED Engineering Studies and occupational engineering programmes.
- Mošate Hotel School — occupational hospitality programmes.
- Hoedspruit Satellite Centre — occupational hospitality programmes.

The catalogue currently transcribes:
- 15 Phalaborwa NC(V) programme-level listings (five programmes, Levels 2–4).
- 12 Phalaborwa NATED listings (six business programmes, N5–N6).
- 15 Sir Val Duncan NC(V) listings (five programmes, Levels 2–4).
- 9 Sir Val Duncan NATED Engineering listings (three programmes, N4–N6).

**Important prospectus qualification:** The college prospectus states that Business Studies N4 is being phased out and is not offered to new students in 2026; the catalogue therefore records only N5–N6 for the six business programmes. The prospectus documents engineering N4–N6 progression separately. These records show what the 2026/2027 prospectus lists, not a confirmed live intake or remaining seat availability.

**Occupational catalogue extension:** Extended `TvetProgrammeListing` to support `OCCUPATIONAL` records with explicit NQF levels, and updated the validator accordingly. Added 20 campus-specific occupational qualification listings: six Phalaborwa, ten Sir Val Duncan, two Mošate Hotel School and two Hoedspruit. Levels are taken from the prospectus qualification tables. All remain officially listed with intake unconfirmed.

**Admissions note:** The prospectus contains separate programme/family admission guidance. It must be modelled at the exact programme and level before BOKAMOSO uses it for automated eligibility. No generic APS or subject threshold has been inferred from the catalogue.

Official evidence:
- Prospectus: https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf
- Official occupational programme page: https://mopanicollege.edu.za/occupational-programmes/
- Official campus/about page: https://mopanicollege.edu.za/test/about-mopani/


The college's official occupational-programmes page separately confirms the campus groupings. The structured catalogue now includes these listings without conflating occupational certificates with NC(V) or NATED qualifications: https://mopanicollege.edu.za/occupational-programmes/.


## 7. Sekhukhune TVET College — verified campus directory and programme catalogue (6 December 2026)

**Institution ID:** `sekhukhune-tvet-college`  
**Directory status:** `verified`  
**Campus evidence:** Four official delivery sites confirmed on the college's Executive Summary and campus/contact pages.

**Official website:** https://www.sekhukhunetvet.edu.za/  
**Campus directory evidence:**
- CS Barlow Campus — https://www.sekhukhunetvet.edu.za/campuses/cs-barlow-campus.html
- CN Phatudi Campus — https://www.sekhukhunetvet.edu.za/campuses/cn-phatudi-campus.html
- Apel Campus — https://www.sekhukhunetvet.edu.za/campuses/apel-campus.html
- Sekhukhune Skills Development Centre — https://www.sekhukhunetvet.edu.za/campuses/skills-development-centre.html
- Executive Summary confirming four delivery sites — https://www.sekhukhunetvet.edu.za/home/about-us/executive-summary.html

**Structured catalogue:** 56 campus-linked programme-level listings from the college's current campus programme pages:
- CS Barlow: 15 NC(V) listings (five programme titles × Levels 2–4), 6 Engineering NATED listings (three titles × N5–N6), and 8 Business NATED listings (four titles × N5–N6).
- CN Phatudi: 9 NC(V) listings (three titles × Levels 2–4), 4 Engineering NATED listings (two titles × N5–N6), and 4 Business NATED listings (two titles × N5–N6).
- Apel: 10 NATED listings (five programme titles × N5–N6).
- Skills Development Centre: directory record only; no campus-specific course/level catalogue record added.

**Important scope limits:** The college campus pages currently identify NATED offerings at N5–N6; no N4 records were inferred from generic Report 191 progression rules. NC(V) programmes are shown at Levels 2–4. Occupational offerings appear on campus pages, but the pages do not consistently provide the exact NQF level; these have not been added to the structured catalogue until qualification-level evidence is explicit. The college's 2024 prospectus is historical and was not used to infer current campus-specific intake.

All 56 entries retain `intakeStatus: not_confirmed`. Officially listed does not mean accepting applications now, having seats available, or meeting a learner's individual admission requirements.

Official sources:
- https://www.sekhukhunetvet.edu.za/campuses/cs-barlow-campus.html
- https://www.sekhukhunetvet.edu.za/campuses/cn-phatudi-campus.html
- https://www.sekhukhunetvet.edu.za/campuses/apel-campus.html
- https://www.sekhukhunetvet.edu.za/courses/report-191-programmes.html
- https://www.sekhukhunetvet.edu.za/home/about-us/executive-summary.html
- https://www.sekhukhunetvet.edu.za/campuses/skills-development-centre.html


## 8. Vhembe TVET College — verified campus directory (6 December 2026)

**Institution ID:** `vhembe-tvet-college`  
**Directory status:** `verified`  
**Official website:** https://www.vhembecollege.edu.za/

The college's official College Profile identifies seven campuses — Makwarela, Mavhoi, Mashamba, Shingwedzi, Thengwe, Tshisimani and Musina — and notes the additional Makhado Hospitality Centre. The official Contact page provides site details for the seven campuses and the Makhado Satellite site. The college's 2025 official flyer also lists all eight delivery locations.

**Eight delivery-site records added:**
- Makwarela Campus — https://www.vhembecollege.edu.za/makwarela/
- Tshisimani Campus — https://www.vhembecollege.edu.za/tshisimani-campus/
- Mashamba Campus — https://www.vhembecollege.edu.za/mashamba-campus/
- Mavhoi Campus — https://www.vhembecollege.edu.za/mavhoi-campus/
- Thengwe Campus — https://www.vhembecollege.edu.za/thengwe-campus/
- Shingwedzi Campus — https://www.vhembecollege.edu.za/shingwedzi-campus/
- Musina Campus — https://www.vhembecollege.edu.za/musina-campus/
- Makhado Hospitality Centre — https://www.vhembecollege.edu.za/college-profile/ (official profile evidence; the current contact page calls this Makhado Satellite)

**Programme verification status:** The official Courses page lists the college-wide NC(V) and NATED programme families. Several campus pages list specific programmes and levels, but they require a separate campus-by-campus transcription and review. No Vhembe programme records have been added in this directory-only step. Older prospectus data is not treated as proof of current intake.

Official evidence:
- College profile: https://www.vhembecollege.edu.za/college-profile/
- Contact and campus addresses: https://www.vhembecollege.edu.za/contact/
- Course families: https://www.vhembecollege.edu.za/academic/courses/
- Campus directory: https://www.vhembecollege.edu.za/our-campuses/
- 2025 official flyer: https://www.vhembecollege.edu.za/wp-content/uploads/2025/02/2025-Z-Fold-flyer.pdf

## Vhembe TVET College programme catalogue — 7 December 2026

Six official campus pages currently state campus-level programme offerings. The development branch now records 201 programme-level listings across Makwarela, Tshisimani, Mavhoi, Thengwe, Mashamba and Musina. NC(V) programmes are represented at L2–L4 where the campus pages specify that range. NATED Business Studies is represented at N4–N6 and Engineering Studies at N1–N6 only where the page explicitly gives those ranges.

No Shingwedzi programmes were added because its page still describes a planned January 2017 opening. No programme was assigned to Makhado Hospitality Centre because a campus-specific programme list was not located. Unnamed programme headings at Mavhoi and Thengwe were not expanded into guessed course titles. All records retain `intakeStatus: not_confirmed`; the source pages do not establish a 2027 intake, capacity or learner-specific eligibility.

Official sources:
- https://www.vhembecollege.edu.za/makwarela/
- https://www.vhembecollege.edu.za/tshisimani-campus/
- https://www.vhembecollege.edu.za/mavhoi-campus/
- https://www.vhembecollege.edu.za/thengwe-campus/
- https://www.vhembecollege.edu.za/mashamba-campus/
- https://www.vhembecollege.edu.za/musina-campus/

## Ehlanzeni TVET College — 7 December 2026

The official college site confirms seven campuses and currently publishes campus-specific programme lists. The branch now records 63 NC(V) programme-level entries across KaNyamazane, Mapulaneng, Mashishing, Mlumati, Mthimba, Mbombela and Barberton. NC(V) is described by the college as NQF Levels 2–4, so each named campus programme is represented at L2, L3 and L4. No Report 191 level rows were generated from campus pages that omit the exact N-level range. The college advertises 2027 applications as open for NC(V) and occupational programmes, but this general notice does not prove that every listed programme/campus has a live intake or available places; the records remain `intakeStatus: not_confirmed`.

Official sources:
- https://www.ehlanzenicollege.co.za/
- https://www.ehlanzenicollege.co.za/courses
- https://www.ehlanzenicollege.co.za/campuses
- https://www.ehlanzenicollege.co.za/campuses/kanyamazane
- https://www.ehlanzenicollege.co.za/campuses/mapulaneng
- https://www.ehlanzenicollege.co.za/campuses/mashishing
- https://www.ehlanzenicollege.co.za/campuses/mlumati
- https://www.ehlanzenicollege.co.za/campuses/mthimba
- https://www.ehlanzenicollege.co.za/campuses/mbombela
- https://www.ehlanzenicollege.co.za/campuses/barberton/

## Nkangala TVET College — 7 December 2026

The official college directory confirms five campuses and a separate Top of the World Training Centre. Six delivery-site records have been added. Five campus pages explicitly list NC(V) Level 2–4 programmes; 78 programme-level rows now cover Middelburg, Witbank, Mpondozankomo, CN Mahlangu and Waterval Boven. Each listing links to its official campus page.

No NATED rows were added because the current official site displays an N4 phase-out notice, and the college's 2027 transition announcement states that new NATED intake is ending. No occupational qualification rows were inferred from trade-duration statements where the campus pages did not consistently give the NQF level. A general 2027 application notice does not establish programme-level seats or intake; all catalogue records remain `intakeStatus: not_confirmed`.

Official sources:
- https://www.ntc.edu.za/
- https://www.ntc.edu.za/campuses/middelburg.html
- https://www.ntc.edu.za/campuses/witbank.html
- https://www.ntc.edu.za/campuses/mpondozankomo.html
- https://www.ntc.edu.za/campuses/cn-mahlangu.html
- https://www.ntc.edu.za/campuses/waterval-boven.html
- https://www.ntc.edu.za/occupational-programmes.html
- https://www.ntc.edu.za/contact.html
- https://www.ntc.edu.za/finance-economics-accounting.html
- https://www.ntc.edu.za/ncv-engineering-studies.html

## Motheo TVET College — 7 December 2026

The official campus directory lists eight delivery sites: Bloemfontein, Hillside View, Thaba 'Nchu, Botshabelo, Koffiefontein, Zastron, Plot 32 and the National Artisan Development Academy. Central Office is listed separately and is not counted as a campus. Each delivery site has an official campus page and has been added to the institutional directory.

No programme catalogue rows were added during this pass. The official campus pages confirm site identity and contact details, but do not itemise campus-specific programmes. Historical or third-party programme lists are not adequate evidence of current programme-to-campus availability. The college's prospectus link needs a separate review to establish whether it provides reliable current programme and level mapping.

Official sources:
- https://www.motheotvet.edu.za/campuses.html
- https://www.motheotvet.edu.za/campus_bloemfontein.html
- https://www.motheotvet.edu.za/campus_hillside.html
- https://www.motheotvet.edu.za/campus_thaba_nchu.html
- https://www.motheotvet.edu.za/campus_botshabelo.html
- https://www.motheotvet.edu.za/campus_koffiefontein.html
- https://www.motheotvet.edu.za/campus_zastron.html
- https://www.motheotvet.edu.za/campus_plot32.html
- https://www.motheotvet.edu.za/campus_artisan.html

## Goldfields TVET College — 7 December 2026

The official campus directory and academic services pages identify Welkom Campus (Business Studies), Tosa Campus (Engineering Studies), and the Skills and Innovation Centre (occupational programmes and learnerships). The official sitemap also links a Meloding Satellite Campus page, which identifies it as an engineering studies satellite site. Four delivery sites are therefore represented; Central Office is excluded.

The Welkom page explicitly lists five NC(V) programmes at L2–L4: Marketing; Finance, Economics and Accounting; Office Administration; Tourism; Hospitality. The Tosa page lists NC(V) programmes at L2–L4: Information Technology and Computer Science; Electrical Infrastructure Construction; Engineering and Related Design; Civil Engineering and Building Construction; Drawing Office Practice. It repeats Engineering and Related Design in the page list, so that duplicate is represented once. The same Tosa page lists Mechanical Engineering and Electrical Engineering at N4–N6; these six NATED level records are campus-linked to Tosa.

No catalogue rows were added for Skills and Innovation Centre because its page describes occupational and skills provision without a stable programme-by-qualification catalogue. Meloding's page names Boilermaking and Electrical Engineering as Report 191 offerings but does not specify exact N-level ranges, so no levels were inferred. All new rows retain `intakeStatus: not_confirmed`; a programme listing is not evidence of current intake or seats.

Official sources:
- https://goldfieldstvet.edu.za/campuses/
- https://goldfieldstvet.edu.za/campuses/welkom/
- https://goldfieldstvet.edu.za/campuses/tosa/
- https://goldfieldstvet.edu.za/campuses/skills-and-innovation-centre/
- https://goldfieldstvet.edu.za/campuses/meloding-satellite-campus/
- https://goldfieldstvet.edu.za/academic-services/

## Vuselela TVET College — application process and document evidence

**Institution ID:** `vuselela-tvet-college`  
**Intake:** Not currently open; the College's application page states that no programmes are open for applications.  
**Research status:** `needs_review` — official general process and document-preparation guidance recorded; no programme/intake-specific schema is verified.

Official sources:
- All programmes and campus-level offerings: https://vuselelacollege.co.za/programmes
- College profile and five-campus directory: https://vuselelacollege.co.za/about-us
- Jouberton Campus: https://vuselelacollege.co.za/jouberton-campus
- Klerksdorp Campus: https://vuselelacollege.co.za/klerksdorp-campus
- Matlosana Campus: https://vuselelacollege.co.za/matlosana-campus
- Potchefstroom Campus: https://vuselelacollege.co.za/potchefstroom-campus
- Taung Campus: https://vuselelacollege.co.za/taung-campus
- Official application process and documents: https://vuselelacollege.co.za/how-to-apply

Evidence recorded from the College's current public pages:
- The programme finder lists 35 programmes across five campus filters: Jouberton, Klerksdorp, Matlosana, Potchefstroom and Taung. The directory and programme data use those five campus identities; the Corporate Centre is not counted as a sixth campus.
- The programme finder groups offerings into occupational artisan-trade, occupational non-trade, NC(V), learnerships and PLP. Programme entries provide campus and qualification-level details; these source-backed details support the 60 programme/campus rows in the TVET catalogue.
- The official application page currently labels applications closed and says no programmes are open for applications.
- The stated process is to select a programme, open its detail page to review entry requirements, campuses and fees, then use the programme page's Apply Now action when applications open.
- For South African applicants, the page lists a certified South African ID copy, certified latest results, and proof of residence.
- For foreign applicants, it lists a valid certified passport copy, certified SAQA-approved qualifications, a valid certified study permit, proof of medical cover, and proof of residence.
- Certified copies must be stamped/signed by a police station or commissioner of oaths and be no older than three months. Documents must be readable PDF scans.
- The notification form for being told when applications open asks for first name, last name, phone number, optional email and consent. This is an alert/notification request, not the application form.

Why no schema was added:
- The application window is closed, so the active programme-level form fields and conditional upload rules cannot currently be inspected.
- The public page directs applicants to programme details for the exact requirements. A common document-preparation list does not prove that every programme/intake uses the same required fields or document conditions.
- The notification form must not be mistaken for an application form.
- Keep `VERIFIED_APPLICATION_SCHEMAS` empty for Vuselela until an open programme's actual official application flow is reviewed for an exact academic year, required fields and conditional documents. Do not collect identity numbers, portal passwords, payment details or copies of private documents in BOKAMOSO's local planning notes.

