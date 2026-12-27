import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { fileURLToPath } from 'node:url'
import { createGuideServer } from './app.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const snapshotPath = path.join(here, 'data/verified-snapshot.json')
if (!fs.existsSync(snapshotPath)) {
  console.error('Missing server/data/verified-snapshot.json. Run `npm run build:server-snapshot` first.')
  process.exit(1)
}
const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))
const admissions = await import(pathToFileURL(path.join(here, 'dist/admissions.mjs')).href)
const port = Number(process.env.PORT || 8787)
const server = createGuideServer({ snapshot, admissions })
server.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(`Bokamoso Guide & data API listening on http://${process.env.HOST || '127.0.0.1'}:${port} (AI key configured: ${Boolean(process.env.AI_API_KEY)}; snapshot ${snapshot.dataRevision})`)
})
