import { spawnSync } from 'node:child_process'

const runNpm = (args) => spawnSync('npm', args, {
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
})

const result = runNpm(['audit', '--json'])

let report
try {
  report = JSON.parse(result.stdout || '{}')
} catch {
  console.error('Dependency audit report could not be parsed.')
  if (result.stderr) console.error(result.stderr.trim())
  process.exit(0)
}

const counts = report.metadata?.vulnerabilities ?? {}
const total = ['info', 'low', 'moderate', 'high', 'critical']
  .reduce((sum, severity) => sum + (counts[severity] ?? 0), 0)

console.log(
  `Dependency audit summary: ${total} advisories — ${counts.critical ?? 0} critical, ${counts.high ?? 0} high, ${counts.moderate ?? 0} moderate, ${counts.low ?? 0} low, ${counts.info ?? 0} informational.`,
)

const vulnerabilities = Object.entries(report.vulnerabilities ?? {})
  .sort(([, a], [, b]) => {
    const rank = { critical: 4, high: 3, moderate: 2, low: 1, info: 0 }
    return (rank[b.severity] ?? 0) - (rank[a.severity] ?? 0)
  })

for (const [name, item] of vulnerabilities) {
  const fix = item.fixAvailable === true
    ? 'fix available within declared ranges'
    : item.fixAvailable === false
      ? 'no automatic fix'
      : item.fixAvailable
        ? `fix available via ${item.fixAvailable.name ?? name}@${item.fixAvailable.version ?? 'updated version'}`
        : 'fix status unknown'
  console.log(
    `- ${item.severity.toUpperCase()} ${name} [${item.isDirect ? 'direct' : 'transitive'}] range: ${item.range ?? 'not stated'}; ${fix}`,
  )

  const advisoryDetails = (item.via ?? [])
    .filter((entry) => typeof entry === 'object' && entry !== null)
    .slice(0, 3)
  for (const advisory of advisoryDetails) {
    console.log(
      `  Advisory: ${advisory.title ?? 'Untitled'}; ${advisory.url ?? 'URL not supplied'}`,
    )
  }

  if (Array.isArray(item.effects) && item.effects.length > 0) {
    console.log(`  Affects dependency paths: ${item.effects.join(', ')}`)
  }
}

// npm documents --dry-run --json as a preview of the compatible audit fixes.
// This reports the proposed install-tree changes without writing to package files.
const dryRun = runNpm(['audit', 'fix', '--dry-run', '--json'])
try {
  const preview = JSON.parse(dryRun.stdout || '{}')
  const added = preview.added ?? 0
  const removed = preview.removed ?? 0
  const changed = preview.changed ?? 0
  const audited = preview.audited ?? preview.audit?.metadata?.dependencies?.total ?? 'unknown'
  console.log(
    `Read-only remediation preview: would add ${added}, remove ${removed}, change ${changed} package(s); audited ${audited}. No dependency or lockfile changes were applied.`,
  )
  const remaining = preview.audit?.metadata?.vulnerabilities
  if (remaining) {
    console.log(
      `Preview residual advisories: ${remaining.critical ?? 0} critical, ${remaining.high ?? 0} high, ${remaining.moderate ?? 0} moderate, ${remaining.low ?? 0} low.`,
    )
  }
} catch {
  console.warn('Read-only remediation preview did not return parseable JSON.')
  const stdoutPreview = dryRun.stdout?.trim().slice(0, 2000)
  const stderrPreview = dryRun.stderr?.trim().split('\n').slice(-5).join('\n')
  if (stdoutPreview) console.warn(`Dry-run stdout preview: ${stdoutPreview}`)
  if (stderrPreview) console.warn(`Dry-run stderr preview: ${stderrPreview}`)
  if (dryRun.error) console.warn(`Dry-run process warning: ${dryRun.error.message}`)
}

if (result.error) {
  console.warn(`npm audit process warning: ${result.error.message}`)
}
