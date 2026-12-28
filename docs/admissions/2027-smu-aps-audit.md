# SMU admissions scoring audit

**Reviewed:** 27 December 2026  
**Institution:** Sefako Makgatho Health Sciences University  
**Current application cycle:** 2027 (application notice checked separately)  
**Decision:** Institution-wide APS remains pending; all 20 programme leads remain review-only and unscored.

## Executive finding

A complete NSC percentage conversion is now visible on the live School of Medicine and School of Dentistry admissions pages. It is a **seven-point NSC scale**, not an eight-point scale:

| NSC percentage | Points |
|---|---:|
| 80–100% | 7 |
| 70–79% | 6 |
| 60–69% | 5 |
| 50–59% | 4 |
| 40–49% | 3 |
| 30–39% | 2 |
| 0–29% | 1 |

This resolves the Medicine/Dentistry conversion-table question, but does not resolve a university-wide method. The current Pharmacy page publishes a different eight-point scale with no NSC bands below 50%; Health Care Sciences and Science and Technology publish school- and programme-specific subject-point constructions without a common NSC conversion. The live school pages do not identify the intake year to which their rules apply. The 2027 application dates do not date-stamp the admissions formulae.

## School-by-school evidence

### School of Medicine

The live [Medicine Undergraduate Admission Requirements](https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/) page (intake year not stated) publishes the complete NSC conversion above. For MBChB, its pre-selection table lists English, Mathematics, Physical Sciences and Life Sciences at 6 points each, one additional subject at 5, another additional subject at 4, and Life Orientation at 5: **38 APS points**. The same table separately displays an **SMU pre-selection score of 29**, calculated from the four core subjects plus Life Orientation. The 29 is not the APS total. The page states that pre-selection is provisional and does not guarantee final admission; final selection uses the minimum APS and ranking based on actual percentages in the four core subjects and Life Orientation.

The live page also lists a distinct 32-point MBChB Extended Curriculum Programme route (programme code BMCA01). Its intake-year applicability is not stated, so the existing route remains a separate review-only entry.

### School of Dentistry

The live [Dentistry Undergraduate Admission Requirements](https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/) page (intake year not stated) publishes the same seven-point NSC conversion. The BDS table gives a minimum APS of **37** and a separate **23-point pre-selection score**. Final selection is described using the four core subjects, with Life Orientation used as a denominator in a tie. This is not evidence that the University's other schools use the same subject basket.

### School of Pharmacy

The live [Pharmacy Undergraduate Admission Requirements](https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/) page lists BPharm APS **32** and a different NSC conversion table: 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, and 50–59%=4. It does not specify any conversion for **0–49%**, so the table is incomplete for a learner calculator.

There is also a programme-code discrepancy between two official pages: the admissions-requirements page labels BPharm **BPRA01**, while the [School of Pharmacy Undergraduate Programmes](https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/) page labels it **BPHA01**. No code has been silently selected as definitive.

### School of Health Care Sciences

The live [Health Care Sciences Undergraduate Admission Requirements](https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/) page publishes fixed subject points for individual programmes, including Dietetics at 25. Its Nursing and Midwifery section gives an APS of **25**, or a combined score of **16 on the first four listed subjects**, and shows Life Orientation at 3 plus two additional subjects at 3 each.

The separate current [Nursing Undergraduate Programme](https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/nursing-undergraduate-programme/) page describes the **BNAM** route as 21 NSC points: any two of Life Sciences/Biology, Mathematics and Physical Sciences (8 points combined), English (4), and three additional subjects (3 each), plus **Computer Literacy at NQF Level 3**. This page does not state an intake year. The broader admissions page separately labels the older BNSA01 programme as phasing out; it must not be conflated with the BNAM programme page. These routes are displayed as separate evidence, not merged into one calculator formula.

### School of Science and Technology

The live [Science and Technology Undergraduate Admission Requirements](https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/) page lists a normal BSc minimum of **25 points** and a BSc Extended Curriculum Programme minimum of **24 points**, with different subject-point minima. For example, the normal BSc specifies English 4, Mathematics 5, Life Sciences 4, Physical Sciences 4 and two other NSC subjects at 4 each; ECP specifies English, Mathematics, Life Sciences and Physical Sciences at 4 each, plus two other subjects at 4 each. The page does not publish a percentage-to-NSC-points conversion table for these school-specific requirements. Its separate Senior Certificate table is not an NSC conversion and must not be reused as one.

## Scope and product decision

The seven-point Medicine/Dentistry table is a valid source-specific finding, not authority to activate SMU as a single calculator. It cannot fill the Pharmacy table's missing low bands, convert Health Care Sciences subject points into percentages, or resolve the Science and Technology NSC conversion. Nor do the live pages establish that all these rules apply to the 2027 intake.

Accordingly:

- Keep SMU `method: 'pending'` and `max: 0`.
- Keep all 20 SMU programme leads review-only; do not produce APS totals, points shortfalls or eligibility outcomes.
- Do not use the MBChB 29-point or BDS 23-point pre-selection score as a substitute APS.
- Keep NSC conversion, fixed subject-point minima, pre-selection ranking and additional qualification requirements as separate concepts.
- Do not infer that Life Orientation is excluded: the Medicine, Dentistry and Pharmacy tables explicitly include it in the shown minimum baskets, and the Health Care Sciences tables also list it for the routes reviewed.
- Request an official, dated 2027 school-by-school requirements circular or confirmation of the current live pages' applicable intake, especially Pharmacy's 0–49% bands and code, and the Nursing pathway hierarchy.

## Official source pages checked

All six pages below are current live SMU pages checked on 27 December 2026. **Their admission-rule pages do not identify a 2027 intake year.**

1. Medicine: https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
2. Dentistry: https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/
3. Pharmacy admissions: https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/
4. Pharmacy programme list: https://www.smu.ac.za/schools/pharmacy/school-of-pharmacy-academic-programmes/
5. Health Care Sciences admissions: https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
6. Nursing programme detail: https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/nursing-undergraduate-programme/
7. Science and Technology admissions: https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/

## Exact school-table extraction — 28 December 2026

A fresh extraction of the live official School of Medicine and School of Pharmacy pages makes their individual rules more precise, but does not produce one SMU-wide calculator.

**Medicine / mainstream MBChB:** the official page's Table 1 lists seven NSC components: English 6, Mathematics 6, Physical Science 6, Life Sciences 6, Additional subject 1 at 5, Additional subject 2 at 4, and Life Orientation at 5, for a minimum of **38 APS points**. A separate pre-selection column totals **29** and uses the four core subjects plus LO; it is not the same as the 38-point APS. The page's NSC conversion is complete: 0–29%=1, 30–39%=2, 40–49%=3, 50–59%=4, 60–69%=5, 70–79%=6 and 80–100%=7. It says final selection remains competitive and availability-dependent. MBChB-ECP I has a separate seven-subject 32-point table; it must not be conflated with the mainstream MBChB formula.

**Pharmacy:** the live official page explicitly titles the NSC route B Pharm Programme **BPRA01** and lists Life Sciences 5, Mathematics 5, Physical Sciences 5, English 5, LO 4 and two further subjects at 4 each; the total is 32. The conversion table in the same page starts at 50–59%=4 and ends at 90–100%=8, with no 0–49% rows. The programme list still uses a different code, BPHA01. Thus the subject basket is now clearer, but missing bands/code conflict and lack of a stated 2027 intake still prevent an APS calculation.

Sources: [SMU Medicine rules](https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/), [SMU Pharmacy rules](https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/), [official 2026/2027 prospectus index](https://www.smu.ac.za/students/apply/undergraduate-students/), [official 2026/2027 viewer](https://www.smu.ac.za/3d-flip-book/smu-prospectus-2026_2027/).

**Decision:** retain the SMU institution-wide pending state. The source pages now support school-specific research notes; they do not supply an authenticated, inspectable 2027 common method.
