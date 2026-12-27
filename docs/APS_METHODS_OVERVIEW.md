# APS calculation methods, sources and verification state

Bokamoso has **26 public universities**, **19 configured institution-level APS/AP/AS methods** and **seven intentionally pending/unscored methods**. (`npm run validate:data` counts UMP’s pending record and the configured methods precisely; DUT’s general 2027 method is among the configured ones and UMP’s programme-specific BEd/HC rules are retained as reference evidence only.) Always use `scripts/validate-data.mjs` output and `src/data/universities.ts` as runtime authority rather than stale prose counts in old PR notes.

## Configured method families

Each implementation lives in `src/lib/aps.ts` and is paired with university-specific notes in `src/data/universities.ts`, individual audits under `docs/admissions/` and assertions in `scripts/test-admissions.mjs`. The 19 configured institutions are UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, CPUT, CUT, DUT, NMU, Rhodes, TUT, UNISA, UFS, UL, UNIVEN and WSU, implemented through the method types in `src/types/index.ts` and institution-specific branches in `src/lib/aps.ts`.

The 19-method status does **not** mean every faculty’s complete selection score is calculated. Examples of intentionally separate scores include:

- UCT school-subject APS/FPS components versus full WPS/NBT-based faculty scores and restricted Band criteria;
- Wits Health Sciences non-APS selection (unscored);
- Stellenbosch general average versus faculty selection scores;
- CUT selection-test/LO conditions and source-specific below-30% uncertainty;
- TUT selection ambiguity when more than six eligible subjects are entered;
- UKZN 90% printed-table conflict, UL exact-100% table endpoint and WSU exact-30% overlap, which carry explicit review notes and review outcomes where relevant.

## Seven pending institutions — deliberately unscored

- **MUT:** general best-five wording conflicts with ICT best-six routes; general 0–39% conversion and universal Life Orientation treatment are missing; ICT mainstream 24 versus 25 and HRM/Public Management scope/code conflicts remain. Seven access-course records and other routes are alternative/reference routes, not NSC points formulas.
- **SMU:** school-specific methods differ; Pharmacy current 8-point table omits 0–49% and code BPRA01/BPHA01 conflict is documented (BPHA01 used from two official operational sources); Nursing publishes different constructions. Medicine/Dentistry pre-selection scores are kept separate from APS. No general SMU calculator is enabled.
- **SPU:** official 2027-labelled short-link/edition provenance and scoring basket/bonus aggregation cannot be verified from an inspectable official source; historical 2026 records and undated page leads remain unscored.
- **UFH:** seven labelled calculator fields do not establish conversion or the last-three slot selection for learners with more than seven subjects; cross-faculty Life Orientation points versus entry minimums and calculator site differences remain unresolved.
- **UMP:** general 2027 conversion, compulsory/remaining selection and general LO treatment are not confirmed. Half-LO and specific tables remain restricted to the programme pages that publish them; seven records are review-only.
- **UNIZULU:** faculty-specific scoring conflicts (FCAL/FSAE/FHSS), missing 0–9% band and provenance issues in externally hosted 2027-labelled material, and Computer Science 28/30-point and 50%/60% Mathematics discrepancies remain unresolved. The exact 80% boundary in the FSAE “above 80%” wording is also flagged.
- **VUT:** Management Sciences bonus stacking/aggregation, Accounting/Maths bonus application, Engineering subject selection and Human Sciences current 2027 method rules remain incomplete. Separate NC(V) entry routes are stored without converting them to NSC APS.

Each pending university’s `universities.ts` entry links its official website and explains these caveats to learners. Official written confirmation of intake-2027 policy plus second-person verification is required before enabling a method — never use a third-party calculator or published minimum to infer the formula.

## Testing coverage

`scripts/test-admissions.mjs` contains the institution and programme regression suite (including worked examples and formula routes). `scripts/test-nsc-and-integrity.mjs` additionally tests all 26 university records across the 17 specified boundary marks and verifies that empty, one-mark and two-mark profiles never return `qualify`, pending methods always return zero maximum/total, malformed marks/subject IDs fail and cross-institution associations are rejected.
