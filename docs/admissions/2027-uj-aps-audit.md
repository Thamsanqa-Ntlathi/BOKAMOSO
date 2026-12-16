# University of Johannesburg 2027 APS audit

**Checked:** 16 December 2026  
**Primary source:** [UJ 2027 Undergraduate Prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf)  
**Official method cross-check:** [UJ Frequently Asked Questions — How to calculate an APS?](https://www.uj.ac.za/frequently-asked-questions/)

## Verified NSC scoring method

The 2027 Undergraduate Prospectus, page 15, states that the NSC APS is the sum of the achievement ratings of six school subjects. Life Orientation is excluded. Its NSC conversion table is:

| NSC achievement | Mark range | APS points |
| --- | ---: | ---: |
| Level 7 | 80–100% | 7 |
| Level 6 | 70–79% | 6 |
| Level 5 | 60–69% | 5 |
| Level 4 | 50–59% | 4 |
| Level 3 | 40–49% | 3 |
| Level 2 | 30–39% | 2 |
| Level 1 | 0–29% | 1 |

The official UJ FAQ adds an important selection rule: the six subjects used for the total APS must include the subjects required by the selected programme. UJ's 2027 prospectus also says that Maths Paper 3 does not count. The current Bokamoso NSC subject list has no separate Maths Paper 3 entry, so that assessment component cannot be added as a seventh or substitute subject.

## Implementation audit

The configured UJ method uses the standard seven-point NSC conversion, excludes Life Orientation, and selects six subjects. For a programme match, the course's published subject requirement groups are reserved within those six places. The separate minimum-percentage checks still apply: forcing a required subject into the APS does not mean the learner has met that subject's admission threshold.

The 2027 UJ catalogue currently contains ten programme references. This is a starter selection, not a complete transcription of every UJ faculty, qualification, extended curriculum or campus route. Programme requirements should be checked against the relevant current UJ prospectus before application.

## Regression coverage added

The admissions test suite checks:
- every UJ NSC 1–7 conversion boundary, including the 0–29% and 80–100% bands;
- six-subject selection and Life Orientation exclusion;
- exclusion of a lower seventh eligible subject;
- inclusion of all programme-required subjects within, not in addition to, the six APS subjects; and
- the distinction between reaching an APS floor and meeting a separate subject minimum.

## Source and decision caveats

The APS is a screening measure, not an offer of admission. UJ programme-specific subject combinations, minimum percentages, selection rules, capacity and application decisions remain separate. The catalogue entries are research references and do not establish live programme availability or guaranteed admission.
