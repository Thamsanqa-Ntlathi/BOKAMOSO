# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest inspected head at this checkpoint: `b6d91785b7d9c907cbe6876c6dc49db74aa86bd7`  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; the current audit tracks 26 universities with a mix of verified general methods and pending methods; programme-level audit remains incomplete | Prioritise the five entries explicitly marked pending in the university summary, then verify implementation against official source evidence |
| 2 | TVET programme coverage | Directory contains 50 public colleges; programme-level coverage remains to be expanded and verified | Build a college-by-college programme inventory from official college sources |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 has 17 changed files; latest inspected head `b6d91785` passed the validation workflow (run #158) | Inspect the latest Actions run and require validation on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- Latest inspected head `b6d91785b7d9c907cbe6876c6dc49db74aa86bd7` passed GitHub Actions run #158 (data validation, lint, TypeScript/build).
- The repository has a GitHub Actions validation workflow triggered by pushes to the working branch and pull requests targeting `main`. It runs data validation, lint, and build.
- The current TVET file contains 50 directory entries, but programme-level availability is not yet comprehensively verified. Use `APS_AUDIT.md` as the current institution-by-institution APS evidence register.

## Research batch register

Add one row per batch. Never mark a whole institution complete when only one programme has been checked.

| Date checked | Institution | Programme / method | Intake year | Status | Official source | Reviewer notes |
|---|---|---|---|---|---|---|
|  |  |  |  | Pending |  |  |

## Status definitions
- **Verified** — all required fields supported by a current official source and passed validation.
- **Partially verified** — some fields supported; at least one required field remains unconfirmed.
- **Pending** — not yet researched or no adequate official source found.
- **Conflicting** — official sources disagree; do not publish as confirmed.
- **Blocked** — requires a decision, permission, or missing input.

## Reporting rule
Only changes since the previous checkpoint count as **new**. Include commit SHA and current CI result in each report.
