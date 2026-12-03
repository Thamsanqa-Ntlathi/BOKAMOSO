# BOKAMOSO — University Admissions Verification Tracker

Purpose: verify admission scoring and programme requirements against each institution's official 2027 admissions material before enabling eligibility claims.

## Verification standard

A university is not considered verified merely because a general APS formula is known. Verification must cover:
1. Official scoring formula and applicable qualification type.
2. Number and selection of subjects counted.
3. Life Orientation treatment.
4. Language and Mathematics/Mathematical Literacy rules.
5. Faculty- or programme-specific score adjustments.
6. Exact programme APS and subject-level thresholds.
7. Additional selection requirements (NBTs, portfolios, interviews, tests, capacity limits).
8. Official source URLs, document year and date checked.

**Safety rule:** BOKAMOSO must never say that a learner is admitted or guaranteed a place. It may only say that entered marks appear to meet verified published minimum requirements. Unknown or incomplete rules must produce an "Information not verified" result, not a guessed score.

## Universities currently represented in the application

| Institution | General scoring method | 2027 verification status | Programme audit |
|---|---|---|---|
| University of Cape Town (UCT) | UCT-specific APS/FPS | Partially documented; re-check against 2027 prospectus | Not complete |
| University of the Witwatersrand (Wits) | Wits-specific weighted score | Not verified in this branch | Not complete |
| University of Pretoria (UP) | Standard 7-point APS is currently configured | Not verified in this branch | Not complete |
| University of Johannesburg (UJ) | Six-subject NSC APS; LO excluded | General formula partially checked | Not complete |
| University of KwaZulu-Natal (UKZN) | UKZN-specific score currently configured | Not verified in this branch | Not complete |
| North-West University (NWU) | Standard 8-point APS currently configured | Not verified in this branch | Not complete |
| University of the Western Cape (UWC) | UWC-specific weighted score | Not verified in this branch | Not complete |
| Stellenbosch University | Stellenbosch-specific average currently configured | Not verified in this branch | Not complete |
| Cape Peninsula University of Technology (CPUT) | Pending | Not verified | Not complete |
| Central University of Technology (CUT) | Pending | Not verified | Not complete |
| Durban University of Technology (DUT) | Pending | Not verified | Not complete |
| Mangosuthu University of Technology (MUT) | Pending | Not verified | Not complete |
| Nelson Mandela University (NMU) | Pending | Not verified | Not complete |
| Rhodes University | Pending | Not verified | Not complete |
| Sefako Makgatho Health Sciences University (SMU) | Pending | Not verified | Not complete |
| Sol Plaatje University (SPU) | Pending | Not verified | Not complete |
| Tshwane University of Technology (TUT) | Pending | Not verified | Not complete |
| University of South Africa (UNISA) | Pending | Not verified | Not complete |
| University of the Free State (UFS) | Pending | Not verified | Not complete |
| University of Fort Hare (UFH) | Pending | Not verified | Not complete |
| University of Limpopo (UL) | Pending | Not verified | Not complete |
| University of Mpumalanga (UMP) | Pending | Not verified | Not complete |
| University of Venda (UNIVEN) | Pending | Not verified | Not complete |
| University of Zululand (UNIZULU) | Pending | Not verified | Not complete |
| Vaal University of Technology (VUT) | Pending | Not verified | Not complete |
| Walter Sisulu University (WSU) | Pending | Not verified | Not complete |

## University of Johannesburg (UJ)

Admission year: 2027  
Verification status: Partially verified — general NSC score only.

### General NSC scoring
- UJ's 2027 undergraduate prospectus describes an APS based on six school subjects.
- Life Orientation is excluded.
- The NSC achievement scale is: 80–100% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1.
- Six subjects on this scale yield a theoretical maximum of 42.

### Programme-specific requirements
- APS thresholds and required subject levels vary by qualification.
- English, Mathematics and Mathematical Literacy must be checked against the individual programme entry; they must not be treated as interchangeable unless UJ explicitly allows it.
- Meeting published minimum requirements does not guarantee selection or admission.

### BOKAMOSO implementation notes
- The general NSC score should use six eligible subjects and exclude Life Orientation.
- Keep programme subject requirements separate from the general APS total.
- Do not infer that every programme requires the same English or Mathematics level.
- The current course catalogue still needs a programme-by-programme comparison with the 2027 UJ tables.

### Official sources
- [UJ 2027 Undergraduate Prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf)
- [UJ 2027 Undergraduate Programmes and Admission Requirements](https://www.uj.ac.za/wp-content/uploads/2021/10/undergrad-programmes-2027_-mar-2026.pdf)
- [UJ Undergraduate Admissions](https://www.uj.ac.za/admission-aid/undergraduate/)

### Remaining work
- Verify every UJ course represented in `src/data/courses.ts` against the exact 2027 programme entry.
- Record the exact APS, English level, Mathematics/Mathematical Literacy acceptance and level, compulsory subjects and selection criteria.
- Verify any special calculation exceptions before treating the general six-subject formula as sufficient.

## Implementation progress — 3 December 2026

- Valid 0% marks are retained by the APS input validation and the learner wizard.
- Course matching now distinguishes missing compulsory subject marks as **incomplete information**, rather than treating them as failed requirements.
- The near-match rule now limits a subject shortfall to 10 percentage points when APS is already met; a larger subject gap is not labelled close.
- Results labels now describe meeting a listed minimum rather than claiming admission or guaranteed qualification.
- A build-validation GitHub Actions workflow has been added for the APS development branch. Its run has not yet been confirmed.

## Known implementation risks requiring correction

- Missing subject marks must not be treated as failed requirements. (Implemented in the course-matching status; further validation still required.)
- A valid mark of 0 must not disappear from profile validation or score calculation.
- A "close" result must not be awarded for a large subject shortfall. (The matching rule now limits this to a maximum 10-percentage-point subject gap.)
- Course alternatives must be based on verified subject and programme data, not broad name-keyword similarity.
- Pending or unverified university methods must not produce a numeric APS or qualification-match claim.
- Current course catalogue entries are broad groupings in places (for example, "all engineering programmes") and must be split where official programme requirements differ.
- Subject substitutions (Mathematics/Mathematical Literacy, Physical/Technical Sciences, Life/Agricultural Sciences) must only be allowed where the specific official programme entry permits them.

Last reviewed: 3 December 2026.
