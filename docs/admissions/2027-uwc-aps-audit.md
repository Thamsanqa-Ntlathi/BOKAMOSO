# University of the Western Cape — 2027 APS verification audit

**Checked:** 16 December 2026  
**Status:** configured — seven-component South African NSC APS; selection remains programme-specific.

## Official 2027 sources checked

- UWC South African APS calculator: https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- UWC Admissions Criteria 2027 (official PDF): https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf
- UWC undergraduate application information and point table: https://www.uwc.ac.za/admission-and-financial-aid/undergraduate-admission/application-information

The calculator describes the seven components as English, an additional language, Mathematics or Mathematical Literacy, Life Orientation and the three best other subjects. The 2027 criteria PDF gives the same weighted points system. UWC warns that meeting a minimum score and subject requirements does not guarantee selection.

## UWC weighted points table

| NSC percentage | English / pure Mathematics | Life Orientation | All other subjects |
|---|---:|---:|---:|
| 90–100% | 15 | 3 | 8 |
| 80–89% | 13 | 3 | 7 |
| 70–79% | 11 | 2 | 6 |
| 60–69% | 9 | 2 | 5 |
| 50–59% | 7 | 2 | 4 |
| 40–49% | 5 | 1 | 3 |
| 30–39% | 3 | 1 | 2 |
| 20–29% | 1 | 1 | 1 |
| Below 20% | 0 | 0 | 0 |

UWC's current calculator explicitly states that **Mathematical Literacy is calculated under All Other Subjects, not the Mathematics column**. It is therefore scored using the 0–8 other-subject column. Pure Mathematics uses the dedicated 0–15 column.

## Implemented subject selection

Bokamoso selects:
1. English Home Language or First Additional Language;
2. one additional recognised language;
3. Mathematics or Mathematical Literacy;
4. Life Orientation;
5. the three best remaining eligible subjects.

If both pure Mathematics and Mathematical Literacy are entered, pure Mathematics fills the dedicated Mathematics component; Mathematical Literacy may still be considered among the three other subjects. Only one English subject and one additional-language subject are used in the named language components.

## Route-specific maximum

The published columns imply a **maximum of 65** when pure Mathematics is used: English 15 + additional language 8 + Mathematics 15 + LO 3 + three other subjects at 8 each.

When Mathematical Literacy is the Mathematics component, UWC directs it to the All Other Subjects column (maximum 8), so the corresponding theoretical maximum is **58**. Bokamoso displays this lower ceiling for a learner whose profile uses Mathematical Literacy without pure Mathematics. If both are present, the pure Mathematics component is selected and the 65-point ceiling remains.

These maximums are derived from the official points table; they are not admission thresholds.

## Regression tests

The admissions suite covers all seven components, each published band boundary from 19% through 100%, Mathematical Literacy's placement in the All Other Subjects column, and the 65-point pure Mathematics / derived 58-point Mathematical Literacy maxima.

UWC programme minimums and additional criteria must still be checked from the official 2027 prospectus. The APS is a planning estimate, not an admission offer.
