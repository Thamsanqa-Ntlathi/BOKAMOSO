import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export const hashBuffer = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex')

export function compareSnapshots(previous = {}, current = {}) {
  const currentResults = Object.entries(current).map(([url, record]) => {
    const prior = previous[url]
    const state = record.error ? 'fetch-error-needs-review' : !prior ? 'new-source-unreviewed' : prior.sha256 !== record.sha256 || prior.status !== record.status ? 'changed-needs-human-review' : 'unchanged'
    return { url, state, institution: record.institution ?? prior?.institution ?? 'Unknown institution', priorHash: prior?.sha256 ?? null, currentHash: record.sha256 ?? null, status: record.status ?? null, checkedAt: record.checkedAt ?? null }
  })
  const removedResults = Object.entries(previous)
    .filter(([url]) => !Object.hasOwn(current, url))
    .map(([url, prior]) => ({
      url,
      state: 'removed-from-registry-needs-review',
      institution: prior.institution ?? 'Unknown institution',
      priorHash: prior.sha256 ?? null,
      currentHash: null,
      status: null,
      checkedAt: null,
    }))
  return [...currentResults, ...removedResults]
}

/** Manual promotion only: preserves superseded snapshots in a bounded historical archive. */
export function promoteVerifiedBaseline(previous = {}, report = {}, approvedUrls = [], promotedAt = new Date().toISOString()) {
  const next = { ...previous }
  const allowed = new Set(approvedUrls)
  for (const item of report.results || []) {
    if (!allowed.has(item.url) || item.state === 'fetch-error-needs-review') continue
    const currentRecord = report.records[item.url]
    if (!currentRecord || currentRecord.error) continue
    next[item.url] = {
      institution: currentRecord.institution ?? item.institution ?? previous[item.url]?.institution ?? 'Unknown institution',
      kind: currentRecord.kind ?? previous[item.url]?.kind ?? null,
      sha256: currentRecord.sha256, status: currentRecord.status, checkedAt: currentRecord.checkedAt,
      approvedAt: promotedAt,
      history: [...(previous[item.url]?.history || []).slice(-9), ...(previous[item.url] ? [{ institution: previous[item.url].institution ?? null, kind: previous[item.url].kind ?? null, sha256: previous[item.url].sha256, checkedAt: previous[item.url].checkedAt, approvedAt: previous[item.url].approvedAt }] : [])],
    }
  }
  return next
}

async function fetchOne(entry, timeoutMs = 12000) {
  try {
    const response = await fetch(entry.url, { headers: { 'User-Agent': 'BokamosoSourceMonitor/1.0 (+human-verification-only)' }, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) })
    const reader = response.body?.getReader()
    const chunks = []; let size = 0
    if (reader) while (size < 8_000_000) { const part = await reader.read(); if (part.done) break; chunks.push(part.value); size += part.value.byteLength }
    const buffer = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)))
    return { institution: entry.institution, kind: entry.kind, status: response.status, contentType: response.headers.get('content-type'), bytesSampled: buffer.byteLength, sha256: hashBuffer(buffer), checkedAt: new Date().toISOString(), finalUrl: response.url }
  } catch (error) {
    return { institution: entry.institution, kind: entry.kind, error: error instanceof Error ? error.message : 'fetch failed', checkedAt: new Date().toISOString() }
  }
}

export async function runMonitor({ entries, baseline = {}, limit = entries.length, fetcher = fetchOne } = {}) {
  const selected = entries.slice(0, limit)
  const records = {}
  let cursor = 0
  const worker = async () => { while (cursor < selected.length) { const entry = selected[cursor++]; records[entry.url] = await fetcher(entry) } }
  await Promise.all(Array.from({ length: Math.min(6, selected.length || 1) }, worker))
  const results = compareSnapshots(baseline, records)
  return { generatedAt: new Date().toISOString(), checkedCount: selected.length, summary: results.reduce((acc, item) => { acc[item.state] = (acc[item.state] || 0) + 1; return acc }, {}), results, records }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const limitArg = args.find((arg) => arg.startsWith('--limit='))
  const limit = limitArg ? Number(limitArg.split('=')[1]) : 60
  const pendingApsOnly = args.includes('--pending-aps')
  const registry = JSON.parse(await fs.readFile('docs/research/source-registry.json', 'utf8'))
  const baselinePath = 'docs/research/source-baseline.json'
  const baseline = JSON.parse(await fs.readFile(baselinePath, 'utf8').catch(() => '{}'))
  if (args.includes('--promote-baseline')) {
    const urlsArg = args.find((arg) => arg.startsWith('--urls='))
    const urls = (urlsArg ? urlsArg.slice('--urls='.length) : '').split(',').map((value) => value.trim()).filter(Boolean)
    if (!urls.length) throw new Error('Baseline promotion requires an explicit comma-separated --urls= list after human verification.')
    const report = JSON.parse(await fs.readFile('artifacts/source-monitor-report.json', 'utf8'))
    const promoted = promoteVerifiedBaseline(baseline.snapshots || {}, report, urls)
    await fs.writeFile(baselinePath, JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), snapshots: promoted }, null, 2))
    console.log('Promoted only the explicitly approved URLs into the historical baseline.')
    process.exit(0)
  }
  const entries = pendingApsOnly ? registry.entries.filter((entry) => entry.kind === 'university-aps-evidence') : registry.entries
  if (pendingApsOnly && !entries.length) throw new Error('No curated pending-university APS sources found. Rebuild the source registry first.')
  const report = await runMonitor({ entries, baseline: baseline.snapshots || {}, limit: pendingApsOnly ? entries.length : limit })
  await fs.mkdir('artifacts', { recursive: true })
  await fs.writeFile('artifacts/source-monitor-report.json', JSON.stringify(report, null, 2))
  console.log('Source monitor report written to artifacts/source-monitor-report.json:', report.summary)
  console.log('Data files were NOT modified. Review evidence manually before promoting a baseline or changing admissions records.')
}
