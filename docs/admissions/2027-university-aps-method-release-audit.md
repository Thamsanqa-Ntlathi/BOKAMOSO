# 2027 public-university APS method release audit

**Review date:** 26 December 2026  
**Scope:** the NSC school-mark scoring methods configured in Bokamoso for all 26 South African public universities. This is an APS-method audit, not a programme catalogue or application-status audit.

## Release standard

A university is not counted as fully verified merely because a formula is present in code. A release-ready method needs an authoritative, intake-relevant source that defines:

1. the complete percentage-to-points conversion, including every boundary;
2. the number and selection of counted subjects;
3. compulsory subject groups and how programme-required subjects are forced into the basket;
4. Life Orientation inclusion, exclusion, weighting or cap;
5. bonus points, weighted scores, pre-selection scores and faculty-specific alternatives; and
6. the scope and intake year of the rule.

Where any of these is unresolved, the calculator must expose the limitation and must not turn an estimate into a definitive eligibility decision. Where the institutional method is pending, the score maximum remains zero and no APS is calculated.

## University-by-university status

| University | Calculator state | Current method / remaining release issue |
|---|---|---|
| UCT | Configured; faculty-score scope limited | Six best NSC percentages, excluding LO and Advanced Programme subjects; English and programme-required subjects must be counted; below 40% scores zero. Health Sciences and Science use faculty-specific FPS constructions; Health Sciences also incorporates NBT results. Bokamoso's subject APS is not the full faculty selection score. |
| Wits | Configured | Best seven including LO; English and programme-specific subjects are compulsory; English and pure Mathematics have additional points, while Maths Literacy does not receive the Mathematics bonus. Keep programme/faculty requirements distinct from the general score. |
| UP | Configured; subject-selection rule provisional | Six recognised 20-credit subjects, excluding LO, on the seven-point scale. The 2026 official Faculty of Economic and Management Sciences brochure says “any six” recognised subjects, while the 2027 general wording does not say how to choose them when more than six are available. It does not confirm “highest six”; Bokamoso keeps that estimate provisional and sends affected results to review. |
| UJ | Configured | Six highest school-subject ratings, excluding LO; required programme subjects must be included; Maths Paper 3 is excluded. Programme-specific thresholds remain separate. |
| UKZN | Configured; printed top-band discrepancy retained | Six subjects excluding LO; when more than seven subjects were taken, English plus Mathematics/Maths Literacy and the best four other subjects are counted, with no extra-subject bonus. The 2027 prospectus prose says 90–100%=8, while its printed table incorrectly overlaps 80–100%=7. The current official CAES calculator also shows 90–100%=8 but labels itself testing-phase. Bokamoso follows the prose/calculator interpretation and keeps 90%+ results in review until UKZN corrects the prospectus. |
| NWU | Configured; policy-year check retained | Two different official languages plus Mathematics or Mathematical Literacy plus the next three eligible 20-credit subjects; LO excluded; 90–100%=8. The method is grounded in the Council-approved 2025 policy and the 2027 online calculator; confirm any subsequent policy amendment before treating it as a final 2027 institutional guarantee. |
| UWC | Configured | Seven specified components: English, an additional language, Mathematics or Mathematical Literacy, LO and the best three other subjects. Maths Literacy is scored in the other-subject column, not the dedicated Mathematics column. |
| Stellenbosch | Configured as a general average | Best language of instruction plus five other eligible 20-credit subjects, excluding LO; result is an average percentage, not a points-band APS. Some faculties use different selection scores, so this general average must not be presented as every programme's selection score. |
| CPUT | Configured; programme-specific methods | Three qualification-dependent methods are implemented: six highest eligible percentages; English + double Mathematics + double Physical Sciences + one other; or English + double Mathematics + double Accounting + three others. LO is excluded. The selected programme must determine the method. |
| CUT | Configured; below-30 gap and selection-test route held for review | Best six academic subjects plus one LO point; the 2026 Calendar's current NSC table starts at 30–39%=2 and does not define 0–29%, which Bokamoso provisionally scores as 0 with review. The Calendar says 22–26 totals must undergo a selection test and requires LO Level 4; below 22 in July/later NSC will not be admitted unless improved. Current webpage phrases 22–26 testing as potentially required. Results in the 22–26 band remain review-only; 40–49% English with 27+ points is also discretionary Dean review. |
| DUT | Configured; 2027 general method verified | 2027 Study Opportunities guide confirms the top six, LO excluded, 0–29%=1 through 80–100%=7. Weighted Screen Arts and route-specific English-plus-five baskets are kept outside the general calculator. |
| MUT | **Pending — no score** | Current general admissions page says best five but omits the 0–39% conversion and universal LO rule. Current ICT route uses best six and conflicts with the 2026 prospectus threshold. A complete, dated institutional rule is needed. See [MUT audit](2027-mut-aps-audit.md). |
| NMU | Configured as Applicant Score | Six 20-credit subject percentages (out of 600), excluding LO, with required language and Mathematics/Maths Literacy/Technical Mathematics components. A separate +7 school-quintile bonus is conditional. This is an Applicant Score, not a conventional banded APS. |
| Rhodes | Configured | Six subject percentages divided by ten; LO excluded from the score but a separate minimum LO result and NSC bachelor endorsement apply. Required programme subjects must be included. |
| SMU | **Pending — no score** | Current Medicine/Dentistry pages use a complete 1–7 NSC table but different APS minima (38/37) and separate pre-selection scores (29/23); pages do not state a 2027 intake. Pharmacy uses a live 8-point table only for 50–100%, with BPRA01/BPHA01 code conflict. Current Nursing page says APS 25 or first-four combined 16, while the programme page says 21 plus Computer Literacy. Health Care Sciences and Science/Technology publish programme-level subject points without a common NSC percentage conversion. See [SMU audit](2027-smu-aps-audit.md). |
| SPU | **Pending — no score** | 2027-labelled third-party prospectus evidence is not authenticated through an inspectable SPU-controlled source; the official prospectus short-link cannot currently be inspected. Counted-subject selection, bonus stacking and LO aggregation are unresolved. See [SPU audit](2027-spu-aps-audit.md). |
| TUT | Configured; subject-selection rule provisional | 2027 method excludes LO and Level 1 (0–29%) marks and requires at least six NSC subjects. The accessible official guide does not explicitly say which six to select when more than six eligible subjects are entered; Bokamoso provisionally uses the highest six and flags the result. |
| UNISA | Configured; 2027 method | Six recognised 20-credit NSC subjects using the seven-point scale; LO is excluded as a 10-credit subject. Qualification-specific requirements and capacity/selection are separate from the score. |
| UFS | Configured; 2027 method source-checked | The official Undergraduate Prospectus 2027, printed page 50, confirms the six-best academic subject rule, 0–29%=0, 30–39%=2 through 90–100%=8, and a separate +1 LO point from 60%. Programme subject minima and merit selection remain separate. See [UFS 2027 AP audit](2027-ufs-aps-audit.md). |
| UFH | **Pending — no score** | Live 2027 production admissions page confirms a seven-point scale and exposes seven required input pairs (two languages, Mathematics, LO and three “Select 1” subjects), but does not publish the complete conversion or explain how the three subject slots are selected when more subjects are available. LO contribution outside the explicitly described faculty scope remains unresolved. See [UFH audit](2027-ufh-aps-audit.md). |
| UL | Configured; 100% boundary provisional | Six recognised 20-credit subjects selected around faculty programme requirements; LO excluded. The general 2027 NSC table states 80–99%=7 but does not define exactly 100%. A separate table for non-NSC examinations contains an NSC 8 (90–100%) equivalence for foreign/external conversion; it is not the general NSC APS table and is not applied to South African NSC marks. Bokamoso provisionally assigns 7 at exactly 100% and flags it for confirmation. |
| UMP | **Pending — no score** | The 2026 Almanac confirms a seven-subject structure (two languages, Mathematics/Maths Literacy, LO and three programme-dependent electives) but does not give a complete conversion or general LO weighting. The current Foundation Phase BEd page alone halves LO; this cannot be generalised to all programmes or treated as a confirmed 2027 rule. The 2027 application page confirms the cycle but does not resolve scoring. See [UMP audit](2026-ump-audit.md). |
| UNIVEN | Configured; 2027 method | Best seven subjects excluding LO; marks below 40% earn no APS points; included percentages are divided by ten. General degree entry and programme-specific subject requirements are checked separately. |
| UNIZULU | **Pending — no score** | 2026 faculty handbooks show different subject baskets and scales; a 2027-labelled external copy lacks confirmed provenance and omits key universal rules. The official current registrar-linked brochure remains 2025/2026. No common 2027 method is established. See [UNIZULU audit](2027-unizulu-aps-audit.md). |
| VUT | **Pending — no score** | 2027 faculty prospectuses publish partial, faculty-specific tables, but counted-subject selection, bonus stacking and cross-faculty scope remain unresolved. NC(V) routes are distinct from NSC APS and are not scored by this calculator. See [VUT audit](2027-vut-audit.md). |
| WSU | Configured; exact-30 boundary unresolved; Education LO exception source-verified | General APS: English plus another language and the best four remaining subjects; LO excluded. The official 2027 brochure's Category 3 example explicitly adds the full LO band points for Foundation Phase BEd only; Bokamoso applies that as a course-specific extra subject, with a 56-point maximum, while ordinary routes remain out of 48. The printed table still overlaps at exactly 30% (Level 1 says 00–30; Level 2 says 30–39); Bokamoso provisionally uses Level 2 and flags affected results. |

## Current completion assessment

- **26/26** public universities are represented in the directory.
- **19/26** have a configured general or programme-specific scoring method.
- **7/26** remain safely unscored: MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT.
- The 19 configured methods are **not all release-clean**. Explicitly documented provisional or scope limitations remain for UCT, UP, UKZN, NWU, Stellenbosch, CUT, TUT, UL and WSU, among other programme-specific limitations.
- Therefore, “19 configured” must not be described as “19 fully verified.” A method's presence in the calculator is an implementation fact, not proof that every intake, faculty and qualification variant is settled.

## Work required to reach 100%

1. Obtain authoritative written or published clarification for each of the six pending universities; do not infer missing bands, subject baskets or LO treatment.
2. Close the explicit boundary/selection issues in the configured methods: UP and TUT subject selection; UKZN's 90% band; CUT below-30 treatment; UL at 100%; WSU exactly 30%; and NWU's applicable policy version.
3. Confirm faculty/programme variants for UCT, Stellenbosch, CPUT, SMU and VUT without collapsing different selection scores into one institutional APS.
4. For each resolved rule, add exact boundary tests, missing/extra-subject tests, LO tests, required-subject tests and programme-specific exceptions.
5. Run the full admission test suite and production build on the final branch head; review the resulting learner-facing score labels and caveats.

**Stop condition:** University APS work is 100% complete only when every one of the 26 universities has a current, authoritative method or an explicitly documented institution-confirmed non-APS route, every relevant faculty/programme exception is modelled or clearly excluded, all boundary tests pass, and no learner receives a score or eligibility conclusion based on an unresolved rule.
