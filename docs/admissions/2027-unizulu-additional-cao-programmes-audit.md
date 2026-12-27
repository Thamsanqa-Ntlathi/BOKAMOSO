# UNIZULU — additional 2027 CAO Education programme listings

**Checked:** 15 December 2026  
**Source:** Central Applications Office, “New Programmes Not Listed in the Handbook” page for 2027 January Entry.

## What the current CAO index shows

The official CAO additions page lists ten University of Zululand BEd Senior Phase and FET Phase specialisation routes. Each visible listing shows a **30 November 2026** closing date, entry term 1 and four-year duration. The programme rows contain these codes and subject specialisations:

| CAO code | Programme title / subject specialisation | Listed close date | Duration |
| --- | --- | --- | --- |
| ZU-M-IEO | BEd Senior & FET: EMS, Accounting, Business Studies | 30 Nov 2026 | 4 years |
| ZU-M-IEP | BEd Senior & FET: EMS, Accounting, Economics | 30 Nov 2026 | 4 years |
| ZU-M-IEQ | BEd Senior & FET: EMS, Economics, Business Studies | 30 Nov 2026 | 4 years |
| ZU-M-ILK | BEd Senior & FET: IsiZulu HL FET, IsiZulu HL SP, Geography | 30 Nov 2026 | 4 years |
| ZU-M-ILV | BEd Senior & FET: English FAL SP, English FAL FET, History | 30 Nov 2026 | 4 years |
| ZU-M-ILX | BEd Senior & FET: English FAL SP, English FAL FET, Tourism | 30 Nov 2026 | 4 years |
| ZU-M-ILQ | BEd Senior & FET: English FAL SP, Geography, History | 30 Nov 2026 | 4 years |
| ZU-M-ILF | BEd Senior & FET: English FAL SP, Geography, Tourism | 30 Nov 2026 | 4 years |
| ZU-M-ILI | BEd Senior & FET: English FAL SP, Geography, Tourism | 30 Nov 2026 | 4 years |
| ZU-M-ILZ | BEd Senior & FET: English FAL SP, History, Tourism | 30 Nov 2026 | 4 years |

The index says detailed minimum entry requirements are available through each row's **View Minimum Entry Requirements** action. The details themselves are not displayed in the index text available for this audit. Even where two titles appear identical, their distinct official CAO codes are retained as separate programme references.

## BOKAMOSO treatment

- Ten catalogue-only 2027 programme records are stored in `src/data/courses.ts`.
- Each record carries the exact programme code, source year, official CAO additions page, listed closing date and four-year duration note.
- A zero in the app's numeric threshold field is accompanied by a descriptive “no numeric minimum published in this index” statement; it is not presented as an APS score or a 0-point admission threshold.
- No NSC endorsement or subject thresholds are inferred. The `requirements` arrays remain empty until the detailed CAO/UNIZULU entry rules are verified.
- The shared pending-university safeguards prevent APS totals, points deficits or eligibility decisions because UNIZULU's institution-wide scoring method remains pending.
- The 30 November 2026 closing date had passed by the audit date. This does not establish whether any late application might be considered.

## Official source

- [CAO — New Programmes Not Listed in the Handbook](https://www.cao.ac.za/download/New_Programmes.html) (current page checked 15 December 2026; 2027 January-entry listings).

