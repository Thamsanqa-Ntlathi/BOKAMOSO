import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const sourcePath = join(root, 'src/data/tvet-programmes.ts')
const outputDirectory = join(root, 'src/data/generated/tvet')
const source = readFileSync(sourcePath, 'utf8')

const multilineRows = [...source.matchAll(/^[ \t]*\{\r?\n[ \t]*id: "([^"]+)",([\s\S]*?)^[ \t]*\},?[ \t]*$/gm)]
  .map(([, id, body]) => {
    const read = (field, singleQuoted = false) => {
      const quotePattern = singleQuoted ? `['"]` : '"'
      return body.match(new RegExp(`(?:\\b${field}\\b|"${field}")\\s*:\\s*${quotePattern}([^${singleQuoted ? "'\\"" : '"'}]*)${quotePattern}`))?.[1] ?? ''
    }
    return {
      id,
      institutionId: read('institutionId'),
      campusId: read('campusId'),
      officialTitle: read('officialTitle'),
      qualificationType: read('qualificationType'),
      level: read('level'),
      sourceUrl: read('sourceUrl'),
      sourceTitle: read('sourceTitle'),
      lastCheckedAt: read('lastCheckedAt'),
      listingStatus: read('listingStatus', true),
      intakeStatus: read('intakeStatus', true),
      ...(body.includes('availabilityNote') ? { availabilityNote: read('availabilityNote') } : {}),
    }
  })

const compactRows = [...source.matchAll(/^[ \t]*(\{"id":.*\})[,]?[ \t]*$/gm)]
  .map(([, row]) => JSON.parse(row))

const multilineJsonRows = [...source.matchAll(/^[ \t]*\{\r?\n(?=[ \t]*"id"\s*:)[\s\S]*?^[ \t]*\},?[ \t]*$/gm)]
  .map(([row]) => JSON.parse(row.trim().replace(/,$/, '')))

const rows = [...multilineRows, ...compactRows, ...multilineJsonRows]
const declared = [...source.matchAll(/\bid:\s*["'][^"']+["']|"id"\s*:\s*"[^"]+"/g)].length
if (rows.length !== declared) {
  throw new Error(`Refusing to generate incomplete TVET chunks: parsed ${rows.length} of ${declared} source rows`)
}
if (new Set(rows.map(row => row.id)).size !== rows.length) {
  throw new Error('Refusing to generate TVET chunks with duplicate programme IDs')
}

const grouped = new Map()
for (const row of rows) {
  if (!/^[a-z0-9-]+$/.test(row.institutionId)) throw new Error(`Invalid college ID on ${row.id}`)
  const group = grouped.get(row.institutionId) ?? []
  group.push(row)
  grouped.set(row.institutionId, group)
}

mkdirSync(outputDirectory, { recursive: true })
const expectedFiles = new Set([...grouped.keys()].map(id => `${id}.json`))
for (const file of readdirSync(outputDirectory)) {
  if (file.endsWith('.json') && !expectedFiles.has(file)) unlinkSync(join(outputDirectory, file))
}
for (const [institutionId, listings] of grouped) {
  writeFileSync(join(outputDirectory, `${institutionId}.json`), JSON.stringify(listings))
}

console.log(`Generated ${grouped.size} lazy TVET chunks for ${rows.length} programme listings.`)
