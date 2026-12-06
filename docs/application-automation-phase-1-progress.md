# Application Automation — Phase 1 Engineering Progress

**Branch:** `application-automation-foundation`  
**Updated:** 6 December 2026  
**Scope:** Combined Option A + Option B; all 26 public universities and 50 public TVET colleges.

## Delivered in this increment

### 1. Application domain types
Added typed structures for:
- Application statuses and submission channels.
- Application drafts, required fields and document metadata.
- Learner approval tied to a specific draft version.
- Application events and status evidence.
- Official source records and verification status.
- Shared university/TVET programme and admission-requirement records.
- TVET campus metadata.

### 2. Application workflow safeguards
Added `src/lib/application-workflow.ts` with:
- Required-field and required-document validation.
- Draft validation before learner approval.
- Per-application, per-version approval records.
- Approval freshness checks.
- Explicit allowed status transitions.
- A requirement for a current learner approval before submission begins.
- A requirement for institutional integration or official-document evidence before an application can be marked `submitted_confirmed`.

### 3. TVET directory identifiers
Added stable internal IDs to all 50 TVET college directory entries. Each record is explicitly marked `unverified` for directory verification; the internal ID is not represented as an institution-issued identifier.

### 4. Directory validation maintenance
Updated `scripts/validate-institution-data.mjs` to parse the new TVET record shape and check unique TVET IDs as well as unique names.

### 5. First learner-facing Option A feature
- Added a local, persistent programme shortlist using programme IDs only.
- Added shortlist/remove actions to all three university course-match groups (meets minimum, near minimum and more information needed).
- Added a shortlist view with official university handoff links and clear wording that a shortlist is not an application or admission offer.
- No identity documents or sensitive learner data are stored by this shortlist feature.

## Checks performed in this increment

A source-level assertion pass against the branch files confirmed:
- 26 university records.
- 50 TVET college records.
- Unique university IDs.
- Unique TVET IDs and names.
- All nine provinces represented in the TVET directory.
- The directory validation script now recognises the new TVET record shape.
- The application workflow module exports the expected validation, approval, freshness and transition functions.\n- The shortlist hook is connected to the learner results and all three result-card groups expose the shortlist action.

**Limit:** These source-level assertions are not a substitute for running `npm run validate:data`, `npm run lint` and `npm run build` in the project environment. No successful build or deployment is claimed here.

## Next implementation work

1. Add a tested learner-facing application preparation/review screen.
2. Connect the application draft model to persistent storage using the repository's existing architecture.
3. Add source-backed campus and programme records for TVET colleges and expand university programme coverage.
4. Add application event persistence and deadline/status notifications.
5. Start a portal integration feasibility register; do not automate a portal until its permission and technical constraints are verified.

## Release status

Engineering foundation only. No application portal has been integrated, no learner application has been submitted, and no production deployment has occurred.
