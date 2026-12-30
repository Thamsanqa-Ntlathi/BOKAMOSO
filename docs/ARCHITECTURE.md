# Bokamoso technical architecture

## 1. Components and deployment boundaries

Bokamoso has four runtime parts and one research pipeline:

1. **Static web application** (`src/`): React 19, TypeScript and Vite. Production web hosting is GitHub Pages from `main` through `.github/workflows/deploy.yml`. The root production codebase is `/`; `Bokamoso_Updated_Project 2` is historical archive material and is ignored by lint, tests and deployment.
2. **Guide and verified-data API** (`server/`): Node.js HTTP service with no external runtime framework dependency. It serves paginated `/api/v1/universities`, `/api/v1/programmes`, `/api/v1/tvet`, `/api/v1/careers`, runs the shared APS engine at `/api/v1/aps` and handles `/api/guide`. AI credentials live only in server environment variables.
3. **Two Expo applications** (`mobile/explorer` and `mobile/planner`): separate iOS bundle IDs and Android package names, built from one shared native module and consuming the same API. Profile marks are kept in Expo SecureStore; non-sensitive public catalogue responses are cached in AsyncStorage.
4. **Research and release controls** (`scripts/`, `docs/research`, `.github/workflows`): data validation, regression tests, source monitoring, dependency audits and pre-deploy quality gates.

`npm run build:server-snapshot` compiles `src` data into a generated, ignored snapshot (`server/data/verified-snapshot.json`) and bundles `server/admissions-entry.ts` into `server/dist/admissions.mjs` with esbuild. This prevents catalogue duplication in hand-maintained JSON and ensures `/api/v1/aps` uses the exact web `computeAps` implementation.

## 2. Data and admission decision model

- `src/data/universities.ts`: all 26 public universities have configured APS/AP/AS method entries as of 28 December 2026; no directory method is marked pending. Configured institution methods do not certify every programme route: programme-specific baskets, faculty bonuses and source conflicts remain separately flagged through method overrides, `reviewNotes` and review-only programme outcomes.
- `src/data/courses.ts`: 519 programme records. Fields with missing official evidence remain undefined; the generated completeness report records coverage of each field.
- `src/data/tvet.ts` plus `src/data/tvet-additional/`: the curated 376-row tranche remains separately testable; `ALL_TVET_OFFERINGS` combines it with 2,730 additional rows for 3,106 unique listings. Status fields distinguish official-source listings, older/profile listings and unverified discovery leads. Intake status is separate from listing status.
- `src/data/careers.ts`: 46 structured careers linking interests, subjects, tasks, alternative routes, university keyword mappings, TVET mappings and contextual official/professional-body sources. Career links are suggestions, never employment forecasts or guaranteed outcomes.

### Fail-closed decision states

- **Invalid profile:** malformed rows, unknown subject keys, duplicates (including a blank duplicate), non-numeric/non-finite marks or marks outside inclusive 0–100 produce no score and a correction message.
- **Incomplete profile:** short subject sets remain `review`, not `qualify` or final-looking `miss`. A required formula subject failure is a `miss` only when a complete seven-subject NSC profile makes the absence conclusive (WSU/CUT-specific documented checks remain explicit).
- **Unverified or unsupported method:** `pending` remains a fail-closed state for future or legacy data, but none of the current 26 directory entries is pending as of 28 December 2026. Unimplemented method values and cross-institution course associations return `review`/error states without a numeric eligibility decision. Programme-level source or basket gaps remain review-only even when the institution-wide method is configured.
- **Non-APS selection:** Wits Health Sciences and other route-specific systems are shown as unscored reference conditions.
- **Source review:** unresolved 90%/100%/below-band/boundary conflicts attach `reviewNotes` and move affected results to review where required.

## 3. National NSC planner versus university APS

`src/lib/nsc.ts` evaluates basic NSC, Higher Certificate, Diploma and Bachelor’s mark patterns from the DBE’s published rules. It requires:

- explicit learner selection of exactly seven package subjects (when more than seven marks exist), and
- explicit selection of the institution’s language of learning and teaching (LOIT), never an assumption that English is used.

It handles multiple Home Languages, non-LO 20-credit counts, designated Bachelor’s subjects, the below-30% SBA review condition and Grade 11 provisional labels. It never replaces institutional APS or subject-specific entry rules.

## 4. AI Guide flow and trust boundary

1. Browser or mobile app sends a question, bounded conversation history, optional marks (only with explicit consent) and verified APS summaries computed by the local test engine when consent is granted.
2. Server validates payload size, field types, marks and character limits, and applies CORS allow-listing and per-IP rate limiting.
3. Retrieval ranks relevant verified universities, programme records, non-discovery TVET listings and careers. The full snapshot is never pasted into the model prompt — only selected context and method-gap notes are included.
4. System instructions prohibit invented formulas, eligibility promises and conflating source years or open intakes.
5. The server calls the OpenAI Responses API with a configurable model (default `gpt-6.3-astra`), response storage disabled, a bounded output budget and four strict, read-only function tools for university programmes, TVET routes, careers and university scoring methods. Tools query only the generated verified snapshot; the model cannot write learner records, change application data or calculate APS. Credentials are read from `AI_API_KEY` on the server and never returned. Output gets an explicit correction if it contains guaranteed-admission language.
6. Tool execution is limited to six calls across at most three model turns and shares a server-side deadline. TVET discovery-only leads are excluded and source/intake status remains explicit. Learner marks, interests and precomputed APS results are stripped server-side unless consent is true.
7. Without a key, on timeout or on upstream failure, the service returns a labelled retrieval fallback using verified records and official HTTPS links. The static GitHub Pages client also falls back to its rule-checked local Guide when `VITE_GUIDE_API_URL` is absent or unreachable.

### Server APS completeness statuses (`POST /api/v1/aps`)

The shared server APS endpoint (`server/admissions-entry.ts` + `server/dist/admissions.mjs`) returns `status` values `invalid`, `unsupported`, `pending-unverified`, `incomplete`, `review-required` or `estimated`. A numeric result is only `estimated` when marks pass strict boundary validation and all institutional scoring inputs are present with no review notes. Partial profiles return `incomplete` and review-flagged methods return `review-required`; the mobile clients map only `estimated` to a displayed numeric score. The mobile adapter also checks the requested institution against its 26-university allowlist and validates that the returned total is finite, non-negative and no greater than a finite positive maximum; unknown IDs and impossible score ranges display no numeric score or counted-subject breakdown.

## 5. Accounts, central database and security trade-offs

This release provides a shared read-only verified catalogue API, consistent server-side calculation and secure local learner profiles. It intentionally **does not implement password accounts, email recovery or cross-device cloud sync without a managed database and identity provider**. Shipping ad-hoc password tables or file-based auth would create a larger POPIA/security risk than local-only profiles. A future account layer should use a managed OIDC provider, a relational database (PostgreSQL) with migration backups, row-level authorisation and a verified data-update workflow; client-side consent and deletion rights remain mandatory.

## 6. Backups, retention and operations

Static client data has no server backup because marks stay on the device. Users can download a summary and clear data locally. Server operators should:

- pin dependency lockfiles and rebuild snapshots deterministically from tagged source commits,
- store server environment secrets in the hosting secret manager (not `.env` in git),
- run stateless replicas behind HTTPS and rate limiting, with logs scrubbed of prompt text and marks (current server does not log request bodies),
- retain tagged git releases and data audit reports as version history, and
- promote monitored source baselines only after human verification.
