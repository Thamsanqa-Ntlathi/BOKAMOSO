# BOKAMOSO — Website-first product delivery

Status date: 18 December 2026  
Working branch: `product/website-first-delivery`  
Baseline: `main` at `696aa745beb6a5ed40d8ab6a71670f2abd9b22e7`

## Product outcome

Deliver a dependable South African Grade 11 and Grade 12 post-school planning service. A learner must be able to enter school marks, understand institution-specific APS/AP calculations, discover realistic university and TVET options, compare alternatives, and retain their work. The website is the first release; Android and iOS are subsequent distribution targets built from the proven product.

## Repository facts checked on 18 December 2026

- The default branch is `main`; its latest commit is dated 15 December 2026.
- The admissions development branch `development/aps-accuracy-and-tvet-programmes` is 867 commits ahead of `main` and has a successful push workflow on its reported head. This is not a safe reason to merge it wholesale: its large diff needs file-level review and branch-history reconciliation.
- Six pull requests are open (#1–#6), including parallel admissions work and an application-automation draft. They represent proposed work, not released functionality.
- The `main` README says eight APS methods are active and eighteen are pending. The development branch has different counts and additional institutional logic. The user-facing status must be reconciled against executable code and tests before any coverage claim is published.
- The current stack is React 19, TypeScript and Vite. Learner profile persistence in `src/hooks/useProfile.ts` uses browser localStorage. This is local-device persistence, not a secure account or cross-device sync service.
- The reviewed `package.json` has no Capacitor, React Native or native iOS/Android build dependencies. A service worker/PWA exists on the development line, but that alone does not constitute published Android and iOS apps.
- No browser-level acceptance, production deployment smoke test, or native-device test is established by the repository facts reviewed for this baseline.

## Delivery sequence and acceptance gates

### Gate 0 — Establish one trustworthy source of truth

1. Reconcile `main`, the admissions development branch and open PRs by changed-file inventory, commit ancestry, and exact-head CI.
2. Keep parallel PRs unmerged until overlapping changes are reviewed and one integration path is selected.
3. Publish one machine-checked status source for APS methods, programme records, TVET records and verification states. Do not maintain conflicting README numbers by hand.
4. Confirm the production deployment points to the intended reviewed commit.

**Pass condition:** one identified integration branch, no unexplained duplicate/conflicting implementation, CI green on its exact head, and counts generated from the actual data.

### Gate 1 — Complete the website's core learner journey

1. Grade 11 and Grade 12 profile entry with clear subject/mark validation.
2. Institution selection and institution-specific APS/AP calculation, with unsupported methods visibly disabled.
3. Programme matching that separately checks score thresholds, subject prerequisites, qualification type and intake/source freshness.
4. Results that explain why a programme is a match, a possible match, incomplete, or not currently supported.
5. Alternative programmes and TVET pathways when a learner does not meet a selected route.
6. Save, edit, reset and restore a learner's work with clear privacy/storage wording.
7. Accessible responsive layouts and usable error, empty, loading and offline states.

**Pass condition:** scripted end-to-end learner scenarios pass in a real browser at desktop and mobile viewport sizes; no unsupported admission outcome is shown as confirmed.

### Gate 2 — Admissions correctness

- Every enabled APS method has official-source evidence, an applicable intake/year, explicit subject-selection and Life Orientation treatment, and regression tests at every score boundary.
- Programme prerequisites are evaluated independently of the general APS.
- Historical, undated, conflicting and unverified programme information is labelled and cannot silently become an eligibility decision.
- Grade 11 estimates are labelled as estimates and never presented as final NSC results.

**Pass condition:** admissions test suite and source audit pass; unresolved institutional methods remain disabled.

### Gate 3 — Android delivery

Evaluate Capacitor as the preferred packaging route for the existing React/Vite web app, subject to a technical spike. Add native configuration only after the website's routing, storage, offline behaviour and responsive UI pass Gate 1. Test install, launch, persistence, back navigation, offline behaviour and upgrade paths on physical Android devices.

**Pass condition:** signed installable Android build, documented build process, and completed device test report. Store publication is a separate approval/release activity.

### Gate 4 — iOS delivery

Reuse the same web product and Capacitor foundation where technically suitable. Verify iOS storage, navigation, safe areas, keyboard behaviour, offline mode and supported device versions. Build/signing and App Store submission require the appropriate Apple developer account and human release approval.

**Pass condition:** installable iOS test build and completed device test report. Store publication is a separate approval/release activity.

### Gate 5 — Release readiness

Security and privacy review, accessibility audit, performance checks, backup/recovery plan for any server-side data, error monitoring, production smoke tests, user-facing support information and rollback procedure.

**Pass condition:** all release blockers closed and a human-approved release checklist signed off.

## Non-negotiable product safeguards

- Never invent an APS formula, subject prerequisite, programme, campus or intake.
- Never equate a general APS score with admission or an offer.
- Never claim an application has been submitted unless an institution confirms it.
- Collect the minimum learner data required; explain local storage versus server storage.
- Do not add AI-generated admissions advice that overrides official programme rules.
- Every displayed programme requirement must carry provenance and freshness metadata.

## Immediate implementation order

1. Complete Gate 0 and resolve the main/development discrepancy.
2. Run and fix the website's real learner journey against Gate 1 scenarios.
3. Add browser end-to-end coverage before expanding catalogues.
4. Only then run the Capacitor feasibility spike and native builds.

This document is a delivery baseline, not a claim that any gate has passed.