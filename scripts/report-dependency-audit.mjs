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
  `Dependency audit summary: ${total} vulnerable package findings — ${counts.critical ?? 0} critical, ${counts.high ?? 0} high, ${counts.moderate ?? 0} moderate, ${counts.low ?? 0} low, ${counts.info ?? 0} informational.`,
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
// npm prints a human-readable change list before its JSON payload, so extract
// the first complete JSON object rather than parsing the entire stdout string.
const dryRun = runNpm(['audit', 'fix', '--dry-run', '--json'])
const extractJsonObject = (output) => {
  const start = output.indexOf('{')
  if (start < 0) return undefined

  let depth = 0
  let inString = false
  let escaped = false
  for (let index = start; index < output.length; index += 1) {
    const character = output[index]
    if (inString) {
      if (escaped) escaped = false
      else if (character === '\\\\') escaped = true
      else if (character === '"') inString = false
      continue
    }
    if (character === '"') inString = true
    else if (character === '{') depth += 1
    else if (character === '}') {
      depth -= 1
      if (depth === 0) return output.slice(start, index + 1)
    }
  }
  return undefined
}

try {
  const json = extractJsonObject(dryRun.stdout ?? '')
  if (!json) throw new Error('No JSON object found in npm dry-run output.')
  const preview = JSON.parse(json)
  const additions = preview.add ?? []
  const changes = preview.change ?? []
  const removals = preview.remove ?? []
  const added = preview.added ?? additions.length
  const changed = preview.changed ?? changes.length
  const removed = preview.removed ?? removals.length
  const audited = preview.audited ?? 'unknown'
  console.log(
    `Read-only remediation preview: would add ${added}, remove ${removed}, change ${changed} package(s); audited ${audited}. No dependency or lockfile changes were applied.`,
  )

  for (const item of changes) {
    const name = item.from?.name ?? item.to?.name ?? 'unknown'
    const before = item.from?.version ?? 'unknown'
    const after = item.to?.version ?? 'unknown'
    console.log(`  Change preview: ${name} ${before} => ${after}`)
  }
  for (const item of additions) {
    console.log(`  Add preview: ${item.name ?? 'unknown'}@${item.version ?? 'unknown'}`)
  }
  for (const item of removals) {
    console.log(`  Remove preview: ${item.name ?? 'unknown'}@${item.version ?? 'unknown'}`)
  }
} catch (error) {
  console.warn(`Read-only remediation preview could not be parsed: ${error.message}`)
  const stdoutPreview = dryRun.stdout?.trim().slice(0, 1000)
  const stderrPreview = dryRun.stderr?.trim().split('\n').slice(-5).join('\n')
  if (stdoutPreview) console.warn(`Dry-run stdout preview: ${stdoutPreview}`)
  if (stderrPreview) console.warn(`Dry-run stderr preview: ${stderrPreview}`)
  if (dryRun.error) console.warn(`Dry-run process warning: ${dryRun.error.message}`)
}

if (result.error) {
  console.warn(`npm audit process warning: ${result.error.message}`)
}
