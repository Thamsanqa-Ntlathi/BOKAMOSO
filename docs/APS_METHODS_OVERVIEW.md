# APS calculation methods, sources and verification state

**Current code snapshot:** 30 December 2026  
**Runtime source of truth:** `src/data/universities.ts` and `src/lib/aps.ts`  
**Validation command:** `npm run validate:data`

BOKAMOSO contains **26 public-university directory entries and 26 configured institution-level APS/AP/AS methods**. There are **zero institutions with `method: 'pending'`** in the current directory. The data validator checks that every configured directory method has a corresponding calculation branch and a positive maximum.

This is an implementation-status statement, not a claim that every university's full admission-selection process is settled. Several methods contain provisional boundaries, faculty-specific variants or limited source scope. The course matcher must retain `review` status whenever programme rules are incomplete or conflicting; a configured base score is not an admission offer.

## Current university method register

| Institution | Directory ID | Calculation method | Maximum shown in directory |
|---|---|---:|---:|
| University of Cape Town | `uct` | `uct` | 600 |
| University of the Witwatersrand | `wits` | `wits` | 56 |
| University of Pretoria | `up` | `standard7` | 42 |
| University of Johannesburg | `uj` | `standard7` | 42 |
| University of KwaZulu-Natal | `ukzn` | `standard8` | 48 |
| North-West University | `nwu` | `nwu` | 48 |
| University of the Western Cape | `uwc` | `uwc` | 65 |
| Stellenbosch University | `maties` | `maties` | 100 |
| Cape Peninsula University of Technology | `cput` | `cput` | 80 |
| Central University of Technology | `cut` | `cut` | 49 |
| Durban University of Technology | `dut` | `standard7` | 42 |
| Mangosuthu University of Technology | `mut` | `mut` | 40 |
| Nelson Mandela University | `nmu` | `nmu` | 607 |
| Rhodes University | `ru` | `rhodes` | 60 |
| Sefako Makgatho Health Sciences University | `smu` | `smu` | 49 |
| Sol Plaatje University | `spu` | `spu` | 56 |
| Tshwane University of Technology | `tut` | `tut` | 42 |
| University of South Africa | `unisa` | `unisa` | 42 |
| University of the Free State | `ufs` | `ufs` | 49 |
| University of Fort Hare | `ufh` | `ufh` | 52 |
| University of Limpopo | `ul` | `ul` | 42 |
| University of Mpumalanga | `ump` | `ump` | 45.5 |
| University of Venda | `univen` | `univen` | 70 |
| University of Zululand | `uzulu` | `uzulu` | 48 |
| Vaal University of Technology | `vut` | `vut` | 48 |
| Walter Sisulu University | `wsu` | `wsu` | 48 |

There are **24 non-pending method branches** in the calculator switch. Some method families are shared by more than one institution (for example, `standard7` is used by UP, UJ and DUT), while course-level overrides can select a different basket for a particular programme.

## Known limitations that must remain visible

- **UCT:** the calculated school-subject APS is not the full faculty selection score where WPS, NBTs, portfolios, auditions or other assessments are required. Health Sciences includes NBT components that BOKAMOSO does not calculate.
- **Wits:** Health Sciences selection is not represented as a normal APS result.
- **UP and TUT:** subject-selection rules are provisional when a learner enters more eligible subjects than the source explicitly explains.
- **UKZN:** the 2027 prose and current official calculator support the 90–100% eight-point band, but the printed table still conflicts at the upper boundary.
- **NWU:** the calculation follows the Council-approved 2025 policy and 2027 online calculator; subsequent policy amendments must be checked.
- **Stellenbosch:** the general result is an average percentage, not a universal faculty selection score.
- **CPUT:** the method is course-dependent; the selected qualification must determine the formula.
- **CUT:** the published lower boundary and selection-test rules require review in affected cases.
- **MUT:** the published points table omits 0–39%; those marks are provisionally assigned zero with a review note. Programme cards remain review-only where the general basket or Life Orientation scope is not established.
- **Rhodes:** the 2027 percentage-divided-by-ten method is used provisionally, with below-40% marks flagged for source confirmation.
- **SMU:** school-specific baskets and source conflicts remain separate; Nursing, MBChB-ECP and Oral Hygiene variants remain review-only.
- **SPU:** compound Mathematics/Accounting alternatives and bonus aggregation remain review-only where the official rules are not complete.
- **UFS and UFH:** the configured methods use their cited official point tables; programme-specific subject minima and selection rules are still checked separately.
- **UL:** exactly 100% is provisionally handled and flagged because the general 2027 NSC table ends at 99%.
- **UMP:** the half-Life-Orientation weighting is documented on the Foundation Phase BEd page; other routes retain review flags where its application is not explicit.
- **UNIZULU:** the FSAE route uses a distinct six-subject seven-point basket; FHSS, Computer Science and certain CAO-only routes remain review-only.
- **VUT:** the six-subject base score is configured, but faculty/programme bonus aggregation is not automatically applied. Its programme routes remain review-only where the bonus/selection rule is incomplete.
- **WSU:** the printed conversion table overlaps at exactly 30%; the provisional band choice is flagged. The Foundation Phase BEd Life Orientation addition is handled as a course-specific rule.

The limitations above are not equivalent to seven pending university methods. They are residual method-boundary, faculty or programme-level review items on top of configured institution-level calculations.

## Programme catalogue status

The current catalogue contains **519 university programme records across all 26 institutions**. It is a source-backed sample, not a complete transcription of every qualification and specialisation offered nationally. The generated completeness report records missing information explicitly; for example, official programme codes, SAQA IDs, campus details, source dates and closing dates are not present on every record.

Programme routes with conflicting or incomplete requirements must stay `review` / **Confirm with institution**. A score estimate must not be promoted into a definitive eligibility conclusion solely because an institutional method exists.

See:
- [2027 university APS verification register](admissions/2027-university-aps-verification-register.md)
- [2027 APS method release audit](admissions/2027-university-aps-method-release-audit.md)
- [Programme catalogue completeness report](admissions/programme-catalogue-completeness.md)
- [Historical pending-method board and 28 December closure record](admissions/2027-pending-aps-verification-board.md)

## Validation and regression tests

`npm run validate:data` verifies the 26 university records, uniqueness, positive configured maxima, the correspondence between each configured university method and a `computeAps` switch case, and a fail-closed default for unknown methods. `npm run test:admissions` runs the institution and course-matching regression suite, then the chained NSC/integrity, platform, Guide, mobile API and mobile core tests. `npm run test:all` adds the service-worker, TVET directory and maintenance/source-monitor checks.

Do not re-enable a pending method in future without an authoritative, intake-relevant source defining the scale, subject basket, exclusions, Life Orientation treatment and applicable faculty/programme variants. When public sources do not settle a rule, preserve a visible review state rather than guessing.


## Engineering verification addendum — 30 December 2026

The 30 December release includes additional calculator safeguards and regression coverage:

- **Wits:** subject-basket selection ranks candidates by the Wits point contribution, so a pure Mathematics subject is not displaced by a tied raw percentage when its bonus changes the total. The displayed theoretical maximum is profile-specific: 56 when pure Mathematics is entered; 54 for a Maths-Literacy-only profile. This remains a Wits APS estimate, not a Health Sciences selection score.
- **SPU:** the six non-Life-Orientation subjects are selected after the Mathematics and Home Language bonus contributions are applied. The displayed maximum is derived from the selected bonus-bearing subjects plus the separate Life Orientation scale; the regression fixture reaches 56/56 for its perfect seven-subject profile. Multiple Home Languages remain review-flagged because the source does not expressly define bonus stacking.
- **Mark correction:** learners can edit percentage marks directly from Results without restarting the wizard. Updates recalculate the result and persist to the local learner profile.
- **Regression coverage:** perfect eligible profiles are tested against the displayed ceiling for all 26 configured university entries. This verifies internal score/maximum consistency for that fixture; it does not independently prove that every institution's method is fully documented or institution-confirmed.

The 30 December CI run passed the admissions/APS, lint, data-validation, mobile workspace/type checks, browser journeys and production build on the release candidate. Residual policy and boundary questions below remain review-only until supported by authoritative institutional evidence.
