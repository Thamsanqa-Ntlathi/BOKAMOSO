# GitHub Issue #9 — dependency vulnerability triage

## Full current audit evidence (27 December 2026)

Command: `npm audit --json` against the current root `package-lock.json` (package `bokamoso`, Node 20 locally; CI uses Node 24).

| Scope | Result |
|---|---|
| Total dependency graph | 536 packages (153 production, 384 development, 53 optional; npm metadata counts overlapping peer/optional flags where applicable) |
| Info / Low | 0 / 0 |
| Moderate / High / Critical | 0 / 0 / 0 |
| `npm audit --omit=dev --audit-level=moderate` | 0 vulnerabilities (production bundle dependencies clean) |
| Root CI gate | `npm audit --audit-level=moderate` (blocks moderate, high and critical) |

The 18 findings reported on 18 December 2026 (1 low, 4 moderate, 11 high and 2 critical) are **not present in the current development-branch lockfile**. The branch’s earlier dependency work already upgraded affected transitive packages (for example `semver` was patched in an earlier recorded CI fix). A historical lockfile from 18 December was not retained as the active lockfile, so we do not fabricate per-package dependency paths for that superseded installation. Fresh `npm audit --json` output and triage can be generated at any time with `npm run report:audit`, which writes the full raw report to ignored `artifacts/npm-audit.json` and prints direct/transitive flags, ranges, fix availability and `via` chains.

## Mobile lockfile triage

`npm audit --prefix mobile --audit-level=high` passes with **0 high and 0 critical** findings. Full `npm audit --prefix mobile` reports **3 moderate** findings from one underlying package, `minimatch@10.2.6`, reached through:

`expo@58.1.5` → `@expo/fingerprint@0.22.0` → `minimatch@^10.2.6`.

Advisory ranges cover `7.0.0–11.0.7` (including `>=7.4.0 <=11.0.7`); the patched line reported by npm is outside `10.2.6`’s compatible major. `npm audit fix --force` proposes downgrading Expo to 52.0.49, a breaking multi-major downgrade, and is deliberately **not** used.

- **Production exposure:** `@expo/fingerprint` is Expo’s native project fingerprint CLI/build tooling. It is not imported by `mobileApp.tsx` or either app’s runtime and is not part of the JavaScript business-logic or admission-calculation bundle.
- **Attack surface:** exploitation would require running Expo’s fingerprint/glob tooling on attacker-controlled filenames/patterns during development or CI. Repository source filenames and dependency installation are maintainer-controlled.
- **Mitigation and review trigger:** keep Expo fingerprint inputs trusted, run CI on clean locked dependencies, and upgrade Expo SDK patch versions promptly. Before every mobile release re-run `npm audit --prefix mobile` and replace this accepted risk once `@expo/fingerprint` declares a patched compatible minimatch range. No cross-major override was forced.

## Verification run locally

Regression tests, ESLint, strict TypeScript and production build pass on the baseline with 0 root vulnerabilities. CI repeats a clean `npm ci`, root moderate audit, mobile high audit, data validation, all test suites, mobile type-check and production build on Node 24.
