# BOKAMOSO — Completion register

Last repository audit: 12 December 2026  
Audited development branch: `application-automation-foundation`  
Application branch baseline commit: `1f086fd5a188aa13b933315bd379beb02d261d87`  
APS review branch commit: `6fd9bb5570abb768ed21640a85a54c96b8425575`

## Verified repository baseline

Counts were calculated from the current TypeScript data files on the audited development branch.

| Workstream | Verified baseline | Status |
|---|---:|---|
| Public university directory | 26 / 26 | Directory complete; requirements not fully verified |
| Public TVET directory | 50 / 50 | Directory complete; programme coverage incomplete |
| General APS methods | 24 configured; 2 pending | Partial; MUT and UMP intentionally withheld |
| University course records | 100 across 10 universities | Partial |
| Course records flagged for verification | 27 | Open verification work |
| TVET programme listings | 700 across 9 colleges | Partial |
| TVET NC(V) listings | 411 | Catalogue records; intake unconfirmed |
| TVET NATED listings | 269 | Catalogue records; intake unconfirmed |
| TVET occupational listings | 20 | Catalogue records; intake unconfirmed |
| Verified application schemas | 0 | No authoritative programme/intake schemas populated |
| Portal submission integrations | 0 | Not implemented |

TVET catalogue distribution:
- Waterberg: 64
- Capricorn: 123
- Mopani South East: 71
- Sekhukhune: 56
- Vhembe: 201
- Ehlanzeni: 63
- Nkangala: 78
- Goldfields: 36
- Ekurhuleni East: 8

Every TVET listing has `intakeStatus: 'not_confirmed'`. These counts must not be presented as current vacancies or confirmed 2027 offerings.

## Completed engineering foundations

- Institution directory validation enforces 26 universities, 50 TVET colleges, unique identifiers and province coverage.
- TVET catalogue validation checks unique records, institution/campus membership, source URLs, qualification types/levels, source metadata and unconfirmed intake status.
- APS logic includes institution-specific methods and withholds general scoring for unresolved institutions.
- Application workflow types cover drafts, versioned learner approval, status transitions and evidence-gated confirmation.
- Application preparation drafts and programme shortlists are local browser data.
- UCT-specific 2027 scoring and MBChB screening components are present; the 2027 cycle has passed and these are not live admissions services.
- MUT and UMP APS follow-up findings were committed as `6fd9bb5570abb768ed21640a85a54c96b8425575`.
- GitHub Actions run `48953746079` completed successfully for the APS branch after that documentation commit.

## Remaining work — ordered by the project owner's priorities

### 1. Finish APS verification
- Reconcile all university-wide scoring methods against current official prospectuses and admissions pages.
- Complete remaining programme-level checks and resolve or explicitly retain all `needsVerification` cases.
- Add automated boundary and edge-case tests for every APS method, including missing marks, required subjects, Life Orientation, eligible subject selection and incomplete profiles.
- Do not activate MUT or UMP general calculators until the conflicting or programme-dependent rules are resolved.

### 2. Extend TVET programmes
- Expand source-linked catalogue coverage from 9 to all 50 public colleges.
- Verify exact programme title, qualification type, level and campus against official college material.
- Record source date and intake status separately; historical prospectuses do not prove a current intake.
- Add programme-level eligibility only when official entry rules are available.

### 3. Complete university programme requirements
- Expand beyond the current 100 records across 10 universities.
- Resolve the 27 existing records flagged for verification.
- Represent exact qualification names, subject alternatives, APS rules, selection tests, campus and intake year.
- Keep unsupported or grouped programme records out of definitive eligibility matching.

### 4. Application automation
- Populate exact programme + intake schemas only after official source verification.
- Validate field types, conditional requirements, document types, fee and deadline provenance.
- Build secure account storage and document handling before collecting personal documents.
- Implement explicit learner review/approval and an institution-approved submission method.
- Do not automate portal actions without the institution's permitted process and learner consent.
- Test status transitions, approval invalidation after edits and submission evidence handling.

### 5. Release readiness
- Review and merge PR #1 (APS) and PR #2 (application foundation) only after complete checks and human review.
- Run data validation, lint, type-check, build, browser smoke tests and accessibility checks on the release commit.
- Deploy that exact commit and verify the deployed website.
- Update this register with evidence and exact commit/run references.

## Deadline assessment

The requested scope—verified programme requirements across 26 universities and 50 TVET colleges plus secure, institution-specific application submission—is not responsibly certifiable as complete by a single overnight deadline. Official source verification and institutional submission integrations depend on information and permissions that cannot be safely inferred. The practical target for the deadline is a stable, validated development milestone with an accurate list of what remains, not a false claim that all 76 institutions and their application portals are complete.

## Release gate

Do not label the project “finished” while verified programme coverage is incomplete, the exact application schema registry is empty, portal integrations are absent, or the release branch has not been tested and deployed.
