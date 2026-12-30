# Bokamoso technical architecture

## 1. Components and deployment boundaries

Bokamoso has four runtime parts and one research pipeline:

1. **Static web application** (`src/`): React 19, TypeScript and Vite. Production web hosting is GitHub Pages from `main` through `.github/workflows/deploy.yml`. The root production codebase is `/`; `Bokamoso_Updated_Project 2` is historical archive material and is ignored by lint, tests and deployment.
2. **Guide and verified-data API** (`server/`): Node.js HTTP service with no external runtime framework dependency. It serves paginated `/api/v1/universities`, `/api/v1/programmes`, `/api/v1/tvet`, `/api/v1/tvet-colleges`, `/api/v1/careers`, runs the shared APS engine at `/api/v1/aps` and handles `/api/guide`. AI credentials live only in server environment variables.
3. **Two native Expo applications** share the verified mobile domain/UI layer in `mobile/shared`: BOKAMOSO Explorer (`mobile/explorer`, `com.bokamoso.explorer`, scheme `bokamoso-explorer`) and BOKAMOSO Planner (`mobile/planner`, `com.bokamoso.planner`, scheme `bokamoso-planner`). Explorer presents Explore, Saved ideas, Guide and Profile; Planner presents Home, Explore, My Plan, Guide and Profile. The applications have separate store identities, icons, entry points and app-local SecureStore/AsyncStorage data. Explorer keeps discovery and saved ideas separate from marks-based APS; Planner owns marks, APS, comparison, tracker and deadlines. Both call the same server endpoints and share the same tested TypeScript core.
4. **Research and release controls** (`scripts/`, `docs/research`, `.github/workflows`): data validation, regression tests, source monitoring, dependency audits and pre-deploy quality gates.

`npm run build:server-snapshot` compiles `src` data into a generated, ignored snapshot (`server/data/verified-snapshot.json`) and bundles `server/admissions-entry.ts` into `server/dist/admissions.mjs` with esbuild. This prevents catalogue duplication in hand-maintained JSON and ensures `/api/v1/aps` uses the exact web `computeAps` implementation.

## 2. Data and admission decision model

- `src/data/universities.ts`: all 26 public universities. All **26 institution-wide APS/AP scoring methods are configured**, with zero `pending` entries in the 29 December 2026 main release. Programme-level non-APS selection methods and unresolved faculty/subject conflicts remain explicitly marked `review-required` or non-calculated rather than guessed. Future universities must remain unscored until their official scoring method and matching calculation branch are verified.
- `src/data/courses.ts`: 519 programme records. Fields with missing official evidence remain undefined; the generated completeness report records coverage of each field.
- `src/data/tvet.ts` plus `src/data/tvet-additional/`: the curated 376-row tranche remains separately testable; `ALL_TVET_OFFERINGS` combines it with 2,730 additional rows for 3,106 unique listings. Status fields distinguish official-source listings, older/profile listings and unverified discovery leads. Intake status is separate from listing status.
- `src/data/careers.ts`: 46 structured careers linking interests, subjects, tasks, alternative routes, university keyword mappings, TVET mappings and contextual official/professional-body sources. Career links are suggestions, never employment forecasts or guaranteed outcomes.

### Fail-closed decision states

- **Invalid profile:** malformed rows, unknown subject keys, duplicates (including a blank duplicate), non-numeric/non-finite marks or marks outside inclusive 0–100 produce no score and a correction message.
- **Incomplete profile:** short subject sets remain `review`, not `qualify` or final-looking `miss`. A required formula subject failure is a `miss` only when a complete seven-subject NSC profile makes the absence conclusive (WSU/CUT-specific documented checks remain explicit).
- **Unverified or unsupported method:** `pending`, unimplemented method values and cross-institution course associations return `review`/error states without a numeric eligibility decision.
- **Non-APS selection:** Wits Health Sciences and other route-specific systems are shown as unscored reference conditions.
- **Source review:** unresolved 90%/100%/below-band/boundary conflicts attach `reviewNotes` and move affected results to review where required.

## 3. National NSC planner versus university APS

`src/lib/nsc.ts` evaluates basic NSC, Higher Certificate, Diploma and Bachelor’s mark patterns from the DBE’s published rules. It requires:

- explicit learner selection of exactly seven package subjects (when more than seven marks exist), and
- explicit selection of the institution’s language of learning and teaching (LOIT), never an assumption that English is used.

It handles multiple Home Languages, non-LO 20-credit counts, designated Bachelor’s subjects, the below-30% SBA review condition and Grade 11 provisional labels. It never replaces institutional APS or subject-specific entry rules.

## 4. AI Guide flow and trust boundary

1. Browser or mobile app sends a question, bounded conversation history and optional learner profile data. Marks, interests, grade, selected university IDs and prior chat history are included only when the learner explicitly consents to use marks.
2. The server validates payload size, field types, mark boundaries, allowed university IDs and character limits, and applies CORS allow-listing and per-IP rate limiting. Without consent, prior messages are also withheld because they may contain marks or other profile information.
3. Retrieval ranks relevant universities, programme records, non-discovery TVET listings and careers. The initial prompt contains only selected verified context, not the full snapshot.
4. The server independently recalculates any consented APS using the shared admissions engine. Client-submitted APS totals are ignored; pending, incomplete and review-required outcomes are not presented as numeric eligibility decisions.
5. The server calls the OpenAI Responses API with a configurable model (default `gpt-6.3-astra`), `store: false`, a bounded output budget and four strict, read-only function tools for university programmes, TVET routes, careers and university scoring methods. Tool calls query only the generated verified snapshot; the model cannot write learner records, change application data or calculate APS. Credentials are read from server-only `AI_API_KEY` and never returned to clients.
6. Tool execution is limited to six calls across at most three model turns and shares a server-side deadline. TVET discovery-only leads are excluded and source/listing/intake status remains explicit. Tool-discovered sources are returned with the answer.
7. Without a key, on timeout or on upstream failure, the service returns a labelled retrieval fallback using verified records and official HTTPS links. The static GitHub Pages client falls back to its rule-checked local Guide when `VITE_GUIDE_API_URL` and the secret-free public runtime `guideApiUrl` are absent or unreachable.

### Server APS completeness statuses (`POST /api/v1/aps`)

The shared server APS endpoint (`server/admissions-entry.ts` + `server/dist/admissions.mjs`) returns `status` values `invalid`, `unsupported`, `pending-unverified`, `incomplete`, `review-required` or `estimated`. A numeric result is only `estimated` when marks pass strict boundary validation and all institutional scoring inputs are present with no review notes. Partial profiles return `incomplete` and review-flagged methods return `review-required`; the mobile app maps only `estimated` to a displayed numeric score.

## 5. Accounts, central database and security trade-offs

This release provides a shared read-only verified catalogue API, consistent server-side calculation and secure local learner profiles. It intentionally **does not implement password accounts, email recovery or cross-device cloud sync without a managed database and identity provider**. Shipping ad-hoc password tables or file-based auth would create a larger POPIA/security risk than local-only profiles. A future account layer should use a managed OIDC provider, a relational database (PostgreSQL) with migration backups, row-level authorisation and a verified data-update workflow; client-side consent and deletion rights remain mandatory.

## 6. Backups, retention and operations

Static client data has no server backup because marks stay on the device. Users can download a summary and clear data locally. Server operators should:

- pin dependency lockfiles and rebuild snapshots deterministically from tagged source commits,
- store server environment secrets in the hosting secret manager (not `.env` in git),
- run stateless replicas behind HTTPS and rate limiting, with logs scrubbed of prompt text and marks (current server does not log request bodies),
- retain tagged git releases and data audit reports as version history, and
- promote monitored source baselines only after human verification.

## 7. Final product integration (v1.0.0, 29 December 2026)

- **Two native mobile apps:** Explorer (`com.bokamoso.explorer`) and Planner (`com.bokamoso.planner`) are separate Expo projects that render the same shared `BokamosoMobileApp` shell in mode-specific navigation. CI runs strict TypeScript checking across shared + both apps and exports both Android and iOS Hermes bundles. Separate EAS project initialization and signed store builds still require the owner's Expo/Apple/Google credentials.
- **Guide trust and privacy boundary (ported from PR #14 onto current `main`):**
  - Client code never sends `verifiedAps`. `sanitizeGuidePayload` discards any client-supplied APS totals.
  - The web client sends `selectedUniversityIds` (and marks, grade, interests, chat history) **only** when `consentToUseMarks === true`, and the server independently enforces the same boundary for every client (including mobile): without consent, saved grade, interests, marks, score requests and prior chat turns are stripped before building any model request.
  - `server/app.mjs` allowlists university IDs against the verified snapshot and independently recomputes APS using the bundled shared engine (`server/dist/admissions.mjs`). Only `outcome.status === 'estimated'` results are forwarded to the model or retrieval fallback; incomplete, review-required or unknown-university outcomes are never presented as numeric APS scores.
  - Learner profiles remain local to each browser/device. Local fallback on static hosting computes in the browser and is labelled `Verified-data fallback`.
- **Backend production packaging:** `server/index.mjs` binds to `process.env.HOST || '0.0.0.0'` and `process.env.PORT` and exposes `/api/health`. A root `Dockerfile` (Node 24 multi-stage, no runtime `node_modules` required) builds `server/data/verified-snapshot.json` and `server/dist/admissions.mjs` and serves the read-only catalogue, `/api/v1/aps` and `/api/guide` with `AI_API_KEY` kept server-side. Public internet deployment still requires the repository owner to choose a host and configure environment variables/secrets.
- **Three confirmed visual features on the website:**
  1. `src/components/SpiralGallery.tsx` (`#spiral`) — CSS 3D helical spiral of universities, careers, TVET routes and planner tools with clickable cards, next/previous/jump/pause controls, keyboard navigation, touch-friendly horizontal snap carousel below 960px and reduced-motion static behaviour. Content lives in `src/data/bokamosoExperience.ts`.
  2. `src/components/BokamosoAccordion.tsx` (`#story`) — eight image panels spelling **B-O-K-A-M-O-S-O** with the approved titles and story lines, prominent letters, smooth expansion, click/tap and Arrow/Home/End/Enter keyboard support, single-layout DOM rendering and links into real tools. Includes the central journey quote.
  3. `src/components/Hero.tsx` + `src/hooks/useParallax.ts` — layered 3D parallax hero (depth-rated light fields, contour rings and illustrative APS/NSC/plan cards). GPU-only `translate3d` transforms via `requestAnimationFrame`, pointer tilt only for non-touch pointers and complete disable under `prefers-reduced-motion: reduce`. `SpiralGallery` uses the same hook selectively for ambient layers.
- **Web Career Explorer and Personal Planner completion:** career cards can be saved to My Plan and compared (up to 3 side by side). `PlannerState` adds `careerIds`, `applicationStages` (7-stage personal tracker, stored per saved programme and never submitted externally) and `milestones` (personal dated goals), all validated in `parsePlannerState` and persisted in `localStorage` under `bokamoso-planner-v1`. Text exports include stages, saved careers and milestones while continuing to exclude private subject marks unless explicitly opted in.
