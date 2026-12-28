# University of Fort Hare (UFH) — 2027 APS verification audit

**Reviewed:** 26 December 2026  
**Status:** pending — current 2027 scale and input fields are known, but subject selection and cross-faculty Life Orientation scoring remain unresolved  
**Decision:** keep the UFH score calculator disabled and all programme rows review-only.

## Current official 2027 admissions page

UFH's official production admissions page at `www.ufh.ac.za/admission` is labelled **2027 Applications** and links the official 2027 Undergraduate Study Guide. Its APS section says learners can use mid-year Matric or NSC marks. The production calculator visibly exposes seven input pairs labelled **First Language 1**, **Second Language 1**, **Mathematics 1**, **LO**, and three further subject dropdowns, each initially labelled **Select 1**; each field has a separate percentage selector. The production-page text does not publish a percentage-to-points table or explicitly state the conversion scale.

The official development-site copy at `dev.ufh.ac.za/admission/` uses different field labels: Home Language, First Additional Language, Mathematics, Life Orientation, Subject 5, Subject 6 and Subject 7. This development-site calculator explicitly says the result is worked out on the **National Senior Certificate seven-point scale**. The two official page versions therefore provide different levels of detail: the production page shows the seven input pairs, while the development copy states a seven-point scale and uses different labels. Bokamoso records the source-specific labels and does not transfer the development-site conversion statement to the production calculator without confirmation.

The official production page publishes the general Bachelor entry baseline, but it does not explain how the three variable subject slots should be selected when a learner has more eligible subjects. The slots are not described as a “best three” rule or as arbitrary free-choice fields. No such rule is inferred. The live production page also does not publish a complete calculator specification, so the calculation remains disabled.

The same page gives the general Bachelor entry baseline:
- English Home Language or English First Additional Language at Level 4 or above (50–59%).
- Four subjects at Level 4 or above.
- One subject at Level 2 or above.

The webpage lists English Level 4 separately from the four Level 4 subjects but does not say whether English may count as one of those four or must be additional. Bokamoso preserves the wording as published and does not resolve that overlap.
- Life Orientation at Level 4 or above.
- General APS stated as 26 or higher, with higher faculty/programme-specific requirements possible.

The production page still carries a banner saying **“2027 Applications Now Open”**, but its published undergraduate closing date is **31 October 2026**, which had passed by the 19 December 2026 review. The banner and displayed closing date are therefore inconsistent; the banner alone is not treated as proof that applications have reopened.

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

The 21 December cross-check confirms two distinct kinds of Life Orientation evidence. First, the live 2027 admissions page includes LO Level 4 or higher in its general Bachelor-entry baseline, and the 2027 Study Guide repeats LO Level 4 in multiple programme-specific requirement tables across faculties. Those statements establish an entry minimum; they do not, by themselves, establish that LO contributes points to the APS. Second, the Faculty of Management and Commerce selection section explicitly says LO is capped at Level 4 when calculating APS for all degrees in that faculty. The production calculator exposes a dedicated LO input, but neither the live calculator nor the guide publishes a cross-faculty weighting instruction for that field. The M&C cap must therefore remain faculty-scoped; Bokamoso must not treat the general LO entry minimum as an APS contribution or generalise the M&C cap to other faculties.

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

The production calculator's seven labels are First Language 1, Second Language 1, Mathematics 1, LO and three “Select 1” dropdowns. The official development-site copy uses Home Language, First Additional Language, Mathematics, LO and Subject 5–7. Neither page explains whether the three variable slots are selected by the applicant, chosen as the best remaining marks, or restricted by faculty/programme rules. This matters for learners who have more than three subjects remaining after the named fields; Bokamoso cannot silently choose a “best seven” formula.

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
- Keep all 43 programme leads at review / not assessed.
- Do not calculate totals, deficits or eligibility outcomes.
- Treat the live 2027 statement of an NSC seven-point scale as the current scale description, but do not invent a subject-selection rule or assume that 2026 faculty-wide LO handling carries forward to 2027.
- Do not adopt the 2026 0–8 University APS conversion as the 2027 rule.
- Do not treat the Management and Commerce LO cap as a confirmed university-wide 2027 rule.

Before enabling a university-wide APS calculation, UFH must confirm the selection and aggregation rule for the seven named calculator fields, how applicants with more than seven NSC subjects should choose Subject 5–7, and Life Orientation treatment for faculties other than Management and Commerce. The historical 2026 table must remain labelled as historical.

## Official sources

- Live 2027 production admissions page and APS calculator: https://www.ufh.ac.za/admission
- Official development-site copy of the admissions page and seven-field APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://www.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus (historical conversion table and LO cap): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf

## Official production calculator and 2027 entry-baseline recheck — 28 December 2026

The live official [production admissions page](https://www.ufh.ac.za/admission) independently confirms the 2027 undergraduate context and the generic Bachelor entry baseline: English at achievement level 4 (50–59%), four subjects at level 4 or higher, one subject at level 2 or higher, and Life Orientation at level 4 or higher. It lists a minimum APS of 26 or higher depending on programme, and shows the undergraduate application closing date as 31 October 2026. This establishes the entrance baseline, but does not reveal the precise seven calculator slot mapping or LO points contribution.

The official [development calculator page](https://dev.ufh.ac.za/admission/) says its APS result uses the NSC seven-point scale. Its field labels differ from the production page and the accessible page text still does not provide the full conversion rows. The official 2027 [Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf) repeats the Management and Commerce LO cap for that faculty; it does not establish that identical LO scoring applies in all faculties.

**Decision:** the 2027 Bachelor baseline and APS 26 floor are useful programme guidance, not a complete institution-wide score algorithm. Keep UFH pending until it confirms the seven-field basket, the three selectable subjects, exact bands and LO aggregation.
