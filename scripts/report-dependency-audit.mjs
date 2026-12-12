import { spawnSync } from 'node:child_process'

const result = spawnSync('npm', ['audit', '--json'], {
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
})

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
    ? 'fix available'
    : item.fixAvailable === false
      ? 'no automatic fix'
      : item.fixAvailable
        ? `fix available via ${item.fixAvailable.name ?? name}@${item.fixAvailable.version ?? 'updated version'}`
        : 'fix status unknown'
  console.log(
    `- ${item.severity.toUpperCase()} ${name} [${item.isDirect ? 'direct' : 'transitive'}] range: ${item.range ?? 'not stated'}; ${fix}`,
  )
}

if (result.error) {
  console.warn(`npm audit process warning: ${result.error.message}`)
}
