# Pending university APS source monitoring

The seven pending university methods are tracked separately from the broader university and TVET catalogue. The source registry distinguishes:
- **sourceYear**: the year printed on a prospectus or handbook;
- **intakeYear**: an intake explicitly named by the source;
- **evidenceStatus**: whether a source is an undated live page, a historical reference or an intake-labelled 2027 document.

The registry builder deliberately does **not** assign 2027 to every URL. This prevents an undated admissions page or a 2026 prospectus from being misrepresented as confirmed 2027 evidence.

## Run the seven-university monitor

From the repository root:

`npm run monitor:aps-sources`

This rebuilds the official-source registry, checks all curated evidence URLs for MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT, and writes `artifacts/source-monitor-report.json`.

The monitor reports new, unchanged, changed, failed and removed-from-registry URLs. A source URL that disappears from the generated registry is retained as a **human-review signal** rather than silently disappearing from the report or historical baseline. A changed page, a new PDF hash, a removed registry entry or a fetch error is not proof that an APS formula has changed. It must not automatically promote a source baseline, enable a calculator or alter admissions rules.

After a source has been reviewed by a researcher, record the intake year and the exact rule it supports in the relevant audit document. Only then should a deliberate code change and boundary tests be considered. The existing `--promote-baseline --urls=...` mechanism remains explicit and approval-only.
