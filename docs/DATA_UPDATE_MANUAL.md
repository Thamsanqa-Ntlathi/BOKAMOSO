# Bokamoso data verification and update manual

## 1. Non-negotiable rules

1. Official university prospectuses, faculty admission pages, CAO handbooks/notices, DHET/QCTO registers and college-owned pages are primary evidence.
2. Record **source edition/intake year** separately from the date checked. A current undated page is undated evidence; a 2026 prospectus is not relabelled 2027.
3. A published programme APS minimum alone never proves a complete university APS formula. Do not infer omitted bands, Life Orientation weights, subject counts or bonus stacking.
4. The seven unresolved methods (MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT) remain unscored until an official, intake-applicable complete rule is verified and tested. Where one university uses faculty-specific non-compatible systems, expose school-specific reference rules or non-calculated alternatives rather than one misleading general calculator.
5. Keep NSC, Senior Certificate, NC(V), N3/N4 and other access routes in separate `admissionAlternatives` records. Never score NC(V) marks as NSC APS.
6. Never claim admission, bursary approval or an open campus place from meeting published minimums.

## 2. Adding or correcting a university programme

Use an existing `Course` record pattern in `src/data/courses.ts`:

- exact official name, faculty, institution code and programme code/SAQA ID if published;
- qualification type/level and mainstream versus extended separation (`pathway` only when it is an alternative route; do not merge codes);
- `minAps`, `minApsBySubject` or `scoreType: 'not-calculated'` plus `thresholdDescription` where there is no numeric APS floor;
- `requirements` with canonical subject keys, alternative `anyOf` sets, distinct `minSubjects` and `minimumBySubject` where different subjects have different percentages;
- `sourceYear`, `applicationDeadline` (ISO calendar date only when officially published), `campuses` only where explicit, `programmeSourceUrl`, `supportingSources` and visible `admissionReview` for conflicts;
- never copy a deadline from an expired cycle without its source year, and never treat registration dates as application deadlines.

Run `npm run report:catalogue`, `npm run validate:data`, `npm run test:admissions` and `npm run build:server-snapshot` before review. Do not edit generated `server/data/verified-snapshot.json` by hand.

## 3. TVET evidence rules

- Separate `NC(V)`, `NATED / Report 191` and `Occupational qualification`.
- Record N-levels/stages and teach-out or phase-out warnings from official circulars/prospectuses. Do not present a repeater/teach-out route as new-student intake.
- Set `listingStatus`:
  - `officially-listed`: title found on a cited current official college page/document (intake still `not-confirmed` unless separately dated evidence says otherwise);
  - `historical-listing`: older edition or profile page with future/mixed plans, clearly labelled for currency confirmation;
  - `discovery-lead`: only non-official/historical discovery evidence or an inaccessible official page. Include `discoverySourceUrl` and label the official-domain limitation. Discovery leads are excluded from career default links and clearly badged red/amber in search.
- Keep the 43 DHET 2026 provider/occupational records as a dated snapshot, not proof that every listed provider runs a current class.

## 4. Monitoring official sources

The registry at `docs/research/source-registry.json` contains 407 unique official HTTPS URLs. A weekly GitHub Action checks a sample and uploads a report artifact. To run locally:

```bash
npm run build:source-registry   # only after intentionally reviewing source URL additions
node scripts/monitor-sources.mjs --limit=120
```

Outputs are written to `artifacts/source-monitor-report.json`. States are `unchanged`, `new-source-unreviewed`, `changed-needs-human-review` or `fetch-error-needs-review`. Hash changes are only prompts — page templates, calendars and tracking pixels can change without admissions content changing.

Never auto-merge a monitor report into `src/data`. After manually reading the changed page/PDF, confirming intake applicability and updating tests/data, explicitly promote only those URLs into the hash baseline:

```bash
node scripts/monitor-sources.mjs --promote-baseline --urls=https://example.ac.za/verified-prospectus-url
```

Promotion refuses failed fetches and appends the superseded hash to a bounded `history` list.

## 5. Research quality control and error correction

- Two-person review for any newly enabled APS formula and for corrections to an existing formula: one researcher transcribes, a second checks printed page/table scope and conversion boundaries.
- Test official worked examples where published, plus all band boundaries (0, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 89, 90, 99 and 100), extra/missing subjects, Mathematics versus Mathematical Literacy, Life Orientation, and Grade 11 versus Grade 12 contexts.
- Keep superseded prospectus PDFs and audit notes under `docs/admissions` with source dates; never delete evidence of an earlier rule while historical programme records still cite it.
- Institutions or learners can report an error through the repository’s **Report incorrect information** link (GitHub Issue template). Reports must exclude ID numbers, passwords and full unredacted transcripts. Triage: confirm source and intake year → reproduce → add regression test → update data + audit note → deploy through PR review. Urgent safety errors disable affected calculations/results first rather than leaving a known false formula live.
