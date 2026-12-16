# 2027 public-university APS verification board

**Last reviewed:** 16 December 2026  
**Scope:** the seven public universities whose institution-wide APS/AP/AS calculators remain disabled.  
**Rule:** a programme's published APS minimum is not enough to activate a university-wide calculator. A method is enabled only when the current official source establishes the scale, counted subject set, bonus treatment, Life Orientation treatment and any route-specific deviations.

## Current coverage

| Institution | Programme leads | Current evidence | Blocking question | Safe product state |
|---|---:|---|---|---|
| DUT | 27 | 2027 FAQ and programme leaflets publish route-specific APS formulas. The 9 November CAO amendment notice revises Sport Science, Pulp and Paper, and adds/updates several engineering and tourism routes, but still no university-wide APS method. | Does DUT have a common institutional APS, or must Bokamoso support qualification-specific methods? Confirm the general formula, counted-subject rules and LO treatment across faculties. | Pending; 27 route records are research leads only. |
| MUT | 19 | General page says faculty aggregates use the best five; the 2027 CAO Handbook and ICT material expose exceptions or different subject counts. Its points table omits lower marks and does not establish a common LO rule. | What is the authoritative 2027 points table below 40%, and how do LO and faculty exceptions apply across all qualifications? | Pending; no points or eligibility output. |
| SMU | 19 | Medicine, Dentistry, Pharmacy, Health Care Sciences and Science/Technology publish different conversions, baskets and/or pre-selection conditions. Some current pages do not identify the 2027 intake; a Pharmacy qualification code conflicts. | Can SMU provide a school/qualification-specific 2027 scoring specification, full conversion tables and resolved programme identifiers? | Pending; research leads only. |
| SPU | 8 | Official SPU page links its latest undergraduate prospectus as a 2026 document. The 2026 material and official calculator image show base points, Mathematics and Home Language bonuses, and separate LO points. A 2027 prospectus copy is on a third-party host, not yet verified through an inspectable SPU-controlled source. | Confirm the 2027 prospectus and official calculator's seven-subject aggregation, bonus-slot rules and LO points through a current SPU-controlled source. | Pending; the eight catalogue records remain historical 2026 references. |
| UFH | 41 | Live 2027 page shows seven inputs and says NSC seven-point scale; the 2027 guide gives programme thresholds and a Management/Commerce LO cap. The 2026 General Prospectus contains a distinct University APS 0–8 table and LO cap. | Does the 2026 University APS conversion remain valid for 2027? What are the 2027 cross-faculty LO and extra-subject rules? | Pending; 41 official 2027 programme leads are review-only. See `2027-ufh-aps-audit.md`. |
| UNIZULU | 19 | 2026 faculty handbooks describe different systems: some use an 8-point scale with four designated plus two recognised subjects; Science uses six best on a 1–7 scale; Humanities has a five-designated-subject route. Current Computer Science pages conflict on APS and Mathematics minimums. | Which faculty rule applies to each 2027 route, and which current official source resolves the conflicting Computer Science thresholds? | Pending; no common calculator or eligibility output. |
| VUT | 46 | 2027 programme brochure gives route-specific totals and only a partial 40–99% table. The explicit six-subject/LO-excluded rule appears for Information Technology, not across all faculties. | What are the missing 0–39% and 100% values, and which subject-counting/LO rule applies to each faculty and qualification? | Pending; 46 programme research leads only. |

**Total:** 179 programme research leads across seven pending institutions. These are discovery references, not confirmed matches or admissions offers.

## Work order

1. **DUT:** resolve whether the scoring architecture must be qualification-specific. The latest CAO amendment notice is now incorporated into 27 programme records; the institution-wide points calculation and subject-selection rules remain unresolved.
2. **VUT:** close the conversion-table gaps and separate faculty rules. It has the largest pending research catalogue (46 routes).
3. **MUT:** reconcile the general best-five statement with the ICT best-six route and establish the lower-band and LO rules.
4. **UFH:** request a 2027 confirmation of the exact university conversion and seven field rules; the source conflict is documented.
5. **UNIZULU:** map each faculty handbook to a current programme route and resolve the Computer Science conflict.
6. **SMU:** model the schools' different scoring/pre-selection methods only after a complete authoritative table and programme identifiers are available.
7. **SPU:** obtain an inspectable 2027 prospectus/calculator from an SPU-controlled source before promoting the third-party copy.

This order is a research sequence, not a claim that one institution is more important to applicants.

## Release gates for each pending institution

Before changing `method: 'pending'`:
- Verify the source is current for the 2027 intake and hosted or directly linked by the institution.
- Transcribe the full mark-to-point scale, including 0%, 29/30%, 89/90% and 100% boundaries.
- Confirm exactly which subjects count, whether subjects are compulsory or selected from the best remaining set, and what happens when more subjects are entered.
- Confirm Life Orientation's inclusion, exclusion, cap or separate point scale.
- Identify any faculty/qualification-specific formulas, bonuses, pre-selection scores, tests, capacity restrictions and exceptions.
- Store the source, intake year and unresolved caveats alongside the affected programme record.
- Add calculator regression tests for every band boundary and each compulsory subject/bonus rule.
- Keep ambiguous routes in review rather than allowing a provisional score to create a qualify/miss outcome.

## Existing safety invariants

The admissions test suite checks that all seven pending universities:
- return a score total of zero and maximum of zero;
- count no learner subjects;
- explain that the method is unverified;
- never turn high marks into an APS deficit or an eligibility decision; and
- keep their programme leads at review-only status.

The source register remains the evidence log; this board is only a work queue. It should be updated when an official source resolves a blocker, not when a third-party summary repeats an old formula.
