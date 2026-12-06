# BOKAMOSO Institution and Programme Data Schema

This document defines the minimum evidence-backed fields for future university and TVET programme records. It does not claim that all records have already been populated.

## Shared institution fields
- `institutionId`: stable lowercase identifier.
- `institutionName`: official institution name.
- `institutionType`: `university` or `tvet`.
- `province`: South African province.
- `officialWebsite`: official institution domain.
- `admissionsUrl`: official admissions page.
- `sourceCheckedAt`: ISO date the source was checked.
- `intakeYear`: academic intake year.
- `verificationStatus`: `verified`, `partially_verified`, `pending`, or `conflicting`.

## University APS method fields
- `methodId`: stable identifier for the university scoring method.
- `qualificationType`: NSC, IEB, NC(V), international, or other accepted qualification.
- `subjectsCounted`: number of subjects used.
- `subjectSelectionRule`: exact selection rule and required inclusions.
- `lifeOrientationRule`: included, excluded, weighted, or conditional.
- `scoreBands`: exact published percentage-to-point mapping or weighting.
- `maximumScore`: maximum possible score.
- `programmeOverrides`: programme-specific calculation changes.
- `sourceReferences`: official references supporting the method.
- `needsVerification`: true whenever a material rule is incomplete.

Never use a generic seven-point APS method as a fallback for an institution with a different scoring system.

## Programme requirement fields
| Field | Required | Notes |
|---|---|---|
| programmeId | Yes | Stable unique key |
| institutionId | Yes | Must match an institution record |
| programmeName | Yes | Exact official qualification title |
| qualificationType | Yes | Degree, diploma, higher certificate, NC(V), NATED, occupational, etc. |
| facultyOrSchool | Recommended | Official faculty/school |
| campus | When relevant | Separate campuses when availability or entry differs |
| intakeYear | Yes | Requirements are year-specific |
| minimumScore | If published | Preserve score type and scale |
| compulsorySubjects | Yes | Explicit list; distinguish alternatives |
| subjectMinimums | If published | Exact subject and achievement threshold |
| acceptedAlternatives | If published | Only alternatives explicitly accepted by the institution |
| selectionRequirements | Yes | NBT, interview, portfolio, audition, test, clinical placement, capacity selection |
| sourceReferences | Yes for verified records | Official URLs and page/section |
| verificationStatus | Yes | Use shared status values |

## TVET-specific fields
- `collegeId` and `campusId`.
- `programmeName` and official programme code, where published.
- `programmeFamily`: NC(V), Report 191/NATED, occupational, skills, or other.
- `levelOrNqfLevel`.
- `entryRequirements`: exact grade, subjects, marks and prior qualification.
- `duration` and `intakeAvailability`.
- `campusAvailability`.
- `applicationWindow` and official application URL.
- `sourceReferences` and `sourceCheckedAt`.

## Source record shape
Every source reference should contain:
- `url`: direct official source URL.
- `publisher`: institution or official government body.
- `documentTitle`: page or prospectus title.
- `publicationYear`: year shown by the source, if available.
- `pageOrSection`: precise page number or section.
- `checkedAt`: ISO date.

## Validation rules
1. A verified record must have at least one official source reference.
2. A verified requirement must have an intake year.
3. Split programmes when requirements differ by campus, stream or qualification.
4. Never silently convert percentages, APS points, weighted scores and subject levels.
5. Keep empty, missing and unknown values distinct.
6. A missing requirement is not proof that no requirement exists.
7. If official sources conflict, retain both and set status to `conflicting`.
8. Disable eligibility matching for unverified records whenever missing details could change the result.
9. Every data change must update the audit entry and pass repository validation.
