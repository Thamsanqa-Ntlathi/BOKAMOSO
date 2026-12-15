# Bokamoso

Bokamoso helps South African learners explore post-school study routes by comparing university admission-point calculations, checking indicative subject requirements, and discovering career pathways.

## Directory and verification coverage

- The institution directory lists all 26 South African public universities.
- Source-verified APS calculators are active for 12 universities: UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, University of Limpopo, Unisa, Vaal University of Technology and Walter Sisulu University.
- The other 14 universities remain visible, but their APS calculators stay disabled until the exact current formula can be verified. Bokamoso does not guess missing scoring rules.
- The programme explorer now includes 89 indicative programme records across 11 universities. New 2027 entries for the University of Limpopo, VUT and WSU link directly to the relevant official prospectus or admission brochure.
- Unisa's general APS formula is active, but its qualification catalogue has not yet been added. The app therefore shows the score and explicitly explains that programme matching is not yet available for Unisa.
- The TVET directory lists 50 public colleges with province filters.
- Subject selection includes Home Language and First Additional Language entries for all 11 official South African languages.

## Verification principles

A displayed APS formula must be supported by a current official institutional source. Programme matching is separate from general eligibility: each listed course has its own minimum APS and subject gates where those were available in the source. A “You qualify” label means only that the entered marks meet the recorded indicative minimums; it is not an admission offer or guarantee of space. Selection tests, portfolios, NBTs, campus availability, qualification-specific rules and annual updates may still apply.

The source register, formula notes and known gaps are maintained in [docs/UNIVERSITY_ADMISSIONS_VERIFICATION.md](docs/UNIVERSITY_ADMISSIONS_VERIFICATION.md).

## Development

The app uses React, TypeScript and Vite.

```bash
npm install
npm run dev
npm run build
npm run lint
```
