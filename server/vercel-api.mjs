import { createGuideServer } from './app.mjs'
import snapshot from './data/verified-snapshot.json' with { type: 'json' }
import * as admissions from './dist/admissions.mjs'

const localOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]
const deployedOrigins = [
  process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : '',
  'https://bokamoso-za.vercel.app',
].filter(Boolean)

const guideServer = createGuideServer({
  snapshot,
  admissions,
  allowedOrigins: [...new Set([...localOrigins, ...deployedOrigins])],
})

export function createGuideApiHandler(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/api/')) {
    throw new TypeError('A concrete /api route path is required.')
  }

  return function handler(req, res) {
    const incoming = new URL(req.url || '/', 'http://localhost')
    // Vercel filesystem API functions are mapped one route per file. Normalize
    // the path explicitly so deployed functions and local tests share routing.
    req.url = pathname + incoming.search
    guideServer.emit('request', req, res)
  }
}
