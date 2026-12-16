# Development branch and main-branch reconciliation

**Reviewed:** 16 December 2026  
**Purpose:** record the specific integration risks before updating the default branch or closing the active development pull request.

## Current Git state

- Default branch `main`: `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`.
- Development code head verified by CI run #862: `1d580e89a456ed59ec854ff100a411b621f36220`. Subsequent commits while writing this reconciliation record only edited documentation; the code tested by run #862 was not changed.
- Shared merge base: `8bf0c9a0c432394a16de2c128122db395749b9a4`.
- GitHub comparison: development is **583 commits ahead and 9 behind** `main`; the content diff reports 52 changed files.
- Pull request #3 is open, not merged, and GitHub reports it as not mergeable.

The ahead/behind figures count commits in the branch histories; they are not a measure of lines or files changed. No force push, merge, default-branch update or production deployment has been performed.

## The four overlapping files requiring a deliberate merge

Both sides changed these paths after the shared base:

1. `src/lib/aps.ts`
2. `src/components/Results.tsx`
3. `src/components/Wizard.tsx`
4. `docs/admissions/2027-university-aps-verification-register.md`

These are not safe to resolve by blindly choosing all files from one side. The development branch contains the detailed institutional calculators, catalogue-specific matching and strict input safeguards. The default branch contains a separate NSC access estimator and its results-banner integration.

## What must be preserved from each side

### Development branch

- `getProfileInputIssue` rejects non-finite/out-of-range marks, duplicate subjects and unknown subject identifiers. A zero is valid, while a value above 100 is rejected rather than silently clamped.
- The Wizard blocks progression while marks are invalid, and the Results view pauses APS displays until the profile is corrected.
- The APS engine contains the institution-specific scoring models, 19 configured methods and seven fail-closed pending institutions.
- The programme matching layer preserves `review / confirm with institution` for incomplete, conflicting or non-APS admission rules.
- The national verification register and audit files carry the source-level decisions for the 485 university programme records and the partial TVET programme catalogue.

### Default branch

- The main-branch `matricPassType` function introduced a separate national certificate access estimate, and Results uses it in a learner-facing banner. That is a different concept from a university's APS and should not be conflated with one.
- Main also changed zero marks to count as entered. That behaviour is correct and should be retained.
- The main-branch estimator takes the first seven entered marks when more than seven are present, and main's `validMarks` clamps values to the 0–100 range. These choices conflict with the development branch's order-independent input model and fail-closed validation.
- The estimator uses English as a proxy for the language of learning and teaching and identifies a Home Language from the entered subject keys. Those assumptions need to be checked against the applicable national NSC rules and represented explicitly before restoring the banner.
- The main-branch Wizard's zero-mark check does not include the development branch's full finite-number, range, duplicate and subject-key validation.

## Safe integration sequence

1. Create a new integration branch from the current `main`, leaving both existing branches intact.
2. Port the development branch's APS and strict profile validation first. Preserve zero as a valid mark; reject invalid, duplicate and unrecognised entries instead of clamping or scoring them.
3. Keep the national NSC access estimate separate from university APS. Before reintroducing it, validate the exact subject-count, Home Language, language-of-learning, endorsement and pass-pattern rules against the applicable official national source. Require seven distinct, recognised result entries and do not silently use the first seven in entry order.
4. Merge the Results and Wizard behaviour so the profile-integrity guard always has priority. Only display the national pass estimate after its own input and rule checks pass.
5. Use the development branch's detailed APS verification register as the starting point, then incorporate any still-relevant main-branch record without deleting the newer institutional audits.
6. Run the full CI suite on the integration branch: data validation, dependency audit, lint, APS/admissions tests, offline service-worker tests, TVET-directory tests, TypeScript and production build.
7. Review the integration diff and preview the built site before updating `main` or deploying.

## Current APS safeguard added during this review

TUT's accessible official 2027 text confirms the Life Orientation and Level 1 exclusions, the six-subject NSC minimum, and programme-specific requirements. It does not explicitly state how the six APS subjects are selected where an applicant has more than six eligible marks. Bokamoso therefore keeps the six-highest calculation provisional in that case, attaches a warning, and puts affected programme outcomes into review rather than confirmed qualify or miss. This safeguard and its regression test passed in CI run #862.

## Release decision

Do not merge PR #3 or deploy this branch until the four overlapping paths have been reconciled using the sequence above. The current state is a validated development branch, not a production release.
