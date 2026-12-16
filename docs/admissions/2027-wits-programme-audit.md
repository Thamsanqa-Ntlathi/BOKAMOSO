# University of the Witwatersrand — 2027 admissions audit

**Checked:** 16 December 2026  
**Scope:** 2027 first-year undergraduate NSC entry references in the learner-facing programme catalogue. The audit does not model final selection, available places, foreign-qualification conversions, graduate-entry routes or every Wits qualification.

## Why the prior catalogue needed correction

The former Wits sample contained seven broad course cards. It grouped all engineering programmes into one entry, used broad minimums for Commerce, Humanities and Law, and described Medicine and Nursing through the ordinary Wits APS. Those are not faithful representations of the current official programme pages.

## Institution-wide Wits APS

For programmes that use the Wits APS, the official entry-requirements page says the score is based on the best seven subjects, including Life Orientation, with faculty-specific subjects included. Wits uses its own points table; English and pure Mathematics receive a two-point addition from 60%, while Mathematical Literacy does not receive the Mathematics bonus. The official page also warns that meeting minimum thresholds does not guarantee a place.

Source: https://www.wits.ac.za/undergraduate/entry-requirements/

## 2027 programme records added or corrected

| Bokamoso route | Published minimum / threshold | Source |
| --- | --- | --- |
| BCom General | APS 38+; English 60%; Mathematics 60% | https://www.wits.ac.za/course-finder/undergraduate/clm/bcom/ |
| BA | APS 36+; English 60% | https://www.wits.ac.za/course-finder/undergraduate/humanities/ba/ |
| Four-year undergraduate LLB | APS 46+; English 70%; Mathematics 60% or Mathematical Literacy 70% | https://www.wits.ac.za/course-finder/undergraduate/clm/llb-law/ |
| BSc General | APS 42+; English 60%; Mathematics 60%; NBT required; fields differ | https://www.wits.ac.za/course-finder/undergraduate/science/bsc/ |
| BSc Computer Science | APS 44+; English 60%; Mathematics 70%; NBT required | https://www.wits.ac.za/course-finder/undergraduate/science/computer-science/ |
| BSc Actuarial Science | APS 44+; English, Mathematics and Physical Sciences 80%; NBT required | https://www.wits.ac.za/course-finder/undergraduate/science/actuarial-science/ |
| BSc Eng Civil | APS 42+; English, Mathematics and Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/ebe/civil-engineering/ |
| BSc Eng Electrical | APS 42+; English, Mathematics and Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/ebe/electrical-engineering/ |
| BSc Eng Mechanical | APS 42+; English, Mathematics and Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/ebe/mechanical-engineering/ |
| BSc Eng Industrial | APS 42+; English, Mathematics and Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/ebe/industrial-engineering/ |
| Bachelor of Accounting Science (BAccSc) | APS 44+; English 60%; Mathematics 70% | https://www.wits.ac.za/course-finder/undergraduate/clm/accounting-science-baccsc/ |
| Bachelor of Economic Science (BEconSc) | APS 42+; English 60%; Mathematics 80% | https://www.wits.ac.za/course-finder/undergraduate/clm/economic-science/ |
| BCom with Law | APS 43+; English 60%; Mathematics 60% | https://www.wits.ac.za/course-finder/undergraduate/clm/law/ |

Wits' programme pages note that subject levels and APS minimums are threshold guidance, and selection depends on capacity. Science routes also require the National Benchmark Test. Bokamoso therefore retains explicit review warnings where the required NBT or field-specific conditions are not represented in the learner profile.

## Health Sciences: not an APS calculation

Wits states that the Faculty of Health Sciences does **not** calculate a Wits APS for programme selection. The faculty uses a five-subject Composite Index: the average of English, Mathematics, the better of Physical Sciences/Life Sciences, and the best two other subjects carries 75%; the average of NBT results carries 25%. The NBT must be completed in person.

Source: https://www.wits.ac.za/undergraduate/entry-requirements/selection-tests/

Four programme references now use an explicit `scoreType: 'not-calculated'` safeguard:

| Route | NSC subject baseline represented | Official source |
| --- | --- | --- |
| MBBCh Medicine | English 60%; Mathematics 60%; Life Sciences and/or Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/health/medicine-and-surgery/ |
| BNurs Nursing | English 50%; Mathematics 50%; Life Sciences and/or Physical Sciences 50% | https://www.wits.ac.za/course-finder/undergraduate/health/nursing/ |
| BSc Physiotherapy | English 60%; Mathematics 60%; Life Sciences and/or Physical Sciences 60% | https://www.wits.ac.za/course-finder/undergraduate/health/physiotherapy/ |
| BPharm Pharmacy | Faculty Composite Index and separate subject conditions | https://www.wits.ac.za/course-finder/undergraduate/health/pharmacy/ |

For these four routes Bokamoso sets no APS threshold, returns a review-only state, suppresses the university-wide APS total and counted-subject details, and explains that the Composite Index/NBT selection process is not calculated. Physiotherapy additionally retains the job-shadowing caveat. These programme cards are discovery references only.

## Application-cycle status

Wits' official application page states that applications for the 2027 academic intake have closed: Health Sciences and the named early-closing courses closed on 30 June 2026; the remaining undergraduate programmes closed on 30 September 2026.

Source: https://www.wits.ac.za/undergraduate/apply-to-wits/

The programme records preserve the relevant published 2027 deadline as historical context. They do not indicate that applications are currently open or that places remain available.

## Validation added

- Separate APS programme references replace the generic Engineering umbrella.
- The LLB Mathematics / Mathematical Literacy alternative uses different percentage thresholds.
- Conventional APS routes retain the 2027 published minima, subject thresholds, course codes where stated, official source URLs and 2027 source-year metadata.
- Health Sciences routes are explicitly excluded from APS scoring and remain review-only even when the learner profile has high marks.
- Regression tests assert that no Health Sciences course card can display a Wits APS total or eligibility result.
