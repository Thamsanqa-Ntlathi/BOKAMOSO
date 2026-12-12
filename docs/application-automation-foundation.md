# BOKAMOSO Application Automation — Foundation Specification

**Decision:** Combined approach (Option A foundation, progressively add Option B automation)  
**Coverage target:** 26 public universities and 50 public TVET colleges  
**Status:** Architecture baseline; not a claim that applications can already be submitted.

## 1. Product objective

Give each learner one reusable profile from which BOKAMOSO can:

1. Discover institution-specific programmes.
2. verify admission rules against current official sources.
3. Match the learner's results to programme requirements.
4. Prepare institution-specific application drafts and document checklists.
5. Guide the learner through official portals.
6. Progressively automate portal steps only where the institution permits it and the integration is reliable.
7. Track application references, deadlines, outstanding actions and outcomes.

The platform must never imply that a programme is verified, an application is submitted, or an admission decision is received unless evidence supports that status.

## 2. Delivery principles

- **One platform:** Option A and Option B are capability levels within the same application workflow.
- **All 76 institutions in scope:** 26 public universities and 50 public TVET colleges. Directory presence is not the same as verified programme coverage.
- **Evidence before eligibility:** Requirements must be tied to an official source, effective academic year, retrieval date and verification status.
- **No invented APS:** If an institution's scoring method or a programme rule is unverified, show it as pending and do not produce a definitive eligibility result.
- **Human approval before commitment:** A learner must review the complete application and explicitly authorise every final submission. Fees and payment actions require separate explicit approval.
- **Graceful fallback:** If a portal cannot be automated, provide a prepared application pack and official link instead.
- **Privacy by design:** Collect only necessary data, restrict access, protect documents, define retention periods and support POPIA obligations.
- **Auditable actions:** Record who approved an application, what was submitted, when, through which channel and what confirmation was returned.

## 3. Core workflow

`PROFILE → DISCOVER → VERIFY → MATCH → PREPARE → REVIEW → AUTHORISE → SUBMIT → TRACK`

### Stage definitions

| Stage | System responsibility | Completion evidence |
|---|---|---|
| Profile | Capture learner identity/contact details and academic results | Validated profile; learner can review/edit |
| Discover | Search institution, campus and programme catalogue | Programme records with source status |
| Verify | Check current entry requirements, APS method, subject levels, deadlines and documents | Dated official-source verification |
| Match | Evaluate each programme against the learner profile | Explainable result: meets / does not meet / insufficient evidence |
| Prepare | Map learner data to institution-specific fields and create document checklist | Draft application and validation report |
| Review | Show all entered data, declarations, documents, fees and destination | Learner review record |
| Authorise | Capture explicit, application-specific approval | Timestamped approval record |
| Submit | Use permitted portal integration or guided manual handoff | Institution confirmation or clearly marked not-submitted state |
| Track | Record status updates and supporting evidence | Timestamped status history |

## 4. Application status model

Use explicit states rather than a single vague progress indicator:

- `discovered`
- `eligibility_pending`
- `eligible`
- `not_eligible`
- `insufficient_evidence`
- `drafting`
- `ready_for_review`
- `awaiting_learner_approval`
- `approved_for_submission`
- `submission_in_progress`
- `submitted_unconfirmed`
- `submitted_confirmed`
- `awaiting_documents`
- `under_institutional_review`
- `offer_received`
- `waitlisted`
- `unsuccessful`
- `withdrawn`
- `closed`

A status update must include its source: institution integration, official email/document reviewed, or learner-entered update. Only a returned institutional receipt or equivalent evidence can set `submitted_confirmed`.

## 5. Suggested domain model

These are logical entities; implementation must align with the repository's existing TypeScript types and persistence approach.

### LearnerProfile
- id
- legalName and contact details
- identity fields only where required
- academic records, including qualification type, academic year, subjects, marks and result status
- consent and privacy acknowledgements
- createdAt / updatedAt

### Institution
- id, officialName, institutionType (university / TVET)
- officialWebsite, applicationPortalUrl
- campuses
- province
- directoryVerificationStatus and lastVerifiedAt

### Programme
- id, institutionId, campusId (when applicable)
- officialTitle, qualificationType, fieldOfStudy
- academicYear, applicationOpenDate, applicationDeadline
- officialProgrammeUrl
- programmeVerificationStatus

### AdmissionRequirement
- programmeId, academicYear
- APS method / points rule (only where officially established)
- required subjects and minimum achievement levels
- qualification/pass requirements
- additional selection requirements
- source record and verification metadata

### SourceRecord
- institutionId / programmeId
- sourceType (official prospectus, official admissions page, official portal)
- sourceUrl, document title and page/section where relevant
- checkedAt, effectiveAcademicYear
- checkedBy, verificationStatus, notes

### Application
- id, learnerId, institutionId, programmeId, academicYear
- currentStatus, submissionChannel
- draftPayload reference
- approval record
- submittedAt, institutionalReference
- latestStatusEvidence

### ApplicationEvent
- applicationId, eventType, eventAt
- actor (learner / system / institution)
- source/evidence reference
- previousStatus and newStatus
- safe, non-sensitive audit detail

### PortalIntegration
- institutionId, integrationMode (official API / approved integration / assisted manual)
- permittedActions
- authentication method description (never store raw passwords in this record)
- lastSuccessfulTestAt, healthStatus, owner and support notes

## 6. Portal integration policy

Each institution receives a capability classification:

1. **Official API / approved integration:** Integrate only within documented permissions and terms.
2. **Permitted browser-assisted workflow:** Automate only stable, permitted form-filling and upload steps. Stop for OTP, CAPTCHA, identity checks, declarations, payment and final submission approval where human action is required.
3. **Assisted manual workflow:** Generate the application pack, validate fields, provide the official portal link and a step-by-step checklist.

Do not bypass access controls, CAPTCHA, OTP, rate limits or institutional security measures. Do not scrape or automate a portal where its terms or institution prohibit it. Do not store learner portal passwords in BOKAMOSO. Use institution-supported delegated authentication where available; otherwise the learner authenticates directly.

## 7. Learner approval and payment safeguards

Before submission, show a final review screen containing:
- Institution, campus and programme.
- Academic year and application destination.
- All personal and academic data to be sent.
- Documents to be uploaded.
- Declarations and acknowledgements.
- Any application fee, payment recipient and amount.

Require a separate explicit approval for each application. Approval must be invalidated if material application data changes. Never submit on the basis of a blanket or reusable approval. Never initiate payment without a separate explicit payment confirmation.

## 8. Eligibility result rules

Every result must be explainable and carry evidence:

- **Meets published minimums:** All known minimum requirements pass; explain that selection is not guaranteed.
- **Does not meet published minimums:** At least one verified requirement fails; name the requirement and learner result.
- **Insufficient evidence:** Missing learner marks, unverified requirement, unknown APS method or incomplete source.
- **Additional selection required:** Tests, portfolio, interview, ranking, capacity or other criteria remain.

Do not collapse "insufficient evidence" into "not eligible". Do not treat a general institutional APS as a programme-specific admission guarantee. TVET matching must use the qualification's actual entry route and subject/level rules, not university APS assumptions.

## 9. Phased implementation plan

### Phase 0 — Repository and data audit
- Preserve the current APS accuracy work on `aps-accuracy-upgrade`.
- Audit existing institution, campus, programme, learner and application types.
- Reconcile the 26 university and 50 TVET directory records.
- Identify duplicated, missing and unverified programme data.
- Keep production `main` untouched until reviewed and approved.

**Exit criteria:** Inventory report, data coverage counts, known gaps and baseline validation results.

### Phase 1 — Option A foundation
- Create or adapt the canonical institution/programme/source records.
- Build evidence-backed programme verification workflow.
- Implement explainable eligibility outcomes.
- Add learner profile and document checklist.
- Generate institution-specific application drafts.
- Provide official application handoff and learner-managed status tracking.

**Exit criteria:** A learner can create a profile, compare verified programmes, prepare a draft and complete a clearly guided manual submission without BOKAMOSO claiming to submit it.

### Phase 2 — Application management
- Add application records and event history.
- Add deadlines and outstanding-document reminders.
- Add confirmation/reference capture.
- Add admission outcome and offer tracking.
- Add exportable learner application summary.

**Exit criteria:** Every application has a traceable timeline and its status source is visible.

### Phase 3 — Option B integration pilot
- Assess portal permissions and technical feasibility institution by institution.
- Select a small pilot only after written/documented permission and test access are established.
- Build one adapter at a time with automated tests and a manual fallback.
- Automate preparation steps first; retain learner approval for final submission and separate approval for fees.

**Exit criteria:** Pilot can demonstrate permitted automation, human approval, reliable receipt capture, audit trail and safe fallback. No unsupported portal is labelled automated.

### Phase 4 — Controlled expansion to all 76
- Expand integrations only after each institution passes its own verification and security checklist.
- Monitor portal changes and adapter failures.
- Publish coverage by institution and capability level.
- Keep unsupported institutions on assisted manual workflow.

**Exit criteria:** All 76 institutions are represented; programme verification and automation coverage are reported separately and honestly.

## 10. Quality gates

Every release must pass:
- Institution and programme data validation.
- APS and subject-rule unit tests using verified examples.
- Incomplete-data and unknown-rule tests.
- Application draft validation tests.
- Approval invalidation tests after material edits.
- Submission state and receipt verification tests.
- Permission, privacy and document-access checks.
- Accessibility, mobile responsiveness and performance checks.
- End-to-end tests for both automated and manual-assisted paths.

## 11. First implementation tasks

1. Inspect existing types, data files, routes and persistence before adding duplicate models.
2. Produce a current inventory of the 76 institution records and their campus/programme coverage.
3. Define source-verification fields and status labels consistently.
4. Add the application workflow data model and validation tests.
5. Build the learner-facing application preparation and review flow.
6. Only then begin portal integration discovery and pilots.

## 12. Reporting metrics

Report these separately:
- Institution directory coverage: verified records / 76.
- Programme verification: verified programmes / programmes listed.
- Eligibility evidence completeness: programmes with current, sufficient rules.
- Application preparation: drafts created and validation failures.
- Submission channel coverage: official API / permitted automation / assisted manual.
- Confirmed submissions: receipts recorded, not merely buttons clicked.
- Tracking freshness: statuses with recent institutional evidence.
- Quality: failed tests, stale sources, unresolved data issues and integration incidents.

**Important:** The 26 university and 50 TVET directories already exist in the current project branch according to the existing project notes. This specification does not mark those records, programmes or portal integrations as fully verified. The next work is to audit what exists and build on it without duplicating or overstating it.
