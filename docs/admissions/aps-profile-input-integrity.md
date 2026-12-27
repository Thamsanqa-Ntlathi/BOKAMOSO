# APS learner-input integrity — QA record

**Checked:** 27 December 2026  
**Scope:** validation of learner-entered NSC subject marks before APS calculation, programme matching or mark-based Guide responses.

## Why this safeguard exists

An APS is meaningful only when each subject is represented once, each entered mark is a valid percentage, and the institution-required scoring set is sufficiently complete. Invalid values, duplicate subjects or a short partial profile must not be turned into a confident-looking score, shortfall or eligibility decision.

## Rules enforced

- A blank mark means no result has been entered yet; it is allowed.
- A genuine **0% is a valid result** and is not treated as blank.
- An entered mark must be a finite number from 0 to 100, inclusive.
- The same subject may appear only once in the entered profile.
- Invalid marks, unknown subjects and duplicate entered subjects pause score calculation and produce a correction message.
- A profile with fewer than the required APS subjects stays in a review state; it is not shown as a definitive qualify, close or miss result.
- The incomplete-profile safeguard also applies when a short profile appears to omit a WSU language component or a CPUT formula subject. Those omissions become definitive only after a full seven-subject NSC profile has been entered.
- The Results screen exposes the correction or completion warning and does not present an incomplete score as a final eligibility decision.
- The Guide pauses responses that depend on APS, course matching or strongest-subject analysis when the input profile is invalid. Unrelated TVET or general application guidance remains available.
- Institutions with unverified APS methods remain pending even when the profile is empty. Entering marks cannot unlock an unverified formula.

## Regression coverage

The admissions suite checks:
- out-of-range marks, unknown subjects and duplicate subjects;
- the valid 0% and 100% boundaries;
- duplicate prevention in APS formulas;
- incomplete-profile outcomes for **empty, one-mark and two-mark profiles across all 19 configured universities**;
- special WSU and CPUT incomplete-profile cases, plus the distinction between a partial CPUT profile and a complete seven-subject profile missing a compulsory component;
- course matching returning review rather than an eligibility result while the APS set is incomplete;
- Guide responses pausing mark-dependent recommendations while keeping unrelated guidance available;
- all seven pending universities remaining unscored, regardless of learner marks.

## Validation evidence

The 27 December development-branch change adds the incomplete-profile regression matrix and ensures that WSU/CPUT subject-specific exceptions cannot turn an under-filled profile into a definitive rejection. The exact-head GitHub Actions runs must pass before this change is treated as validated.

This record describes the development branch only. It does not claim that these changes have been merged into `main`, deployed to the live website or browser-tested with assistive technology.
