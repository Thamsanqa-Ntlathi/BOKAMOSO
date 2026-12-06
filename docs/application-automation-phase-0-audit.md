# Phase 0 — Repository Baseline Audit

**Repository:** `Thamsanqa-Ntlathi/BOKAMOSO`  
**Branch audited:** `application-automation-foundation`  
**Audit date:** 6 December 2026  
**Purpose:** Establish what exists before building the combined Option A + Option B application workflow.

## 1. Current directory and catalogue counts

| Area | Observed count | What this proves |
|---|---:|---|
| Public universities | 26 | All target university directory records are present |
| Public TVET colleges | 50 | All target TVET directory records are present |
| University course records | 100 | There are 100 course records in the current course catalogue |
| Universities represented in course catalogue | 10 of 26 | Programme/course coverage is not yet nationwide |
| Course records marked `needsVerification` | 17 | These records must not be treated as fully verified matches |
| Universities with APS method marked pending | 2 | MUT and UMP currently have no numeric APS result in the calculator |

**Important distinction:** Directory coverage is complete by count (76/76), but programme coverage, campus coverage, admissions-rule verification and application-portal integration are not complete.

## 2. Existing foundations

- `src/data/universities.ts` contains the 26 university records and their APS method metadata.
- `src/data/tvet.ts` contains 50 TVET college names and province values.
- `src/data/courses.ts` contains 100 course records across 10 universities.
- `src/lib/aps.ts` contains institution-specific APS calculation logic and safeguards for pending methods and incomplete marks.
- `src/types/index.ts` defines learner profiles, subjects, universities, courses, subject requirements and APS/matching result types.
- `src/components/Wizard.tsx` collects learner name, grade, province, interests and subject marks, then supports university selection.

## 3. Gaps against the application automation specification

### Institution and programme data
- TVET college records currently contain only name and province in the `TvetCollege` type; campus and programme catalogues are not represented in this type.
- University course records cover 10 of 26 universities, so the remaining university programme catalogues need research and structured verification.
- The 17 course records marked for verification need source-backed review before they can be treated as definitive eligibility outcomes.
- APS method configuration is not proof that every programme's current admission rules have been verified.

### Learner and application workflow
- The current `LearnerProfile` is a useful starting point, but it is not yet a complete application profile with contact, identity, document and consent workflows.
- The inspected core types do not yet define application drafts, application events, submission approvals, institutional references or status evidence.
- The current wizard collects marks and university choices; the inspected flow does not yet provide a complete TVET application preparation workflow.
- No portal automation capability is established by this audit. Institution-by-institution permissions and technical feasibility still need to be assessed.

## 4. Recommended implementation sequence from this baseline

1. Preserve and finish the APS accuracy work separately; do not weaken existing verification safeguards.
2. Extend institution data with stable IDs, official links, verification metadata and campus relationships.
3. Expand programme research to all 26 universities and 50 TVET colleges, keeping each programme tied to its campus, intake and official source.
4. Add explicit learner application profile and document checklist structures.
5. Add application draft, approval, event history and evidence-backed status types.
6. Build the Option A application preparation and manual handoff workflow.
7. Assess and pilot Option B portal integrations only where permitted and technically reliable.

## 5. Audit limitations

This is a repository structure and record-count audit, not a full verification of every official admission rule or a legal/technical assessment of every portal. Counts are based on the source files on the audited branch. Programme availability and requirements must be checked against the current official institution source before the learner is told they meet entry requirements.
