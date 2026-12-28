import fs from 'node:fs/promises'
import { createServer } from 'vite'

const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })
try {
  const { UNIVERSITIES } = await server.ssrLoadModule('/src/data/universities.ts')
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { TVET_COLLEGES } = await server.ssrLoadModule('/src/data/tvet.ts')
  const { ALL_TVET_OFFERINGS } = await server.ssrLoadModule('/src/data/tvetExpanded.ts')
  const registry = []
  const add = (id, kind, institution, url, extra = {}) => {
    if (url && url.startsWith('https://') && !registry.some((item) => item.url === url)) registry.push({ id: id.slice(0, 100), kind, institution, url, intakeYear: 2027, ...extra })
  }
  for (const uni of UNIVERSITIES) add(`uni-${uni.id}`, 'university-admissions', uni.name, uni.website, { methodStatus: uni.method })
  for (const course of COURSES) if (course.programmeSourceUrl) add(`course-source-${course.uni}-${course.programmeSourceUrl}`, 'university-programme-source', course.uni, course.programmeSourceUrl, { sourceYear: course.sourceYear, programmeCode: course.programmeCode })
  for (const offering of ALL_TVET_OFFERINGS) if (offering.listingStatus !== 'discovery-lead') add(`tvet-source-${offering.college}-${offering.sourceUrl}`, 'tvet-programme-source', offering.college, offering.sourceUrl, { sourceYear: offering.sourceYear, lastVerifiedDate: offering.sourceCheckedAt })
  for (const college of TVET_COLLEGES) add(`tvet-home-${college.name}`, 'tvet-institution-site', college.name, college.website)
  await fs.mkdir('docs/research', { recursive: true })
  await fs.writeFile('docs/research/source-registry.json', JSON.stringify({ version: 1, purpose: 'Monitoring register; entries are discovery URLs and do not all represent 2027 requirements', entries: registry }))
  console.log(`Built source monitoring registry with ${registry.length} unique official HTTPS URLs.`)
} finally { await server.close() }
