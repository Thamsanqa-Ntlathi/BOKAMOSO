# University of Pretoria 2027 programme-source audit

**Source checked:** University of Pretoria, *2027 Application requirements for undergraduate programmes* (published by the Department of Enrolment and Student Administration in December 2025).

**Official source:** [UP 2027 application requirements tables](https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf?VersionId=vw30gCBk2BMAXzOhFSBflmkFOHOMFOoa)

## Scope and use in Bokamoso

The official table is an intake-specific source for programme names, NSC/IEB subject achievement levels and minimum APS figures. It covers multiple faculties and explicitly identifies some programmes as selection programmes. It also warns that UP's qualification names may change during its HEQSF alignment process.

Bokamoso attaches this PDF as a **supporting source**, not as a programme-specific URL, to the 27 University of Pretoria programme records currently represented in the catalogue. Each of those records is dated `sourceYear: 2027`. The PDF link is retained on each record so a learner can open the original faculty requirements table.

This is a source cross-reference for the existing 27-record sample. It does **not** mean the University's full qualification catalogue has been transcribed, that every specialisation has its own card, or that the recorded APS is an admission offer.

## Programme records cross-referenced

| Faculty / school in the 2027 table | Bokamoso records | Coverage in the source |
|---|---:|---|
| Economic and Management Sciences | 6 | BCom Accounting Sciences; general three-year and four-year BCom routes; BCom Investment Management; BCom Economics / Financial Management Sciences; BCom Law. The source separates named specialisations and their subject-level thresholds. |
| Education | 1 | BEd route record covering Early Childhood, Foundation, Intermediate, Senior Phase and FET Teaching. The source shows the baseline English level and APS; selection criteria also apply. |
| Law | 1 | LLB. The source lists English achievement level 6 and APS 35. |
| Humanities | 1 | BA specialising in Law. The source refers this route to the Humanities table and records its applicable APS row separately from the LLB. |
| Engineering, Built Environment and IT | 4 | Four-year BEng routes; five-year foundation BEng route; BSc Computer Science; BSc Information Technology in Information and Knowledge Systems. |
| Health Sciences | 7 | MBChB; Dentistry; Occupational Therapy; Physiotherapy; Radiography in Diagnostics; Dietetics; Nursing Science. Nursing specifically names Life Sciences rather than Physical Sciences. |
| Veterinary Science | 2 | Veterinary Science and Veterinary Nursing. The Veterinary Nursing row permits Physical Sciences or Life Sciences. |
| Natural and Agricultural Sciences | 5 | Biological Sciences; Physical Sciences pathways; Mathematics / Applied Mathematics; Actuarial and Financial Mathematics; selected four-year foundation routes for Ecology / Human Physiology. |
| **Total** | **27** | All 27 currently configured UP programme records carry the same official 2027 supporting-source URL and `sourceYear: 2027`. |

## Important interpretation controls

- **Selection is not guaranteed.** A number of the source's programme rows carry a selection marker and explicitly state that additional selection criteria apply. The APS and subject checks in Bokamoso are therefore minimum-requirement screens, not offers or admission predictions.
- **Do not substitute subjects.** The source explicitly identifies special cases, including Life Sciences for Nursing and alternatives for Veterinary Nursing. The programme-specific subject rules in the data must be kept separate from the general APS method.
- **Foundation routes stay distinct.** The five-year BEng route and four-year BSc foundation routes are retained as separate pathway records with their own thresholds.
- **Names can change.** UP's introductory note describes ongoing HEQSF qualification alignment. Programme titles should be rechecked against the current faculty prospectus before expanding or renaming catalogue records.
- **No unsupported metadata was inferred.** This requirements PDF does not, by itself, establish a programme code, SAQA ID, campus offering, duration, or a universally applicable application deadline for every record. Those fields remain blank unless separately supported by an appropriate official source.
- **Dates require care.** The PDF's faculty closing-date notes are not copied into the course-level ISO deadline field in this change. The application-cycle year must be unambiguous before a deadline is entered.
- **Programme coverage remains partial.** The 27 records are the current Bokamoso sample for UP, not a complete transcription of every UP qualification, stream, specialisation or alternative route.

## Automated integrity check

The programme-catalogue audit now checks that:

1. The UP sample still contains 27 separately modelled records.
2. Every UP record has `sourceYear: 2027`.
3. Every UP record retains the exact official 2027 requirements-table URL in `supportingSources`.

The check protects the source association from accidental removal. It does not replace a human comparison of each programme rule against the PDF or later university notices.
