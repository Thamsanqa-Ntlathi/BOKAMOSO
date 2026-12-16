# Development branch and main-branch reconciliation

**Reviewed:** 16 December 2026  
**Status:** core branch reconciliation completed; pull request #3 is open and mergeable, awaiting review.

## Integration result

The development branch now contains a deliberate two-parent merge commit:

- Merge commit: `ab72a03132157f974a65e498beacd98c9c2a8f42`.
- First parent (the then-current `main`): `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`.
- Second parent (the reviewed development head): `98dd41fd147b5fa7f89e7af691f193c17eee77c2`.
- Merge tree: `cb9c53f26efaff03cc2ea7074c4ada3c864e2729`, identical to the reviewed development tree.

This is a deliberate tree-level reconciliation, not a blind file merge. It records the current main history as a parent while retaining the reviewed development file tree. GitHub now reports the branch as ahead of `main`, zero commits behind, and PR #3 as `mergeable: true`. The PR remains open and has not been merged into `main`; no production deployment was initiated.

**Exact merge-commit CI:** GitHub Actions run #866 passed on `ab72a03132157f974a65e498beacd98c9c2a8f42`. The successful checks included dependency installation and audit (zero vulnerabilities), institutional/TVET data validation, ESLint, APS/admissions tests, offline service-worker tests, TVET directory tests, TypeScript and the production build.

The comparison currently reports 54 changed files. GitHub's ahead count includes the development branch history reachable through the second parent; it is not a count of files or lines changed.

## Deliberate resolution of the four overlapping paths

Both branches had independently changed:

1. `src/lib/aps.ts`
2. `src/components/Results.tsx`
3. `src/components/Wizard.tsx`
4. `docs/admissions/2027-university-aps-verification-register.md`

The development versions were retained because they include the institutional APS models, fail-closed input validation, result review states and current verification register. The default-branch zero-mark behaviour was also retained: a genuine 0% is entered data, not a blank field.

The default branch's separate `matricPassType` estimator and Results banner were not carried into the reconciled tree. That implementation used the first seven entered marks when more than seven existed, clamped invalid values to 0–100, and treated English as a proxy for the school's language of learning and teaching. Those assumptions could mislead learners. The redesign requirements are documented separately in `docs/admissions/nsc-pass-estimator-audit.md`.

## What the reconciled development tree preserves

- `getProfileInputIssue` rejects non-finite/out-of-range marks, duplicates and unknown subject identifiers; zero remains valid.
- Wizard progression is blocked while invalid marks remain.
- Results pauses APS calculations and programme comparisons until inputs are corrected.
- Nineteen university APS/AP methods are configured; seven institutions remain pending rather than being assigned invented formulas.
- Programme matches preserve `review / confirm with institution` where official requirements are incomplete, non-APS or ambiguous.
- The university catalogue contains 485 programme records across 26 universities.
- The TVET directory contains 50 public colleges, 43 DHET occupational/provider records and 321 college-page listings across 15 colleges. The college-page tranche is explicitly partial.

## Remaining national NSC estimator work

Any future estimator must distinguish an indicative NSC certificate-pattern check, national Higher Certificate/Diploma/Bachelor's access patterns, and each institution's own APS/AP/AS calculation. The LoLT must be selected explicitly rather than assumed to be English. The seven NSC subjects must be explicitly identified or validated as a distinct NSC package rather than silently taking the first seven marks in entry order. Grade 11 outputs must be provisional. Any output must remain guidance, not a claim of certification or an admission offer.

## Release position

PR #3 is now mergeable, but remains **open and unmerged**. Run #866 passed on the exact two-parent merge commit. The commit has not changed `main` and has not deployed the site. The NSC estimator is intentionally deferred pending its separate redesign and tests.
