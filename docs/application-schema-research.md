# Application Schema Research Log

**Checked:** 6 December 2026  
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

## Implementation decision

Neither research record is currently eligible for `VERIFIED_APPLICATION_SCHEMAS`. Keep both out of the registry until exact programme/intake requirements and form fields are confirmed from current official material. The learner workspace must continue to show the verification warning and keep submission review locked.

## Next verification tasks

1. Select one UCT programme already represented in BOKAMOSO and inspect its matching 2027 prospectus section, including any portfolio/NBT/subject-specific requirements.
2. Identify one Waterberg programme and intake with a currently published official prospectus or application notice.
3. Record each source's title, URL, relevant page/section, effective intake year and date checked.
4. Confirm exact field names and conditional document rules before creating a schema entry.
5. Keep any portal credentials, identity numbers, payment information and document contents outside local planning notes and the schema registry.
