import http from 'node:http'
import { answerGuideRequest, sanitizeGuidePayload } from './guide-core.mjs'

const json = (res, status, payload, extraHeaders = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders })
  res.end(JSON.stringify(payload))
}

export function createGuideServer({ snapshot, apiKey, fetchImpl, baseUrl, model, allowedOrigins, admissions } = {}) {
  if (!snapshot) throw new Error('A verified snapshot is required')
  const origins = allowedOrigins || (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000').split(',').map((value) => value.trim())
  const rateBuckets = new Map()

  return http.createServer(async (req, res) => {
    const origin = req.headers.origin
    const corsOrigin = origin && origins.includes(origin) ? origin : origins[0]
    const common = {
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Vary': 'Origin',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    }
    if (req.method === 'OPTIONS') { res.writeHead(204, common); res.end(); return }
    const url = new URL(req.url || '/', 'http://localhost')

    if (req.method === 'GET' && url.pathname === '/api/health') {
      json(res, 200, { ok: true, schemaVersion: snapshot.schemaVersion, dataRevision: snapshot.dataRevision, liveModelConfigured: Boolean(apiKey || process.env.AI_API_KEY) }, { ...common, 'Cache-Control': 'no-store' }); return
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/v1/')) {
      const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 25))
      const query = (url.searchParams.get('q') || '').toLowerCase().trim()
      let rows = []
      let total = 0
      if (url.pathname === '/api/v1/universities') rows = snapshot.universities.filter((row) => `${row.name} ${row.short} ${row.province}`.toLowerCase().includes(query))
      else if (url.pathname === '/api/v1/programmes') rows = snapshot.courses.filter((row) => (!url.searchParams.get('uni') || row.uni === url.searchParams.get('uni')) && (!url.searchParams.get('province') || snapshot.universities.find((u) => u.id === row.uni)?.province === url.searchParams.get('province')) && `${row.name} ${row.faculty} ${row.programmeCode || ''}`.toLowerCase().includes(query))
      else if (url.pathname === '/api/v1/tvet-colleges') rows = (snapshot.tvetColleges || []).filter((row) => `${row.name} ${row.province || ''} ${(row.campuses || []).join(' ')}`.toLowerCase().includes(query) && (!url.searchParams.get('province') || row.province === url.searchParams.get('province')))
      else if (url.pathname === '/api/v1/tvet') rows = snapshot.tvetOfferings.filter((row) => {
        const listingStatus = row.listingStatus || 'officially-listed'
        const statusFilter = url.searchParams.get('status') || 'non-discovery'
        if (statusFilter === 'non-discovery' && listingStatus === 'discovery-lead') return false
        if (statusFilter !== 'non-discovery' && statusFilter !== 'all' && listingStatus !== statusFilter) return false
        return `${row.programme} ${row.college} ${row.system} ${row.levelLabel}`.toLowerCase().includes(query) && (!url.searchParams.get('province') || snapshot.tvetColleges.find((c) => c.name === row.college)?.province === url.searchParams.get('province'))
      })
      else if (url.pathname === '/api/v1/careers') rows = snapshot.careers.filter((row) => `${row.title} ${row.category} ${row.summary}`.toLowerCase().includes(query))
      else { json(res, 404, { error: 'Unknown API endpoint' }, common); return }
      total = rows.length
      const paged = rows.slice((page - 1) * limit, page * limit)
      json(res, 200, { dataRevision: snapshot.dataRevision, page, limit, total, data: paged }, { ...common, 'Cache-Control': 'public, max-age=300' }); return
    }

    if (req.method === 'POST' && (url.pathname === '/api/guide' || url.pathname === '/api/v1/aps')) {
      const ip = req.socket.remoteAddress || 'unknown'
      const now = Date.now()
      // Periodically drop stale per-IP buckets so long-running servers cannot grow unbounded memory maps.
      if (rateBuckets.size > 5000) for (const [key, times] of rateBuckets) { if (!times.some((time) => now - time < 60_000)) rateBuckets.delete(key) }
      const bucket = (rateBuckets.get(ip) || []).filter((time) => now - time < 60_000)
      if (bucket.length >= 30) { json(res, 429, { error: 'Too many requests. Please wait a minute and try again.' }, { ...common, 'Cache-Control': 'no-store' }); return }
      bucket.push(now); rateBuckets.set(ip, bucket)
      let size = 0
      const chunks = []
      req.on('data', (chunk) => { size += chunk.length; if (size <= 65_536) chunks.push(chunk) })
      req.on('end', async () => {
        if (size > 65_536) { json(res, 413, { error: 'Request body is too large.' }, { ...common, 'Cache-Control': 'no-store' }); return }
        let parsed
        try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { json(res, 400, { error: 'Body must be valid JSON.' }, common); return }
        const clean = sanitizeGuidePayload(parsed, snapshot.universities.map((uni) => uni.id))
        if (url.pathname === '/api/v1/aps') {
          if (!admissions) { json(res, 503, { error: 'Admissions engine bundle is unavailable. Run npm run build:server-snapshot.' }, { ...common, 'Cache-Control': 'no-store' }); return }
          const outcome = admissions.computeInstitutionAps(parsed?.uniId, parsed?.profile)
          json(res, outcome.status === 'unsupported' ? 404 : 200, { dataRevision: snapshot.dataRevision, ...outcome }, { ...common, 'Cache-Control': 'no-store' })
          return
        }
        if (clean.error) { json(res, 400, { error: clean.error }, { ...common, 'Cache-Control': 'no-store' }); return }
        try {
          const verifiedAps = []
          if (clean.value.consentToUseMarks && admissions && clean.value.profile.subjects?.length) {
            for (const uniId of clean.value.selectedUniversityIds) {
              const outcome = admissions.computeInstitutionAps(uniId, {
                grade: clean.value.profile.grade || '12',
                subjects: clean.value.profile.subjects,
              })
              if (outcome.status !== 'estimated' || !outcome.result) continue
              const university = snapshot.universities.find((uni) => uni.id === uniId)
              verifiedAps.push({
                uni: uniId,
                uniShort: university?.short || uniId,
                total: outcome.result.total,
                max: outcome.result.max,
                counted: outcome.result.counted,
                notes: outcome.result.notes,
                reviewNotes: outcome.result.reviewNotes || [],
              })
            }
          }
          const result = await answerGuideRequest({ ...clean.value, verifiedAps }, snapshot, { apiKey, fetchImpl, baseUrl, model })
          json(res, 200, result, { ...common, 'Cache-Control': 'no-store' })
        } catch { json(res, 503, { error: 'Guide service unavailable. Please retry with official source checks.' }, { ...common, 'Cache-Control': 'no-store' }) }
      })
      return
    }
    json(res, 404, { error: 'Not found' }, common)
  })
}
