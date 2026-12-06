# BOKAMOSO Execution System

## Purpose
A repeatable operating process for expanding and verifying BOKAMOSO's South African university and TVET programme data without sacrificing accuracy.

## Operating cycle
1. **Research** — locate the current official prospectus, admissions page, faculty page, or official programme catalogue.
2. **Verify** — record the exact rule, qualification, subject requirement, minimum achievement, selection condition, campus, intake year, and source location. Distinguish confirmed facts from missing or ambiguous information.
3. **Record** — update the canonical data and the progress register in the same change.
4. **Review** — run the data validator, lint, type-check, and production build.
5. **Report** — report newly completed items, outstanding items, blockers, evidence, and the next work batch. Never repeat old updates as new progress.
6. **Monitor** — recheck official sources when a new prospectus/intake is published or a source URL changes.

## Workstreams and ownership
| Workstream | Scope | Completion evidence |
|---|---|---|
| APS methods | Remaining university-specific APS calculation methods | Official method documented; test cases pass; no unsupported assumptions |
| TVET programmes | 50 public TVET colleges | Programme, campus, qualification, entry requirements and intake verified against official sources |
| University programmes | 26 public universities | Programme requirements, subject prerequisites, selection rules and campus verified |
| Quality assurance | All institution and programme data | Data validation, lint, TypeScript and production build pass |
| Documentation | All research batches | Sources, dates checked, decisions and unresolved questions recorded |

## Evidence standard
- Prefer official institution websites, official prospectuses and official admissions documents.
- Record the academic/intake year and date checked.
- A source must support the specific claim recorded, not merely mention the institution.
- Keep source URL and page/section reference wherever available.
- Label entries **verified**, **partially verified**, **pending**, or **conflicting**.
- Never infer an entry requirement from another programme, campus, year, or institution.
- If official sources conflict, preserve both references and mark the entry **conflicting** pending resolution.
- Do not present incomplete APS inputs as a final APS score.

## Parallel research protocol
Parallelise independent institutions and programme families. Keep a single canonical record per institution/programme. Before merging a batch, reconcile duplicate programme names, campuses, year labels and conflicting source claims. Parallel work does not mean skipping source checks.

## Definition of done for a data item
An item is complete only when:
1. The official source is accessible and relevant to the correct intake year.
2. All required fields are captured.
3. The source URL and checked date are recorded.
4. The item passes schema/data validation.
5. Any uncertainty is explicitly retained rather than silently guessed.

## Quality gate
Run:
- `npm ci`
- `npm run validate:data`
- `npm run lint`
- `npm run build`

A batch is not marked release-ready unless all required checks pass. A successful earlier run does not validate later commits; check the latest branch head's workflow run.

## Progress reporting
Every report must separate:
- New work completed since the previous report
- Previously completed work (only when needed for context)
- Remaining work
- Blockers and decisions needed from the project owner
- Latest commit and CI status

Do not claim background work is occurring between sessions unless an enabled automation or external runner confirms it. Scheduled reports can inspect current repository state and report progress; they do not themselves perform continuous research or modify code.

## Safety and change control
- Work on `aps-accuracy-upgrade` unless the project owner changes the target.
- Do not merge PRs, deploy, alter secrets, or change production data without explicit approval.
- Use small, reviewable commits and keep the existing draft PR open until the latest changes pass validation.
