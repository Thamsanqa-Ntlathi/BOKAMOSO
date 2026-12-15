# University of Fort Hare (UFH) — 2027 APS verification audit

**Reviewed:** 15 December 2026  
**Status:** pending — 2027 APS conversion still unresolved  
**Decision:** keep the UFH score calculator disabled and all programme rows review-only.

## Current official 2027 admissions page

UFH's official admissions page is labelled **2027 Applications** and links the official 2027 Undergraduate Study Guide. Its APS Calculator is described as using the **National Senior Certificate seven-point scale**. The visible calculator has seven labelled inputs: Home Language, First Additional Language, Mathematics, Life Orientation, Subject 5, Subject 6 and Subject 7.

The page calls the calculated score an estimate and says final admission depends on programme-specific entry requirements. It does not publish the actual point-band values or fully explain how each field contributes to the score.

The same page gives the general Bachelor entry baseline:
- English Home Language or English First Additional Language at Level 4 or above (50–59%).
- Four subjects at Level 4 or above.
- One subject at Level 2 or above.
- Life Orientation at Level 4 or above.
- General APS stated as 26 or higher, with higher faculty/programme-specific requirements possible.

The listed 2027 undergraduate application closing date was **31 October 2026**, which had passed by this review.

## Official 2027 Undergraduate Study Guide

The official PDF is linked directly by UFH's admissions page and hosted on the university's own domain:

https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf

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

The 2027 guide lists LO Level 4 as an entry requirement in many programme rows. The Faculty of Management and Commerce selection section explicitly says LO is capped at Level 4 for APS calculation for that faculty. The current admissions calculator also includes a dedicated LO input. However, the source does not explicitly confirm that the Management and Commerce cap is the universal 2027 rule for every faculty. Bokamoso should not generalise it without confirmation.

## Unresolved scoring conflict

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

That prospectus also says LO is capped at 4 for all undergraduate academic programmes. It is a 2026 source and is retained only as historical evidence. The current 2027 page instead describes the calculator as using the NSC seven-point scale, but gives no numeric mapping table. The 2027 Study Guide publishes programme totals and required subject levels, but no institution-wide conversion table that resolves the conflict.

The new calculator's seven labelled fields do not establish a universal “best seven subjects” formula: the fields are named categories, not seven interchangeable free-choice subjects. The available official 2027 source text does not explain the detailed selection/aggregation behaviour.

## Existing programme leads

Bokamoso currently records **41 source-linked 2027 programme leads** in src/data/courses.ts across Management and Commerce, Law, Health Sciences, Science and Agriculture, and Social Science and Humanities. The records preserve programme codes, SAQA IDs and programme thresholds published in the 2027 guide. Mainstream and Extended Curriculum routes are kept separate. The guide does not assign every qualification to a specific campus, so no campus is fabricated. Speech Language Pathology remains tagged for faculty availability confirmation. The guide states that international applicants are not eligible for the listed extended programmes.

These data are useful for discovery, but they do not make the overall APS formula computable.

## Product decision and next verification requirement

- Keep UFH.method as pending and its score maximum at zero.
- Keep the 41 programme leads at review / not assessed.
- Do not calculate totals, deficits or eligibility outcomes.
- Do not adopt the 2026 0–8 conversion as the 2027 rule.
- Do not replace the 2026 table with an assumed 1–7 band table based only on the 2027 page's wording.
- Do not treat the Management and Commerce LO cap as a confirmed university-wide 2027 rule.

Before enabling an APS calculation, UFH must publish or confirm the exact 2027 percentage-to-point conversion, counted-subject selection rules, treatment of the named calculator fields, and Life Orientation cap for each applicable faculty.

## Official sources

- Live 2027 admissions page and APS calculator: https://dev.ufh.ac.za/admission/
- Official 2027 Undergraduate Study Guide: https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf
- Official 2026 General Prospectus (historical conversion table and LO cap): https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf
