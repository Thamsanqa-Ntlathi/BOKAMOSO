# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest repository head: pending next commit (MUT scoring safeguard and APS audit correction)  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; the current audit tracks 26 universities with a mix of verified general methods and pending methods; programme-level audit remains incomplete | The 26-university register now records current general-method evidence and caveats. MUT's general page confirms best five and the points matrix, but does not settle LO treatment across programmes; numeric calculator is disabled pending confirmation. UMP's seven-subject formula with LO halved is verified for BEd Foundation Phase only; university-wide method remains pending. These safeguards are now reflected in the calculator directory and audit. Next: continue university programme-level requirement verification |
| 2 | TVET programme coverage | Directory contains 50 college entries; official-source programme inventory covers seven Limpopo colleges and initial programme discovery across all eight Gauteng colleges; Gauteng campus/intake QA is now underway | CJC programme-to-campus catalogue and Westcol's programme-specific admission policy are captured. Further QA added EEC's dated 2020 admission policy (historical; revalidation required), EWC's programme-level campus/duration/level catalogue, SWGC's Council admissions policy and detailed entry rules, plus refreshed TNC/TSC/Sedibeng intake and subject rules. Continue remaining Gauteng campus/intake reconciliation and resolve Limpopo evidence gaps |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 currently has 21 changed files. Latest fully validated PR head `2258e3211c0b833dcf56cfa40640ec7483011754` passed push run #195 and pull-request run #196; later QA commits pending | Check the Letaba documentation commit's push and pull-request Actions runs; require both to pass on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- Commit `5e307a990e40c4ec454322c337407ec99c041516` passed push run #163 and PR run #164. UP audit update `bd9892ddf3dd8bd1be57bc9e60c6c3db7f5c4a79` passed runs #167–168. DUT implementation commits `0a579ebd2f65a26c65de31b1584654c1f1ff2755` and `6f1ec5d6123b90f685e6099326afb9465e9ffb25` passed push runs #169–170. The latest inspected head `1739cb044eb2ea72b157b7ad729044d429ffe47d` passed push run #213 and pull-request run #214. A follow-up MUT scoring safeguard is being committed and requires its own CI checks.
- The repository has a GitHub Actions validation workflow triggered by pushes to the working branch and pull requests targeting `main`. It runs data validation, lint, and build.
- The current TVET file contains 50 directory entries, but programme-level availability is not yet comprehensively verified. Use `APS_AUDIT.md` as the current institution-by-institution APS evidence register. UMP's seven-subject / half-LO calculation is confirmed for BEd Foundation Phase only, not as a universal formula. MUT remains calculator-disabled pending explicit confirmation of its general subject pool and LO treatment.

## TVET programme research — first batch

Created [`docs/TVET_PROGRAMME_INVENTORY.md`](TVET_PROGRAMME_INVENTORY.md) with official-source programme discovery for seven Limpopo colleges and the full Gauteng batch: Tshwane North, Tshwane South, Ekurhuleni East, Ekurhuleni West, Sedibeng, South West Gauteng, Central Johannesburg and Western (Westcol). Mopani has a current 2026/2027 prospectus with campus-level NC(V), NATED and occupational lists. The Limpopo records remain partial where current campus/intake detail is missing. All eight Gauteng records have initial evidence but remain partial pending campus/intake verification. Tshwane South and South West Gauteng have NATED phase-out/transition notices that must be reflected in matching. Lephalale's DHET identity/campus details are confirmed; its official 2026 social post supplies a historical programme lead, but current intake verification remains pending. Letaba's official site confirms four campuses and programme-family counts (8 NC(V), 10 NATED). Its production course-detail page exposes a Business Management NATED entry rule (Grade 12 in relevant field with APS 24, or relevant NC(V) L4, or N4 Introductory Certificate); this is course-specific, not college-wide. A richer catalogue exists on a dev subdomain, but is flagged as preview-only pending college confirmation. DHET's 2026 occupational list includes Letaba for Bricklayer, with no campus mapping. No programme is marked as currently open for a 2027 intake solely from a general catalogue.

## Research batch register

Add one row per batch. Never mark a whole institution complete when only one programme has been checked.

| Date checked | Institution | Programme / method | Intake year | Status | Official source | Reviewer notes |
|---|---|---|---|---|---|---|
| 2026-12-06 | University of Pretoria | General 2027 APS method | 2027 | Verified | UP 2027 faculty admission regulations | Six recognised 20-credit subjects; LO excluded; NSC 1–7 scale; max 42. Programme audit remains incomplete. |
| 2026-12-06 | Lephalale TVET College | 2026 programme discovery | 2026 | Partially verified | DHET institutional register; college's official 2026 LinkedIn intake notice | Two campuses verified by DHET. Official college post lists NC(V) Office Administration, Hospitality, Engineering and Related Design (Fitting and Fabrication), Electrical Infrastructure Construction, and Report 191 N4 Electrical/Mechanical Engineering. Historical 2026 evidence only; no current 2027 availability inferred. |
| 2026-12-06 | Letaba TVET College | Programme-family, Business Management entry rule and occupational participation | 2026 | Partially verified | Official Letaba NC(V)/NATED pages, Business Management course detail and DHET 2026 occupational qualifications list | Four campuses and advertised counts of eight NC(V)/ten NATED courses confirmed. Production site exposes one NATED Business Management rule: Grade 12 in relevant field with APS 24, relevant NC(V) L4 or N4 Introductory Certificate. Development-subdomain catalogue is preview-only pending confirmation. DHET 2026 list includes Letaba for Bricklayer; campus/intake not specified. |

## Status definitions
- **Verified** — all required fields supported by a current official source and passed validation.
- **Partially verified** — some fields supported; at least one required field remains unconfirmed.
- **Pending** — not yet researched or no adequate official source found.
- **Conflicting** — official sources disagree; do not publish as confirmed.
- **Blocked** — requires a decision, permission, or missing input.

## Reporting rule
Only changes since the previous checkpoint count as **new**. Include commit SHA and current CI result in each report.


## APS verification update — 6 December 2026

- **MUT:** current general admissions page confirms best five subjects and the 8-point matrix, but does not explicitly establish Life Orientation treatment for all programmes. Some programme-specific pages contain their own LO exclusions and older general rules differ on subject count. Numeric calculator disabled pending direct institutional confirmation; no universal rule inferred.
- **UMP:** the seven-prescribed-subject calculation with Life Orientation halved is confirmed for BEd Foundation Phase only. General university-wide formula remains pending.
- Latest validation checkpoint before this safeguard: commit `1739cb044eb2ea72b157b7ad729044d429ffe47d`, push run #213 passed and PR run #214 passed. Follow-up changes must pass both checks before release.
