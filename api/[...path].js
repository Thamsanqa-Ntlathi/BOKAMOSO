import { createGuideServer } from '../server/app.mjs'
import snapshot from '../server/data/verified-snapshot.json' with { type: 'json' }
import * as admissions from '../server/dist/admissions.mjs'

const localOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]
const deployedOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  'https://bokamoso-za.vercel.app',
].filter(Boolean)

const guideServer = createGuideServer({
  snapshot,
  admissions,
  allowedOrigins: [...new Set([...localOrigins, ...deployedOrigins])],
})

export default function handler(req, res) {
  // Reuse the exact same tested API implementation for Vercel serverless requests.
  guideServer.emit('request', req, res)
}
