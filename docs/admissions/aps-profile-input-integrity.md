# APS learner-input integrity — QA record

**Checked:** 16 December 2026  
**Scope:** validation of learner-entered NSC subject marks before APS calculation, programme matching or mark-based Guide responses.

## Why this safeguard exists

An APS is only meaningful when each subject is represented once and each entered mark is a valid percentage. A duplicate subject row could otherwise be counted twice by a scoring formula, while an out-of-range value could be ignored or transformed and still leave a misleading partial result. Bokamoso now fails closed instead of returning a score or eligibility outcome from an invalid profile.

## Rules enforced

- A blank mark means no result has been entered yet; it is allowed.
- A genuine **0% is a valid result** and is not treated as blank.
- An entered mark must be a finite number from 0 to 100, inclusive.
- The same subject may appear only once in the entered profile.
- If an entered mark is invalid or a subject is duplicated, the APS result contains no counted marks, a zero displayed maximum and a correction message.
- Programme matching returns a review state and does not calculate an APS gap or claim that a learner qualifies or does not qualify while the profile is invalid.
- The Results screen displays a correction alert and labels the score as paused.
- The marks input preserves the learner's entered number rather than silently clamping an out-of-range value to 0 or 100. The validation layer can therefore explain what needs correcting.
- The Guide pauses responses that depend on APS, course matching or strongest-subject analysis. General funding, applications, NBT and TVET information remains available.
- Institutions with unverified APS methods remain pending even when the profile is empty. Entering marks cannot unlock an unverified formula.

## Regression coverage

The admissions tests cover:
- out-of-range marks;
- duplicate subjects;
- the zero-percent boundary;
- duplicate prevention for Wits, UWC, Stellenbosch, UP and UKZN APS calculations;
- course matching returning review rather than an eligibility result;
- Guide responses pausing mark-based recommendations while keeping unrelated TVET guidance available;
- all seven pending universities remaining unscored when no marks have been entered.

## Validation evidence

GitHub Actions run **#840** passed on the development branch after the profile-validation, learner-facing correction, Wizard input-preservation and Guide safeguards were added. The workflow runs data validation, dependency audit, ESLint, admissions regression tests, service-worker tests, TVET directory tests, TypeScript and the production build.

This record describes the tested development branch. It does not claim that the changes have been merged into `main`, deployed to the live site or browser-tested with assistive technology.
