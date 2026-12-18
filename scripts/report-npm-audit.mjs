import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const reportPath = process.argv[2]
assert.ok(reportPath, 'Usage: node scripts/report-npm-audit.mjs <npm-audit-json-path>')

const report = JSON.parse(readFileSync(reportPath, 'utf8'))
const vulnerabilities = report.vulnerabilities ?? {}
const severityRank = { critical: 0, high: 1, moderate: 2, low: 3, info: 4 }

const entries = Object.entries(vulnerabilities)
  .map(([name, item]) => ({
    name,
    severity: item.severity ?? 'unknown',
    isDirect: Boolean(item.isDirect),
    range: item.range ?? 'not supplied',
    via: (item.via ?? []).map((advisory) =>
      typeof advisory === 'string'
        ? advisory
        : `${advisory.title ?? advisory.name ?? 'Advisory'} (${advisory.url ?? 'no URL'})`,
    ),
    fixAvailable: item.fixAvailable ?? false,
    effects: item.effects ?? [],
  }))
  .sort((a, b) =>
    (severityRank[a.severity] ?? 5) - (severityRank[b.severity] ?? 5) ||
    a.name.localeCompare(b.name),
  )

const counts = report.metadata?.vulnerabilities ?? {}
console.log('Full dependency-tree audit summary:')
console.log(
  Object.entries(counts)
    .map(([severity, count]) => `${severity}: ${count}`)
    .join(' | ') || 'No aggregate severity counts were supplied.',
)

for (const item of entries) {
  console.log(
    `- ${item.name}: ${item.severity}; ${item.isDirect ? 'direct' : 'transitive'}; affected range ${item.range}; fix available: ${JSON.stringify(item.fixAvailable)}`,
  )
  for (const advisory of item.via) console.log(`  advisory: ${advisory}`)
  if (item.effects.length) console.log(`  affects: ${item.effects.join(', ')}`)
}
