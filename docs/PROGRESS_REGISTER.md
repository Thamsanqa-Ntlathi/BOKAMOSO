# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest inspected head at this checkpoint: `bd9892ddf3dd8bd1be57bc9e60c6c3db7f5c4a79`  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; the current audit tracks 26 universities with a mix of verified general methods and pending methods; programme-level audit remains incomplete | DUT and UP general NSC methods are now verified; UFH and UNIZULU have configured methods with supporting audit notes. MUT remains pending on LO treatment and UMP remains pending on a universal method. Next: reconcile remaining MUT and UMP evidence, then move to TVET programmes |
| 2 | TVET programme coverage | Directory contains 50 public colleges; programme-level coverage remains to be expanded and verified | Build a college-by-college programme inventory from official college sources |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 has 20 changed files; commit `5e307a9` passed both push run #163 and PR run #164. UP audit update `bd9892d` passed CI runs #167–168; the new DUT method correction is being committed and will require fresh validation | Inspect the latest Actions run and require validation on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- Commit `5e307a990e40c4ec454322c337407ec99c041516` passed GitHub Actions push run #163 and PR run #164 (data validation, lint, TypeScript/build). UP audit update `bd9892ddf3dd8bd1be57bc9e60c6c3db7f5c4a79` passed push run #167 and PR run #168. The current DUT correction is the next validation target.
- The repository has a GitHub Actions validation workflow triggered by pushes to the working branch and pull requests targeting `main`. It runs data validation, lint, and build.
- The current TVET file contains 50 directory entries, but programme-level availability is not yet comprehensively verified. Use `APS_AUDIT.md` as the current institution-by-institution APS evidence register.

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
