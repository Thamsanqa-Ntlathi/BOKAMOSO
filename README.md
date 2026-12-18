# BOKAMOSO

BOKAMOSO is a South African post-school planning tool. It helps learners explore public universities and TVET colleges, estimate admission scores where the official method has been verified, compare selected qualifications, and connect study fields with possible careers.

## What is currently in the project

- **26 public universities** are listed in the institution directory.
- **50 public TVET colleges** are listed in the TVET directory.
- **18 university admission-scoring methods** are enabled; **8 remain pending** until their current institutional rules are fully verified. Pending methods deliberately do not generate guessed scores.
- **439 selected university programme records** are currently included. This is a selected dataset, not a complete catalogue of every qualification.
- The expanded 2027 programme data includes **48 University of Limpopo**, **61 University of the Free State**, **2 UNISA**, **64 Walter Sisulu University**, **15 Nelson Mandela University**, **17 CPUT**, **4 TUT**, **48 UNIVEN**, **46 VUT**, and **64 University of Fort Hare** routes (369 selected records across these ten institutions).
- The remaining selected programme records cover routes at UCT, Wits, UP, UJ, UKZN, NWU, UWC and Stellenbosch.
- University programme requirements are modelled separately from institution-wide scores: required subjects, subject thresholds, alternative routes, NSC pass endorsements, and programme-specific score baskets are not treated as interchangeable.
- Wits Further Studies (IEB Advanced Programme) results can be entered separately and are only included in Wits' APS where its rules permit; they are never treated as NSC subjects for certificate-pass estimates or other university NSC score baskets.
- The TVET directory supports institution discovery; detailed TVET programme coverage is still being expanded and verified.

## Admissions accuracy principles

1. Use an institution's current official prospectus, admissions page, or official programme source.
2. Keep a university's general score formula separate from each qualification's subject and selection rules.
3. Do not enable a scoring method while important parts of the conversion or subject basket remain unresolved.
4. Distinguish an academic-minimum estimate from an offer of admission. Capacity, selection, portfolios, interviews, and application deadlines can still apply.
5. Link programme records to their official sources and label selected/incomplete catalogues honestly.
6. Treat Grade 11 estimates as provisional. A final offer depends on the institution's final assessment and certified results.
7. Treat NSC certificate endorsements as estimates only: IEB Further Studies are excluded, all registered NSC results supplied are assessed, and additional subjects count only when they meet DBE registration and assessment conditions. The estimate cannot verify SBA evidence, condonation or final certification.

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
