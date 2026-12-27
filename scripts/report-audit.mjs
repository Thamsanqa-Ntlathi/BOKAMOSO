import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'

const result = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024 })
const report = JSON.parse(result.stdout || '{}')
await fs.mkdir('artifacts', { recursive: true })
await fs.writeFile('artifacts/npm-audit.json', JSON.stringify(report, null, 2))
const metadata = report.metadata || {}
console.log('Saved full npm audit JSON to artifacts/npm-audit.json')
console.log('Vulnerability summary:', metadata.vulnerabilities)
for (const [name, item] of Object.entries(report.vulnerabilities || {})) {
  console.log(`- ${name}: severity=${item.severity}; direct=${item.isDirect}; range=${item.range}; fix=${JSON.stringify(item.fixAvailable)}; via=${item.via.map((v) => typeof v === 'string' ? v : v.title).join('; ')}`)
}
process.exitCode = result.status && (metadata.vulnerabilities?.high || metadata.vulnerabilities?.critical) ? 1 : 0
