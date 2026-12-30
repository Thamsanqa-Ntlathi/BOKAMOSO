# GitHub Issue #9 — dependency vulnerability triage

## Root website lockfile audit (verified 28 December 2026)

Command: `npm audit --json` against the current root `package-lock.json` (package `bokamoso`), run on Node 20 locally and re-run in GitHub Actions on Node 24 after clean `npm ci`.

| Scope | Result |
|---|---|
| `npm audit --json` (full dependency tree) | **0 info, 0 low, 0 moderate, 0 high, 0 critical (0 total)** |
| `npm audit --omit=dev --audit-level=moderate` (production scope) | **0 vulnerabilities** |
| Root CI and deploy gate | `npm audit --audit-level=moderate` (blocks moderate, high and critical) |

The 18 findings reported on 18 December 2026 (1 low, 4 moderate, 11 high and 2 critical) belong to the superseded root lockfile before the dependency upgrades on the development branch (for example `semver` patched in the 16–17 December work). That historical lockfile is no longer the active lockfile, so per-package dependency paths for it are not fabricated. `npm run report:audit` writes a fresh raw JSON report to ignored `artifacts/npm-audit.json` with direct/transitive flags, ranges, fix availability and `via` chains.

The root `package.json` dependencies and `package-lock.json` are **unchanged** in this completion pass (`git diff` on `package-lock.json` is empty), so `npm ci` and the existing `npm audit --audit-level=moderate` CI step are unaffected. Playwright for the optional local browser E2E runner is installed with `npm install --no-save --no-package-lock playwright`, never mutating the lockfile.

## Mobile dependency triage (`mobile/` workspace, Node 24)

Following the repository's existing mobile convention (`mobile/package-lock.json` remains gitignored and `npm install` resolves the Expo SDK 58 workspace), `npm install --prefix mobile` was run cleanly on Node 24.24 during verification.

`npm audit --prefix mobile --audit-level=high` exits **0** — there are **0 high and 0 critical** findings. Full `npm audit --prefix mobile` reports **3 moderate package entries** (`minimatch`, `@expo/fingerprint` and `expo`) caused by **two advisories on one transitive package**, `minimatch@10.2.6`:

1. **GHSA-g3hv-75wg-m249** — “minimatch has potential denial of service via globparts amplification” (CWE-405, affected range `>=7.0.0 <11.0.1`).
2. **GHSA-c859-jr93-m5j4** — “minimatch: `minimatch.escape()` output matches more or less than the literal input” (CWE-116, CVSS 5.4, affected range `>=7.4.0 <=11.0.7`; patched in `11.0.8`+).

Dependency path:

`expo@58.1.5` → `@expo/fingerprint@0.22.0` (`minimatch: ^10.2.6`) → `minimatch@10.2.6` (hoisted to `mobile/node_modules/minimatch`).

### Why `npm audit fix --force` is rejected

- `npm audit fix --force` proposes downgrading `expo` from `58.1.5` to `52.0.49` — a **breaking multi-major SDK downgrade** incompatible with React 19.3 / React Native 0.88 used by both apps.
- A scoped cross-major `overrides` pin of `minimatch` to `11.0.28` was tested experimentally on 28 December 2026. Under npm 11 workspace resolution, the lockfile continued resolving `10.2.6` and `npm ls minimatch` reported an `invalid` override mismatch. That experiment was **reverted** cleanly rather than forcing an inconsistent lockfile. Re-test when `@expo/fingerprint` widens its dependency range to a patched line or when a non-breaking `11.x`/`10.x` fix is available.

### Exposure and mitigation (requires maintainer risk-acceptance to close Issue #9)

- **Reachability in production app bundles:** `@expo/fingerprint` is Expo’s native project fingerprint build/CLI tooling. It is not imported by `mobile/shared` or either app’s runtime and is not in the Metro/Hermes JavaScript bundle (Metro bundles contain application code only; fingerprint runs on maintainer/CI machines).
- **Attack surface:** denial of service or glob matching edge cases would require Expo fingerprint tooling to process attacker-controlled glob patterns or filenames during native builds. Repository source filenames and native config files are maintainer-controlled; neither mobile app accepts user-uploaded filenames for native builds.
- **Mitigations:**
  - `npm audit --prefix mobile --audit-level=high` passes locally (exit 0). PR #39 adds the same audit as a hosted CI gate after the mobile workspace dependencies are installed; it blocks high and critical findings while retaining a documented review of the current moderate Expo tooling advisories.
  - The unified Android/iOS mobile application was compiled with `npx expo export --platform android --platform ios` on Node 24, and strict mobile TypeScript checks passed. The current integration branch adds the high/critical mobile audit to hosted CI; the CI run must pass before the new gate is considered active on `main`. Mobile core and server API contract suites already run inside the `test:admissions` CI hook.
  - Keep Expo SDK 58 patch/minor upgrades on a regular review schedule and re-run `npm audit --prefix mobile` on each SDK update.
  - Keep native build/fingerprint inputs repository-controlled; do not feed untrusted user filenames or patterns into build scripts.

## Verification gates run locally (28 December 2026)

- Root: `npm run test:all` (12 suites including data validators, ESLint, admissions, NSC/integrity, TVET directory, career/planner, Guide service, mobile API contract, mobile core and source monitor) — **passed**.
- Web production build (`npm run build`) and real Chromium Playwright E2E (`node scripts/test-browser-e2e.mjs`) — **passed**, 0 console/page/network errors.
- Mobile: clean `npm install --prefix mobile` on Node 24 (the mobile lockfile is gitignored on this branch by convention), `npm run typecheck:mobile`, `npm audit --prefix mobile --audit-level=high` (exit 0) and Metro Android bundle exports for both apps — **passed**.
