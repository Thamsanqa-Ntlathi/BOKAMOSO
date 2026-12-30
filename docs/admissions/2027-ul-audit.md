# University of Limpopo 2027 admissions audit

**Checked:** 30 December 2026  
**Primary source:** [UL 2027 Undergraduate Prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf)  
**Current official cross-check:** [UL undergraduate admission requirements](https://www.ul.ac.za/admissions/undergraduate-studies/)

## Verified NSC APS method

UL's 2027 NSC method adds the achievement levels of **six recognised 20-credit subjects**, selected according to the requirements for the specific faculty and programme. Life Orientation is excluded from this APS calculation. The published NSC conversion table is:

| NSC achievement | Mark range | APS points |
|---|---:|---:|
| Level 7 | 80–99% | 7 |
| Level 6 | 70–79% | 6 |
| Level 5 | 60–69% | 5 |
| Level 4 | 50–59% | 4 |
| Level 3 | 40–49% | 3 |
| Level 2 | 30–39% | 2 |
| Level 1 | 0–29% | 1 |

This is **not a universal best-six calculation**. Programme-required subjects must be included in the six counted subjects. The remaining subject choices depend on the faculty/programme rules. Maximum APS from the published NSC table is 42.

### The 100% boundary

The 2027 NSC table and the current official admissions page list the top NSC band as **80–99%**. Neither gives an explicit NSC value for exactly 100%. The same 2027 prospectus also prints a separate table headed **“APS Conversion Table for Non-NSC examinations”**. That table's NSC conversion column shows “NSC 8 (90–100)” and “NSC 7 (80–89%)” as equivalences for converting other examination systems. It is explicitly the non-NSC conversion table, not the general NSC APS calculation table. It must not be used to overwrite the separate general NSC table's 80–99%=7 band or to infer that a South African NSC learner automatically receives 8 points at 90%+. The general NSC table still leaves exactly 100% unspecified.

Bokamoso provisionally assigns 7 points to a selected 100% mark because that is the highest band in the general NSC table. However, the calculation adds an explicit review note and the course result is labelled **Confirm with institution**. This boundary must be confirmed with UL before the score is treated as final.

## General NSC admission requirements

The 2027 prospectus and current UL admissions page state these general NSC conditions in addition to programme-specific APS and subject minima:

- English as the language of learning and teaching at NSC achievement level 3 or higher (40%+).
- Life Orientation at NSC achievement level 3 or higher (40%+). LO is not included in the APS.
- At least four recognised 20-credit subjects at level 4 or higher (50%+) for degree programmes.
- At least four recognised 20-credit subjects at level 3 or higher (40%+) for diploma programmes.
- Faculty/programme-specific APS and subject requirements also apply.

The 28 programme records added in this change are degree or extended-curriculum degree routes. The matcher therefore enforces the degree-level four-subject rule, plus the separate English and LO minima.

## Programme starter catalogue

The registry now contains 28 2027 UL programme/ECP records across Accountancy, Economics and Management, Administration, Law, physical and mathematical sciences, life sciences, environmental studies, agriculture and Health Sciences. Where the prospectus lists a separately named extended-curriculum programme, Bokamoso stores it as its own pathway record rather than merging the ECP threshold into the mainstream course.

This is a **starter catalogue**, not a transcription of every course, elective, selection rule or delivery route in the prospectus.

### Health Sciences additional-subject caveat

The 2027 Health Sciences table includes two separate additional-subject columns at the 50–59% level for MBChB, Dietetics, Optometry, Medical Sciences, Nursing and Pharmacy. The table does not identify the acceptable subject group for those two columns.

Bokamoso provisionally represents these as two distinct additional recognised 20-credit subjects, but flags all six programmes as **Confirm with institution**. The learner must ask the Faculty of Health Sciences which subject choices are accepted. These six records must not be presented as confirmed matches or as verified alternative routes until UL clarifies the permitted subjects.

### Other modelling limitations

- The Mathematical Sciences stream has an elective-specific Physics condition. It is described in the programme note and is not silently imposed on every student.
- The Agricultural Management record models Agricultural Sciences as the NSC agricultural subject available in the current subject list; any Faculty-approved alternative should be confirmed directly.
- This change does not implement UL NC(V), international-qualification conversion, postgraduate, or standalone diploma catalogues.
- Placement tests, professional selection, capacity constraints and other faculty decisions are not inferred from APS alone.
- All results remain planning guidance, not an admission offer or confirmation of eligibility.

## Regression and validation coverage

The admission test suite now checks:
- all seven published UL NSC APS bands;
- six-subject selection and inclusion of programme-required subjects;
- Life Orientation exclusion from the APS;
- the provisional 100% score and its institutional-review state;
- separate English and Life Orientation general minimums;
- four recognised 20-credit subjects at 50% for degree entry;
- the presence of all 28 UL records and a manual-review flag on the Health Sciences records.



## Official-site prospectus link-path recheck — 30 December 2026

The University of Limpopo's official [Undergraduate Studies page](https://www.ul.ac.za/admissions/undergraduate-studies/) was rechecked and its “2027 Undergraduate Prospectus” entry was opened from the institution's own page. The link resolves to the official UL-hosted 2027 prospectus PDF:
https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf

The PDF reconfirms the existing implementation basis: six recognised 20-credit subjects, faculty/programme-specific subject selection, Life Orientation excluded from the NSC APS, and a top NSC band of 80–99% = 7. Its separate “APS Conversion Table for Non-NSC examinations” contains an NSC 90–100% equivalence, but that table is explicitly for conversion of other examination systems and does not amend the preceding general NSC table.

**Decision unchanged:** exactly 100% remains unspecified in the general NSC APS table. Bokamoso continues to provisionally assign 7 points and attach the institutional-review warning; do not silently award 8 or remove the review flag. This recheck strengthens the official source path but does not resolve the boundary.
