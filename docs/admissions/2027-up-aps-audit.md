# University of Pretoria 2027 APS audit

**Checked:** 19 December 2026  
**Current programme source:** [UP 2027 undergraduate admission requirements tables](https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf)  
**APS method cross-checks:** [UP Undergraduate Prospectus 2026 — NSC/IEB](https://www.up.ac.za/media/shared/368/2025/up_ug-prospectus-2026_nsc-ieb_devv4_web.zp260601.pdf) and [UP student recruitment explainer](https://www.up.ac.za/media/shared/434/ZP_Files/become-a-proud-tuks-student.zp70841.pdf)

## Verified scoring scale and counted-subject rules

UP calculates NSC APS from six recognised 20-credit subjects using the NSC 1–7 scale. Life Orientation is excluded because it is a 10-credit subject. The published scale is:

| NSC achievement | Mark range | APS points |
| --- | ---: | ---: |
| Level 7 | 80–100% | 7 |
| Level 6 | 70–79% | 6 |
| Level 5 | 60–69% | 5 |
| Level 4 | 50–59% | 4 |
| Level 3 | 40–49% | 3 |
| Level 2 | 30–39% | 2 |
| Level 1 | 0–29% | 1 |

UP's 2027 programme requirements tables publish current programme-specific APS floors and subject achievement levels. Those subject minima are separate entry conditions. The general APS source does not say that every programme prerequisite must automatically replace one of the six general APS subjects; Bokamoso therefore keeps the general UP calculation separate and checks published course prerequisites independently.

## Unresolved six-subject selection wording

The official sources define the score as six recognised 20-credit subjects, but they do not explicitly confirm that the six highest marks must be selected when an applicant has more than six eligible 20-credit subjects. A UP student-recruitment document describes the calculation using six recognised subjects, and an older official guide uses the wording “any six”. Neither source settles the highest-six selection rule for a learner who entered additional recognised subjects.

Bokamoso's normal NSC profile has six eligible 20-credit subjects plus Life Orientation, so the standard six-subject calculation is not affected. When more than six eligible marks are entered, the app provisionally selects the six highest but adds an institutional-review warning. The programme match is kept at **Confirm with institution**, even if the provisional score would otherwise show a miss. This avoids presenting the selection assumption as an official rule.

The programme's subject-level minimums are a separate admission gate from the general APS. In particular, the general six-subject score must not silently reserve a lower-mark English, Mathematics or Physical Sciences prerequisite in place of one of the six higher recognised 20-credit marks unless the official programme rule expressly says that it must. Bokamoso checks those programme subject thresholds independently.

## Regression coverage added

The admission test suite checks:
- the 1–7 conversion and six-subject score with exactly six eligible subjects;
- Life Orientation exclusion;
- the no-warning case when exactly six eligible subjects are entered;
- the provisional highest-six display with more than six eligible subjects; and
- review status for an affected result even when the provisional score is below a programme APS floor; and
- separation of UP BEng subject prerequisites from the provisional six-subject APS, using a high-mark profile where the required English, Mathematics and Physical Sciences marks are not among the six highest.

## Scope and limitations

The national programme tables are programme requirement sources, not proof that the entire UP course catalogue has been transcribed. Selection programmes may have NBT, portfolio, audition, ranking or capacity conditions. Meeting a displayed APS and subject minimum is not an admission offer. NC(V), international qualification conversions and other non-NSC routes are outside this audit.
