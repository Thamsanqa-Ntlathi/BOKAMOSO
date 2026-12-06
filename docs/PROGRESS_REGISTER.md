# BOKAMOSO Progress Register

Last repository inspection: 2026-12-06 (Africa/Johannesburg)  
Working branch: `aps-accuracy-upgrade`  
Latest inspected head: `5d1290f3886e75a1022050c4d3eb3e2563c1eb87`  
Pull request: [#1 — APS accuracy and course matching safeguards](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/pull/1) (open, draft; not merged)

## Priority queue

| Priority | Workstream | Current state | Next verifiable action |
|---:|---|---|---|
| 1 | University APS methods | In progress; 8 institutions had configured methods in the existing project documentation; remaining methods require official verification | Audit the current APS tracker and close the next unverified method with official evidence and tests |
| 2 | TVET programme coverage | Directory contains 50 public colleges; programme-level coverage remains to be expanded and verified | Build a college-by-college programme inventory from official college sources |
| 3 | University programme requirements | Course data exists; full institution-specific requirements are not yet complete | Work through all 26 universities, recording programme, campus, subjects, selection rules, intake year and sources |
| 4 | Release quality | PR #1 has 17 changed files; latest PR head was not yet build-verified at the time of inspection | Inspect the latest Actions run and require validation on the current head |

## Current verified repository facts
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`
- Default branch: `main`
- Working branch: `aps-accuracy-upgrade`
- PR #1 is open and draft; it has not been merged.
- PR #1's recorded description says a previous TypeScript/build step succeeded before the latest UJ programme-data edits, and that the latest head had not yet been validated.
- The repository has a GitHub Actions validation workflow triggered by pushes to the working branch and pull requests targeting `main`. It runs data validation, lint, and build.
- The project README says the TVET directory lists 50 public colleges and that 18 university APS methods were pending in the original baseline. Reconcile those statements against the latest tracker before using them as live completion counts.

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
