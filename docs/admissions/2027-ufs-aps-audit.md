# University of the Free State (UFS) — 2027 Admission Point (AP) audit

**Review date:** 26 December 2026  
**Primary intake source:** UFS, Undergraduate Prospectus 2027, Edition 1, printed page 50.

## Verified general NSC AP method

The official 2027 prospectus states that UFS calculates an Admission Point (AP) score from six academic subjects. Achievement levels below 30% earn no points. Life Orientation is a separate one-point addition from achievement Level 5 (60%) or higher; it does not occupy one of the six academic subject places.

| NSC percentage | UFS AP points |
|---|---:|
| 0–29% | 0 |
| 30–39% | 2 |
| 40–49% | 3 |
| 50–59% | 4 |
| 60–69% | 5 |
| 70–79% | 6 |
| 80–89% | 7 |
| 90–100% | 8 |
| Life Orientation at 60% or higher | +1 |

The maximum general AP is **49**: six academic subjects at 8 points each, plus one LO point. The prospectus also provides a worked example in which five academic subjects at Level 5, one further academic subject at Level 4 and LO at Level 5 produce an AP of 30.

## Implementation and regression coverage

Bokamoso's bandUfs conversion matches all eight published ranges, including the 0-point treatment below 30% and 8 points from 90%. The ufs calculation selects the six highest eligible academic subjects, excludes LO from those six, adds one LO point at 60% or higher and retains the 49-point maximum.

The admissions test suite now checks:
- every exact lower and upper percentage boundary;
- that a seventh academic subject outside the six best is excluded;
- that LO below 60% contributes zero; and
- that LO at exactly 60% contributes one separate point.

Programme-specific subject minimums, qualification-level requirements and merit selection remain separate. An AP score at or above a programme's threshold does not guarantee admission; the 2027 prospectus says selection proceeds by merit and available places.

## Primary source

[UFS Undergraduate Prospectus 2027 (Edition 1)](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf), printed page 50 (general AP method and worked example), and page 52 (merit-based selection warning).
