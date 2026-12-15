# BOKAMOSO

BOKAMOSO is a South African post-school planning tool. It helps learners explore public universities and TVET colleges, estimate admission scores where the official method has been verified, compare selected qualifications, and connect study fields with possible careers.

## What is currently in the project

- **26 public universities** are listed in the institution directory.
- **50 public TVET colleges** are listed in the TVET directory.
- **16 university admission-scoring methods** are enabled; **10 remain pending** while their current rules are verified. Pending methods deliberately do not generate guessed scores.
- **270 selected university programme records** are currently in the programme dataset. This is a selected dataset, not a complete catalogue of all qualifications.
- Selected 2027 programme records include **48 University of Limpopo**, **61 University of the Free State**, **64 Walter Sisulu University**, and **2 UNISA** qualifications, and **15 selected Nelson Mandela University** programmes, plus **10 selected CPUT** programme routes.
- University programme requirements are modelled separately from institution-wide scores: required subjects, subject thresholds, alternative routes, NSC pass endorsements, and programme-specific score baskets are not treated as interchangeable.
- The TVET directory supports institution discovery; detailed programme coverage is still being expanded and verified.

## Admissions accuracy principles

1. Use an institution's current official prospectus, admissions page, or official programme source.
2. Keep a university's general score formula separate from each qualification's subject and selection rules.
3. Do not enable a scoring method while important parts of the conversion or subject basket remain unresolved.
4. Distinguish an academic-minimum estimate from an offer of admission. Capacity, selection, portfolios, interviews, and application deadlines can still apply.
5. Link programme records to their official sources and label selected/incomplete catalogues honestly.
6. Treat Grade 11 estimates as provisional. A final offer depends on the institution's final assessment and certified results.

The detailed evidence and unresolved questions are tracked in [the 2027 university APS verification register](docs/admissions/2027-university-aps-verification-register.md).

## Development and quality checks

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Production build:

```bash
npm run build
```

Admissions data checks:

```bash
npm run check:admissions
npm run test:admissions-logic
```

The GitHub Actions workflow runs locked dependency installation, admissions data validation, scoring/matching regression tests, lint on the admissions modules touched by this work, and the full TypeScript production build.

## Current development status

The 2027 admissions expansion is being developed on `admissions/2027-aps-ul-unisa-ufs`. Its pull request is still a draft and has **not** been merged into `main`. Review the PR and source register before merging or publishing the new admissions data.

## Important

BOKAMOSO is a planning aid, not an admissions authority. Always confirm requirements, closing dates, fees, funding, and application procedures directly with the institution and its official application channel.
