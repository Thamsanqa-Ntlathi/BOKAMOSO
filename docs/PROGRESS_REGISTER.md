# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest repository head: `38f162e2ad10b41c478e365a8b163c5bc443a37d` (validation pending)  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; the current audit tracks 26 universities with a mix of verified general methods and pending methods; programme-level audit remains incomplete | The 26-university register now records current general-method evidence and caveats. MUT remains pending: its current official page confirms best five and the points matrix but does not settle LO treatment, while older official rules differ on subject count. UMP's seven-subject formula with LO halved is verified for the BEd Foundation Phase programme only; do not generalise it to every qualification without matching programme evidence. Next: retain these safeguards and proceed with the TVET programme inventory |
| 2 | TVET programme coverage | Directory contains 50 college entries; official-source programme inventory covers seven Limpopo colleges and initial programme discovery across all eight Gauteng colleges; Gauteng campus/intake QA is now underway | CJC programme-to-campus catalogue and Westcol's programme-specific admission policy are captured. Further QA added EEC's dated 2020 admission policy (historical; revalidation required), EWC's programme-level campus/duration/level catalogue, SWGC's Council admissions policy and detailed entry rules, plus refreshed TNC/TSC/Sedibeng intake and subject rules. Continue remaining Gauteng campus/intake reconciliation and resolve Limpopo evidence gaps |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 currently has 21 changed files. Latest fully validated PR head `2258e3211c0b833dcf56cfa40640ec7483011754` passed push run #195 and pull-request run #196; later QA commits pending | Inspect the latest Actions run and require validation on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- Commit `5e307a990e40c4ec454322c337407ec99c041516` passed push run #163 and PR run #164. UP audit update `bd9892ddf3dd8bd1be57bc9e60c6c3db7f5c4a79` passed runs #167–168. DUT implementation commits `0a579ebd2f65a26c65de31b1584654c1f1ff2755` and `6f1ec5d6123b90f685e6099326afb9465e9ffb25` passed push runs #169–170. The latest fully validated head `2258e3211c0b833dcf56cfa40640ec7483011754` passed push run #195 and pull-request run #196. Subsequent Gauteng QA commits are awaiting their own checks.
- The repository has a GitHub Actions validation workflow triggered by pushes to the working branch and pull requests targeting `main`. It runs data validation, lint, and build.
- The current TVET file contains 50 directory entries, but programme-level availability is not yet comprehensively verified. Use `APS_AUDIT.md` as the current institution-by-institution APS evidence register. UMP's seven-subject / half-LO calculation is confirmed for BEd Foundation Phase only, not as a universal formula. MUT remains calculator-disabled pending explicit confirmation of subject count and LO treatment.

## TVET programme research — first batch

Created [`docs/TVET_PROGRAMME_INVENTORY.md`](TVET_PROGRAMME_INVENTORY.md) with official-source programme discovery for seven Limpopo colleges and the full Gauteng batch: Tshwane North, Tshwane South, Ekurhuleni East, Ekurhuleni West, Sedibeng, South West Gauteng, Central Johannesburg and Western (Westcol). Mopani has a current 2026/2027 prospectus with campus-level NC(V), NATED and occupational lists. The Limpopo records remain partial where current campus/intake detail is missing. All eight Gauteng records have initial evidence but remain partial pending campus/intake verification. Tshwane South and South West Gauteng have NATED phase-out/transition notices that must be reflected in matching. Lephalale's identity is confirmed by DHET but its programme evidence remains pending. No programme is marked as currently open for a 2027 intake solely from a general catalogue.

## Research batch register

Add one row per batch. Never mark a whole institution complete when only one programme has been checked.

| Date checked | Institution | Programme / method | Intake year | Status | Official source | Reviewer notes |
|---|---|---|---|---|---|---|
| 2026-12-06 | University of Pretoria | General 2027 APS method | 2027 | Verified | UP 2027 faculty admission regulations | Six recognised 20-credit subjects; LO excluded; NSC 1–7 scale; max 42. Programme audit remains incomplete. |

## Status definitions
- **Verified** — all required fields supported by a current official source and passed validation.
- **Partially verified** — some fields supported; at least one required field remains unconfirmed.
- **Pending** — not yet researched or no adequate official source found.
- **Conflicting** — official sources disagree; do not publish as confirmed.
- **Blocked** — requires a decision, permission, or missing input.

## Reporting rule
Only changes since the previous checkpoint count as **new**. Include commit SHA and current CI result in each report.
