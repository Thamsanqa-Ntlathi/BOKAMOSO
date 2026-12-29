# BOKAMOSO v1.0.0 — Final Product Release Notes (29 December 2026)

**Live website:** https://thamsanqa-ntlathi.github.io/BOKAMOSO/ (deployed from `main` via GitHub Pages)

## What is completed in v1.0.0

1. **Unified mobile app integrated into `main` (Priority 1 — PR #16)**
   - Reviewed and squash-merged (`d914793`). One Expo project at `mobile/app`, one Android package and iOS bundle identifier (`com.bokamoso.app`), scheme `bokamoso`, one icon/splash system and one `eas.json`.
   - Five sections: Home, Explore, My Plan, Guide, Profile, sharing one SecureStore learner profile, server-verified APS, explicit 7-subject + LOIT national NSC estimator, shortlists, four-way qualification comparison, seven-stage application tracker, deadlines and PDF export.
   - Legacy `mobile/explorer` and `mobile/planner` projects are retired. Android and iOS Hermes bundles both export cleanly (`expo export`), and strict TypeScript checks pass (`npm run typecheck:mobile`).

2. **Guide security and privacy improvements ported from PR #14 onto current `main`**
   - Ported only the security and trust boundary changes — PR #14's outdated seven-pending-university docs were deliberately not re-applied, so all **26 institution-wide APS/AP methods remain configured**.
   - Client no longer sends `verifiedAps`; server discards any client-submitted APS totals and recomputes APS independently with the shared admissions engine for allowlisted university IDs. Only `status === 'estimated'` outcomes are passed to the model or fallback.
   - Without explicit `consentToUseMarks`, marks, saved grade, interests, score requests **and prior chat history** are withheld from the AI request on the server and web client.

3. **University, TVET and APS integrity**
   - 26 public universities, 26 configured APS/AP methods, 0 institution-wide pending methods; 519 source-linked programme records with explicit review-only labels and programme-level caveats where sources conflict.
   - 50 public TVET colleges, 3,106 source-linked programme rows, 45 colleges with current official-source listings; discovery leads, historical rows and open intakes stay clearly separated.
   - 46 career profiles with interests/subjects matching, explanations, university and TVET links and alternative pathways.

4. **Core learner features completed on the website**
   - NSC Estimator: exact 7-package + explicit LOIT rules, Grade 11 provisional labels, national vs institutional APS distinction (verified by test suite and browser E2E).
   - Career Explorer: added **Save career to My Plan** and **Career comparison** (up to 3 careers side by side comparing category, subjects, qualification routes and alternative/vocational routes).
   - Personal Planner: added **7-stage application progress tracker** (personal tracking only — never submits applications), **personal dated milestones**, and **Saved careers** list, all persisted locally with input sanitisation and included in exports. Private marks remain **excluded from exports by default**.

5. **The three confirmed video-inspired visual features**
   - **Feature 5 — Spiral Gallery (`#spiral`, `src/components/SpiralGallery.tsx`):** true 3D CSS helical spiral of universities, careers, TVET routes and tools with clickable cards, next/previous/jump-dot/pause controls, keyboard navigation, detail panel linking to real sections, touch-friendly snap carousel below 960px and reduced-motion support.
   - **Feature 7 — Image Accordion: The BOKAMOSO Story (`#story`, `src/components/BokamosoAccordion.tsx`):** eight image panels spelling **B-O-K-A-M-O-S-O** with the exact approved titles and story lines, prominent letters, smooth expansion, click/tap and Arrow/Home/End/Enter/Space keyboard support, single-layout DOM rendering, links to relevant BOKAMOSO tools, and the central message quote.
   - **Feature 9 — 3D Parallax (`src/components/Hero.tsx`, `src/hooks/useParallax.ts`):** layered depth-rated parallax hero (light fields, contour rings and floating APS/NSC/plan cards) plus selective ambient parallax in the Spiral section. GPU-only `requestAnimationFrame` `translate3d` transforms, touch-friendly and completely disabled under `prefers-reduced-motion: reduce`.

6. **Backend packaging and documentation**
   - Root `Dockerfile` (Node 24 multi-stage, zero runtime `node_modules`) and `.dockerignore` package `server/` for any Node 24 container host; server binds `HOST` (default `0.0.0.0`) and `PORT` with `/api/health` and per-IP rate limiting.
   - Updated `docs/ARCHITECTURE.md` (26 configured methods, one-app architecture, Guide trust boundary) and `docs/RELEASE_AND_QA_MANUAL.md` (QA verification record and exact CI snippet).

## Verification performed on Node v24.13.0

- `npm run test:all` — all data, lint, admissions, NSC, career/planner, experience-content, Guide service, mobile API contract, mobile core, service worker, TVET directory and source-monitoring suites passed.
- `npm run typecheck:mobile` — passed.
- `npx expo export --platform android --platform ios` in `mobile/app` — both Hermes bundles compiled.
- `npm run build` — `tsc -b && vite build` succeeded.
- `npm run test:e2e` plus dedicated Playwright browser checks — accordion/spiral keyboard and touch interactions, parallax on/off with reduced-motion preference, career save + compare, tracker/milestone persistence after reload, marks-free export and zero horizontal overflow at 375/390/768/1024/1440px.
- Standalone runtime container simulation (only the Dockerfile runtime-stage files, no `node_modules`) — `/api/health`, `/api/v1/*`, `/api/guide` and `/api/v1/aps` all responded correctly.
- Dependency audit: `npm audit --audit-level=moderate` reported 0 vulnerabilities.

## Remaining owner-only steps (external accounts/credentials required, never faked)

1. **App store releases:** create one Expo EAS project (`eas init` inside `mobile/app`), sign Android `.aab` and iOS `.ipa` under the owner's Expo/Google Play/Apple Developer accounts, complete store listings/privacy declarations, and run physical Android/iPhone QA and TestFlight review.
2. **Public live-AI backend hosting:** deploy the Node 24 `Dockerfile` to a public HTTPS host, store `AI_API_KEY` in the host's secret manager, and set `ALLOWED_ORIGINS=https://thamsanqa-ntlathi.github.io` plus `VITE_GUIDE_API_URL` (web) and `EXPO_PUBLIC_API_URL` (mobile). Without this, the Guide works safely with its verified-data fallback.
3. **Optional hosted CI mobile gates:** the GitHub OAuth connector lacks `workflow` scope; paste the ready-made `ci.yml` snippet from `docs/RELEASE_AND_QA_MANUAL.md` via GitHub's web editor to enable hosted mobile typecheck and Expo export gates.
4. **Ongoing admissions maintenance:** programme-level source conflicts (e.g. VUT bonus points, MUT boundary cases) require official institutional confirmation and human source review before promotion from review-only.
