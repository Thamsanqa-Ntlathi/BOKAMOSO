# University of Fort Hare (UFH) — 2027 APS verification audit

**Reviewed:** 16 December 2026  
**Status:** pending — current 2027 scale and input fields are known, but subject selection and cross-faculty Life Orientation scoring remain unresolved  
**Decision:** keep the UFH score calculator disabled and all programme rows review-only.

## Current official 2027 admissions page

UFH's official admissions page is labelled **2027 Applications** and links the official 2027 Undergraduate Study Guide. Its APS Calculator is described as using the **National Senior Certificate seven-point scale**. The visible calculator has seven labelled inputs: Home Language, First Additional Language, Mathematics, Life Orientation, Subject 5, Subject 6 and Subject 7.

The page calls the calculated score an estimate and says final admission depends on programme-specific entry requirements. It identifies the scale as the NSC seven-point scale, but does not provide a separate UFH percentage-to-point table or explain how the three general Subject 5–7 fields should be selected when an applicant has more than seven NSC subjects. The seven fields are labelled categories; they are not described as seven interchangeable free-choice subjects.

The same page gives the general Bachelor entry baseline:
- English Home Language or English First Additional Language at Level 4 or above (50–59%).
- Four subjects at Level 4 or above.
- One subject at Level 2 or above.
- Life Orientation at Level 4 or above.
- General APS stated as 26 or higher, with higher faculty/programme-specific requirements possible.

The listed 2027 undergraduate application closing date was **31 October 2026**, which had passed by this review.

## Official 2027 Undergraduate Study Guide

The official PDF is linked directly by UFH's admissions page and hosted on the university's own domain:

https://www.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf

It records programme titles, ITS programme codes, SAQA IDs, specific subject requirements, minimum NSC levels and programme APS thresholds. Examples include:

| Programme route | Published 2027 APS | Notable subject requirements |
|---|---:|---|
| BCom | 28 | English 4, Mathematics 4, four other subjects 4, LO 4 |
| BCom Extended | 27 | English 4, Mathematics 3, four other subjects 4, LO 4 |
| BSc | 28 | English 4, Mathematics 4, Physical Sciences 4, approved science/IT subject 4, two other subjects 4, LO 4 |
| BSc Extended | 27 | English 4, Mathematics and Physical Sciences split between Levels 3 and 4, approved science/IT subject 4, two other subjects 4, LO 4 |
| LLB | 30 | English 4, Mathematics/Mathematical Literacy/Technical Mathematics route thresholds, four other subjects 4, LO 4 |
| LLB Extended | 28 | English 4, accepted Mathematics route at Level 2 or Level 4 depending on alternative, four other subjects 4, LO 4 |
| BA | 27 | English 4, another language 4, four other subjects including one Level 3 and three Level 4, LO 4 |
| BA Extended | 26 | English 4, another language 4, four other subjects including one Level 2 and three Level 4, LO 4 |

These are programme admission thresholds, not enough to implement the general score conversion on their own. Extended routes are kept distinct from mainstream routes. The guide also notes that selection can be by merit and that some routes require further assessment or faculty confirmation.

### Life Orientation

The 2027 guide lists LO Level 4 as an entry requirement in many programme rows. The Faculty of Management and Commerce selection section explicitly says LO is capped at Level 4 for APS calculation for all degrees in that faculty. The current admissions calculator also includes a dedicated LO input. This establishes the cap for Management and Commerce; it does not establish that the same cap applies to every other faculty. Bokamoso should not generalise it without confirmation.

## 2026 conversion retained as historical evidence only

The official 2026 General Prospectus published a different UFH-specific University APS conversion:

| NSC percentage | 2026 University APS |
|---|---:|
| 90–100% | 8 |
| 80–89% | 7 |
| 70–79% | 6 |
| 60–69% | 5 |
| 50–59% | 4 |
| 40–49% | 3 |
| 30–39% | 2 |
| 0–29% | 0 |

That prospectus also says LO is capped at 4 for all undergraduate academic programmes. It is a 2026 source and is retained only as historical evidence. The current 2027 page explicitly describes its calculator as using the NSC seven-point scale; this is the current 2027 statement and the 2026 University APS conversion must not be substituted for it. However, the current sources still do not document how the seven calculator fields should be populated where more than seven subjects are available, or confirm a universal LO cap for faculties other than Management and Commerce. The 2027 Study Guide supplies programme thresholds and subject requirements, not a full institution-wide calculator specification.

The calculator's seven labelled fields are Home Language, First Additional Language, Mathematics, Life Orientation and three further subjects. The page does not explain whether the final three are selected by the applicant, chosen as the best remaining marks, or restricted by another rule. This matters for learners who have more than three subjects remaining after the named fields; Bokamoso cannot silently choose a “best seven” formula.

## Existing programme leads

Bokamoso currently records **43 source-linked 2027 programme leads** in src/data/courses.ts across Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. The records preserve programme codes, SAQA IDs and programme thresholds published in the 2027 guide. Mainstream and Extended Curriculum routes are kept separate. The guide does not assign every qualification to a specific campus, so no campus is fabricated. Speech Language Pathology remains tagged for faculty availability confirmation. The guide states that international applicants are not eligible for the listed extended programmes.

## Newly transcribed BCom Accounting routes — 18 December 2026

A closer page-by-page transcription of the official 2027 Study Guide identified two Management and Commerce routes that were not yet present in the catalogue:

| Route | Programme code | SAQA ID | 2027 APS | Subject requirements in the guide |
|---|---:|---:|---:|---|
| BCom in Accounting | 60001 | 17394 | 32 | English 60%, Mathematics 60%, two other subjects at 60%, two further other subjects at 50%, Life Orientation 50% |
| BCom in Accounting (Extended Curriculum Programme) | 60006 | 17394 | 28 | English 50%, Mathematics 50%, two other subjects at 60%, two further other subjects at 50%, Life Orientation 50% |

Implementation keeps the mainstream and extended qualifications as separate records. The four other-subject requirements are represented as two distinct two-subject groups, so a single subject cannot be reused to satisfy both the 60% and 50% bands. Both records retain the official programme code, SAQA ID, source year and direct source link.

These additions bring the UFH research-lead count from 41 to **43**. They do not enable the UFH calculator: both records remain review-only because the current 2027 institution-wide subject-selection and cross-faculty Life Orientation rules are still unresolved.

Source: UFH, *Study Guide 2027*, Management and Commerce section, official PDF:
https://www.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf

These data are useful for discovery, but they do not make the overall APS formula computable.

## Product decision and next verification requirement

- Keep UFH.method as pending and its score maximum at zero.
- Keep the 41 programme leads at review / not assessed.
- Do not calculate totals, deficits or eligibility outcomes.
- Treat the live 2027 statement of an NSC seven-point scale as the current scale description, but do not invent a subject-selection rule or assume that 2026 faculty-wide LO handling carries forward to 2027.
- Do not adopt the 2026 0–8 University APS conversion as the 2027 rule.
- Do not treat the Management and Commerce LO cap as a confirmed university-wide 2027 rule.

Before enabling a university-wide APS calculation, UFH must confirm the selection and aggregation rule for the seven named calculator fields, how applicants with more than seven NSC subjects should choose Subject 5–7, and Life Orientation treatment for faculties other than Management and Commerce. The historical 2026 table must remain labelled as historical.

## Official sources

- Live 2027 admissions page and APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://www.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus (historical conversion table and LO cap): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf
