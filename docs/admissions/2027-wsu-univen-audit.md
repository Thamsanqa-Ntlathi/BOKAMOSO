# 2027 WSU and UNIVEN admissions audit

**Checked:** 13 December 2026  
**Scope:** independent verification of the WSU and UNIVEN APS calculation rules, general admission minima, and the programme rules changed in this audit. This does not certify that every programme or extended-curriculum route at either institution has been fully modelled.

## Walter Sisulu University (WSU)

**Primary source:** [2027 Undergraduate Information Brochure & Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf)

- **PDF page 4 — APS calculation:** six subjects are used, excluding Life Orientation. Category 1 is two language subjects (Home Language and First Additional Language); the brochure describes the six-subject set as English plus one other language, followed by four further subjects. Category 2 selects the four highest remaining subjects after Category 1 and Life Orientation, and programme-required subjects must be included.
- **PDF page 4 — NSC conversion:** 0–29% = 1 point; 30–39% = 2; 40–49% = 3; 50–59% = 4; 60–69% = 5; 70–79% = 6; 80–89% = 7; 90–100% = 8. **The printed table overlaps at exactly 30%**: the Level 1 row shows 00–30 while the Level 2 row shows 30–39. The calculator currently assigns 30 to Level 2 (2 points), consistent with the NSC Level 2 row and the Foundation Phase subject minimum printed as 2 (30–39%), but this is an interpretation that needs WSU confirmation before a borderline result is treated as definitive.
- **PDF page 5 — Category 3:** Life Orientation is separately added only when the qualification includes it. The worked Foundation Phase example keeps the four Category 2 subjects and adds LO as Category 3; LO does not replace a Category 2 subject.
- **PDF page 9 — BEd Foundation Phase:** APS 24; LO 60–69% or better; isiXhosa Home Language 50–59% or better; English First Additional Language 50–59% or better; Mathematics 30–39% or better or Mathematical Literacy 50–59% or better; and any other two additional subjects totalling at least 8 WSU APS points.
- **PDF pages 12–14 — engineering routes:** the brochure lists qualification codes, SAQA IDs and delivery campuses. Civil and Electrical Engineering require Physical Sciences; Mechanical Engineering explicitly accepts Physical Sciences or Technical Sciences. The records now distinguish those rules.
- **PDF page 7 — economic and financial sciences:** the main-stream APS and subject minima for Accountancy, Financial Information Systems, Internal Auditing, Accounting, Accounting Science and Economics were checked against the published table. Internal Auditing's lower ECP threshold and Mathematical Literacy concession remain described as a separate route.
- **PDF pages 25 and 27 — Natural Sciences:** BSc Computer Science is tied to code W64015, SAQA ID 112446 and the Mthatha campus; its main-stream requirements include English, Mathematics and Physical Sciences. The ECP route is not represented as if it had the same minimums.
- **General NSC endorsement:** WSU's [official admission requirements page](https://www.wsu.ac.za/af/study-with-us/undergraduate-programmes/new-students/admission-requirement) separately states the 30% language-of-learning-and-teaching minimum, four recognised 20-credit subjects at 40% or better for diploma entry, and four at 50% or better for bachelor entry.

### WSU correction made

Previously, if English was missing, the APS routine could still place two non-English languages in Category 1. That did not follow the brochure's English-plus-another-language description. Category 1 now remains incomplete until an English mark is entered; other eligible marks can still be shown in Category 2, and the missing English rule is surfaced to the learner.

## University of Venda (UNIVEN)

**Primary source:** [2027 UNIVEN Undergraduate Prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)

- **PDF page 7 — general admission:** degree entry requires an NSC with at least four recognised 20-credit subjects at 50% or higher and a minimum APS of 26. Diploma entry requires four recognised 20-credit subjects at 40% or higher.
- **PDF page 8 — APS calculation:** Life Orientation is excluded. The seven highest school-subject marks are used when more than seven are entered. Marks below 40% do not contribute APS points. Each included percentage is divided by ten, preserving one decimal place (for example, 65% = 6.5 points). The seven-subject maximum is 70. The implementation and regression tests now explicitly check the 40% boundary (4.0 points), 39% (zero points), 100% (10.0 points), and the difference between a below-40 mark inside the selected seven and a lower eighth subject outside the selected seven.
- **PDF pages 15 and 23–24 — programme subject rules:** Health Sciences and Science, Engineering and Agriculture tables were checked for the named subject requirements and alternatives. Physical Sciences is specifically required for the audited Nursing, Biokinetics, Sports and Exercise Science and BSc science routes. Those same routes separately require Life Sciences; Agricultural Sciences cannot replace Life Sciences. Nutrition expressly allows Agricultural Sciences as an alternative to Physical Sciences while still requiring Life Sciences.
- The general four-subject bachelor requirement is separate from programme prerequisites. A learner can meet the general subject-count rule and still miss a higher programme APS or a required subject.

### UNIVEN correction made

Several records used a shared “Physical Sciences or Technical Sciences” helper even where the 2027 prospectus names **Physical Sciences only**. The affected WSU Civil/Electrical/Computer Science and UNIVEN Science/Health programme records now require Physical Sciences specifically. WSU Mechanical Engineering retains Technical Sciences because its 2027 table explicitly allows it; UNIVEN Nutrition retains Agricultural Sciences as its published alternative.

## Current UNIVEN programme-page cross-check

**Checked:** 13 December 2026. The 2027 prospectus remains the dated source for the programme requirements recorded in the registry. Current official programme pages were checked as a second source; where they add a discretionary rule or disagree with the prospectus, the registry now marks the result for institutional confirmation rather than asserting eligibility.

- **BSc Computer Science (MNBBSP):** [current official programme page](https://www.univen.ac.za/programmes/bsc-computer-science/) states the 26+ APS requirement and 50–59% or better in English, Mathematics, Physical Sciences and Life Sciences, or another relevant subject approved by the Faculty. The page does not publish an approved alternative-subject list.
- **BSc Botany and Zoology (MNBBSO):** [current official programme page](https://www.univen.ac.za/programmes/bsc-botany-and-zoology/) contains the same faculty-approved relevant-subject caveat; the approved list is not published.
- **BSc Mathematics and Physics (MNBBSH):** [current official programme page](https://www.univen.ac.za/programmes/bsc-mathematics-and-physics/) contains the same faculty-approved relevant-subject caveat; the approved list is not published.
- **BCom Human Resource Management (MSBHR):** the [2027 prospectus, PDF page 18](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf#page=18) lists two subjects from Accounting, Business Studies, Economics, Information Technology and Mathematics at 40–49% or better. The [current official programme page](https://www.univen.ac.za/programmes/bachelor-of-commerce-in-human-resource-management/) instead names Accounting, Economics and Mathematics among the four 20-credit subjects. These are conflicting official descriptions for the same programme code. The 2027 prospectus basket remains encoded as the dated baseline, but the match is labelled **Confirm with institution** until the faculty confirms which subject list applies to the 2027 intake.

The three BSc records retain the explicit 2027 prospectus subject baseline, qualification codes and 2027 source year, but carry an admissions-review flag because the live pages describe a faculty-approved alternative that cannot be modelled without the faculty's list. The HRM record retains the 2027 prospectus subject basket but is also flagged because of the current-page conflict. Bokamoso does not assume that Agricultural Sciences, Technical Sciences or another subject is automatically accepted. Review-state records are kept out of the definite-match and alternative-route recommendations; learners are shown the official page and an instruction to confirm with the Faculty.

## Source and coverage limitations

- WSU ECP variants are not all represented as separate course matches. Where a main-stream route is modelled, the note identifies a separate ECP route rather than implying that the main-stream threshold covers it.
- Every WSU and UNIVEN course record is dated 2027; the institution records link directly to their official 2027 prospectuses.
- Selection tests, interviews, portfolios, health/professional-body screening, capacity limits and final faculty discretion are not reducible to APS matching. Check the prospectus and relevant faculty before applying.
- This is a focused audit of the APS methods and the programme requirements described above, not a declaration that all 18 WSU and 29 UNIVEN programme records, all delivery arrangements, or all future intakes are fully verified.

## WSU APS boundary recheck — 16 December 2026

A second check of WSU's current official [Admission Requirements page](https://wsu.ac.za/af/study-with-us/undergraduate-programmes/new-students/admission-requirement) corroborates the published six-subject structure: Category 1 is the English/language pair, Category 2 is the four highest remaining subjects with qualification-required subjects included, and Category 3 is Life Orientation only for Education qualifications. The page states that NSC APS is calculated from six subjects, or seven where Education includes Life Orientation.

The live page independently retains the same exact-30% overlap as the 2027 brochure: its Level 1 row says 0–30%, while Level 2 begins at 30–39%. It does not publish a correction or a boundary convention. Bokamoso therefore continues to assign 2 points at exactly 30% using the Level 2 row, but now attaches an explicit reviewNotes warning whenever a counted subject is exactly 30%. This is not promoted as a confirmed WSU interpretation.

Regression coverage added:
- an exact 30% counted WSU language mark receives 2 points under the documented provisional convention;
- the resulting APS includes a review warning about the overlapping published bands;
- pending institutions explain that their methods are unavailable even when the learner has entered no marks, rather than displaying a prompt that implies marks will unlock a score.

The pending-method change does not enable any institution. It improves the learner-facing explanation for all seven currently pending institutions. GitHub Actions run #824 passed the WSU boundary safeguard; the follow-up empty-profile test is being validated on the latest branch head.


## WSU 2027 Category 3 source confirmation — 26 December 2026

The official [2027 Undergraduate Information Brochure & Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf) provides a direct, intake-dated explanation of the three APS categories:

- **Category 1:** two language subjects (Home Language and First Additional Language), including English and one other language;
- **Category 2:** the four highest remaining subjects, excluding Life Orientation and Category 1, with qualification-required subjects included;
- **Category 3:** Life Orientation only where the qualification includes it in the APS. The brochure's worked examples explicitly identify the Foundation Phase BEd as a teaching qualification that counts LO in Category 3; its other examples calculate totals from Categories 1 and 2 only.

The examples show the Foundation Phase BEd LO contribution is converted through the same WSU NSC table (for example, LO 85% contributes 7 points). This is a full Category 3 subject score, not a half-weighted LO value. Bokamoso therefore models it as a programme-specific apsBonusSubjects entry for Life Orientation on the WSU Foundation Phase BEd record only. Ordinary WSU routes continue to exclude LO and retain a 48-point maximum; this BEd route has a derived 56-point maximum. The 2027 brochure's exact-30% overlap remains unresolved and every affected score is flagged for institutional confirmation.

The current official WSU [Admission Requirements page](https://www.waltersisulu.ac.za/index.php/en/study-with-us/undergraduate-programmes/new-students/admission-requirement) also says Category 3 is used only when the qualification includes LO in the calculation, and identifies it as one subject. This supports the programme-specific treatment but does not correct the separate 30% overlap.

Regression coverage already verifies:
- an ordinary WSU result excludes LO and retains a 48-point maximum;
- the 2027 Foundation Phase BEd route includes LO separately as Category 3, awards the full NSC band points, and raises the maximum to 56; and
- a counted 30% mark keeps the result in institutional review because the printed table overlaps at that boundary.

Primary intake source: [WSU 2027 Undergraduate Information Brochure & Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf), printed pages 4–5.
