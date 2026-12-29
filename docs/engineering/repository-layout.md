# Repository layout and legacy folder status

The single production web codebase is the root folder (`package.json` named `bokamoso`). Active mobile development is one unified Expo project under `mobile/app` (Android package and iOS bundle ID `com.bokamoso.app`) with shared engine and UI code in `mobile/shared`. The earlier `mobile/explorer` and `mobile/planner` projects were retired after feature migration (ADR-003).

`Bokamoso_Updated_Project 2/` is an older nested Vite/React snapshot retained in git history for reference. It is **archived and non-production**:

- it is not part of root `tsconfig` project references;
- it is excluded from root ESLint (`Bokamoso_Updated_Project 2/**`);
- its dependencies and lockfile are not installed or built by root CI or deployment;
- do not edit it expecting changes to appear in the live site.

A physical deletion of a large archived directory is safe in a reviewed branch, but this release keeps it untouched to avoid obscuring provenance in an already complex branch history; its non-production status is explicitly recorded here and in README. Do not run audits in that nested folder and confuse its historical lockfile with the audited root or mobile lockfiles.
