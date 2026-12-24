import { readFile } from 'node:fs/promises'

const reportPath = process.argv[2]
if (!reportPath) {
  console.error('Usage: node summarise-npm-audit.mjs <npm-audit-json-path>')
  process.exit(2)
}

let report
try {
  report = JSON.parse(await readFile(reportPath, 'utf8'))
} catch (error) {
  console.error('Could not read npm audit JSON:', error instanceof Error ? error.message : String(error))
  process.exit(2)
}

const summary = report.metadata?.vulnerabilities ?? {}
const total = Number(summary.total ?? (
  Number(summary.critical || 0) + Number(summary.high || 0) +
  Number(summary.moderate || 0) + Number(summary.low || 0) + Number(summary.info || 0)
))
console.log(`npm audit findings: ${total} total`)
console.log(`Critical: ${summary.critical ?? 0}; high: ${summary.high ?? 0}; moderate: ${summary.moderate ?? 0}; low: ${summary.low ?? 0}`)

const findings = Object.entries(report.vulnerabilities ?? {}).sort((a, b) => {
  const rank = { critical: 0, high: 1, moderate: 2, low: 3 }
  return (rank[a[1].severity] ?? 4) - (rank[b[1].severity] ?? 4) || a[0].localeCompare(b[0])
})

for (const [name, finding] of findings) {
  const fix = finding.fixAvailable === true
    ? 'fix available'
    : finding.fixAvailable && typeof finding.fixAvailable === 'object'
      ? `fix available via ${finding.fixAvailable.name ?? name}@${finding.fixAvailable.version ?? 'compatible version'}`
      : 'no automatic fix reported'
  console.log(`${finding.severity.toUpperCase()} | ${finding.isDirect ? 'direct' : 'transitive'} | ${name} | ${finding.range} | ${fix}`)
}

if (findings.length === 0) console.log('No known vulnerabilities reported by npm audit.')
