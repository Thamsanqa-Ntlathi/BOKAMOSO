# Bokamoso

Bokamoso helps South African learners explore post-school study routes by comparing university admission-point calculations, checking indicative subject requirements, and discovering career pathways.

## Directory and verification coverage

- The institution directory lists all 26 South African public universities.
- APS calculators with current-source records are active for 15 universities: CPUT, UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, TUT, University of Limpopo, Unisa, UFS, VUT and WSU.
- The other 11 universities remain visible, but their APS calculators stay disabled until the exact current formula can be verified. Bokamoso does not guess missing scoring rules.
- The programme explorer includes 169 indicative programme records across 14 universities. New 2027 entries for CPUT, TUT, UFS, Unisa, the University of Limpopo, VUT and WSU link to the relevant prospectus or official admission guide. Some programme-specific conditions still require a manual check and are flagged in results.
- Unisa's general APS formula is active, with nine qualification records covering engineering, accounting, IT and computing. Some statutory endorsement and curriculum conditions are flagged for manual review.
- The TVET directory lists 50 public colleges with province filters.
- Subject selection includes Home Language and First Additional Language entries for all 11 official South African languages.

## Verification principles

A displayed APS formula must be supported by a current institutional source. Programme matching is separate from general eligibility: each listed course has its own minimum APS and subject gates where those were available in the source. A “You qualify” label means only that the entered marks meet the recorded indicative minimums; it is not an admission offer or guarantee of space. Selection tests, portfolios, NBTs, campus availability, qualification-specific rules and annual updates may still apply.

The source register, formula notes and known gaps are maintained in [docs/UNIVERSITY_ADMISSIONS_VERIFICATION.md](docs/UNIVERSITY_ADMISSIONS_VERIFICATION.md).

## Development

The app uses React, TypeScript and Vite.

```bash
npm install
npm run dev
node scripts/verify-admissions-data.mjs
npm run build
npm run lint
```
