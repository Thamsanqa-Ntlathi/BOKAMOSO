import fs from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { build as bundleServerModule } from 'esbuild'

const root = process.cwd()
const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})
try {
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { UNIVERSITIES } = await server.ssrLoadModule('/src/data/universities.ts')
  const { TVET_COLLEGES } = await server.ssrLoadModule('/src/data/tvet.ts')
  const { ALL_TVET_OFFERINGS } = await server.ssrLoadModule('/src/data/tvetExpanded.ts')
  const { CAREERS } = await server.ssrLoadModule('/src/data/careers.ts')
  const snapshot = {
    schemaVersion: '1.0',
    dataRevision: '2026-12-27',
    admissionIntakeContext: 2027,
    universities: UNIVERSITIES.map((u) => ({
      id: u.id, name: u.name, short: u.short, province: u.province, method: u.method,
      methodNote: u.methodNote, max: u.max, scaleLabel: u.scaleLabel, website: u.website,
      planningNotice: u.planningNotice ? { title: u.planningNotice.title, sourceYear: u.planningNotice.sourceYear, sourceUrl: u.planningNotice.sourceUrl } : undefined,
    })),
    courses: COURSES.map((c) => ({
      id: c.id, uni: c.uni, name: c.name, faculty: c.faculty, minAps: c.minAps,
      maxAps: c.maxAps, minApsBySubject: c.minApsBySubject, programmeCode: c.programmeCode,
      qualificationLevel: c.faculty, sourceYear: c.sourceYear, applicationDeadline: c.applicationDeadline,
      thresholdDescription: c.thresholdDescription, scoreType: c.scoreType ?? 'aps',
      campuses: c.campuses, pathway: c.pathway ?? false, note: c.note,
      admissionAlternatives: c.admissionAlternatives, programmeSourceUrl: c.programmeSourceUrl ?? c.supportingSources?.[0]?.url ?? UNIVERSITIES.find((u) => u.id === c.uni)?.website,
      requirements: c.requirements.map((r) => ({ label: r.label, anyOf: r.anyOf, min: r.min, minimumBySubject: r.minimumBySubject, publishedThresholdText: r.publishedThresholdText })),
      admissionReview: c.admissionReview,
    })),
    tvetColleges: TVET_COLLEGES,
    tvetOfferings: ALL_TVET_OFFERINGS.map((o) => ({
      id: o.id, college: o.college, programme: o.programme, system: o.system,
      levelLabel: o.levelLabel, campus: o.campus, sourceUrl: o.sourceUrl,
      sourceCheckedAt: o.sourceCheckedAt, sourceYear: o.sourceYear, listingStatus: o.listingStatus ?? 'officially-listed',
      intakeStatus: o.intakeStatus ?? 'not-confirmed', entryRequirements: o.entryRequirements,
      durationLabel: o.durationLabel, statusNote: o.statusNote,
    })),
    careers: CAREERS.map((c) => ({ id: c.id, title: c.title, category: c.category, summary: c.summary, subjects: c.subjects, qualificationPathways: c.qualificationPathways, interests: c.interests,
      courseKeywords: c.courseKeywords, tvetProgrammeNames: c.tvetProgrammeNames, alternativeRoutes: c.alternativeRoutes, sources: c.sources })),
  }
  const target = path.join(root, 'server/data/verified-snapshot.json')
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, JSON.stringify(snapshot))
  await bundleServerModule({ entryPoints: [path.join(root, 'server/admissions-entry.ts')], bundle: true, platform: 'node', format: 'esm', outfile: path.join(root, 'server/dist/admissions.mjs'), alias: { '@': path.join(root, 'src') }, logLevel: 'warning' })
  const bytes = (await fs.stat(target)).size
  console.log(`Built verified server snapshot: ${COURSES.length} university programme records, ${ALL_TVET_OFFERINGS.length} TVET rows, ${CAREERS.length} careers (${Math.round(bytes / 1024)} KiB); bundled shared APS endpoint module.`)
} finally {
  await server.close()
}
