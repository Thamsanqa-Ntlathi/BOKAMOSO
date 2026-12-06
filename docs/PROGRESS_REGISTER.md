# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest source/data checkpoint before this register refresh: `4a6b9682e4688f2e2ca4663db32f0582aa3b94f4`  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; the current audit tracks 26 universities with a mix of verified general methods and pending methods; programme-level audit remains incomplete | DUT, UP, UFH and UNIZULU general APS methods are verified and aligned in the audit summary. MUT remains pending because the institution-wide best-five rule does not clearly resolve LO treatment across programmes; UMP remains pending because its formulas vary by programme. Next: resolve MUT/UMP or explicitly retain them as institution-specific/pending, then proceed to TVET programmes |
| 2 | TVET programme coverage | Directory contains 50 public colleges; programme-level coverage remains to be expanded and verified | Build a college-by-college programme inventory from official college sources |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 has 20 changed files; UP update `bd9892d` passed runs #167–168. DUT code updates `0a579eb` and `6f1ec5d` passed push runs #169 and #170; the audit/register follow-up commits `1154c8f`, `114c569` and `4a6b968` require final branch-head validation | Inspect the latest Actions run and require validation on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- Commit `5e307a990e40c4ec454322c337407ec99c041516` passed push run #163 and PR run #164. UP audit update `bd9892ddf3dd8bd1be57bc9e60c6c3db7f5c4a79` passed runs #167–168. DUT implementation commits `0a579ebd2f65a26c65de31b1584654c1f1ff2755` and `6f1ec5d6123b90f685e6099326afb9465e9ffb25` passed push runs #169–170. The subsequent audit/status reconciliation commits need final PR-head validation.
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
