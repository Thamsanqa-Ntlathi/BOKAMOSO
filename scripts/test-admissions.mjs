import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
  optimizeDeps: { noDiscovery: true, include: [] },
})



const sectionFiles = [
  './admissions-sections/part-1.mjs',
  './admissions-sections/part-2.mjs',
  './admissions-sections/part-3.mjs',
  './admissions-sections/part-4.mjs',
]

let testContext

try {
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { UNIVERSITIES, UNIVERSITY_MAP } = await server.ssrLoadModule('/src/data/universities.ts')
  const { SUBJECTS } = await server.ssrLoadModule('/src/data/subjects.ts')
  const { evaluateCourse, computeCareerMatches, computeNscPass, computeNscPassDetails, computeAps, getEffectiveRequirementMin, requirementLabel } = await server.ssrLoadModule('/src/lib/aps.ts')
  const matching = await server.ssrLoadModule('/src/lib/matching.ts')
  const { computeBestSix } = await server.ssrLoadModule('/src/lib/aps.ts')

  const admissionsModule = await import('./test-admissions-sections.mjs').catch(() => null)
  void admissionsModule

  testContext = {
    assert,
    server,
    COURSES,
    UNIVERSITIES,
    UNIVERSITY_MAP,
    SUBJECTS,
    evaluateCourse,
    computeCareerMatches,
    computeNscPass,
    computeNscPassDetails,
    computeAps,
    getEffectiveRequirementMin,
    requirementLabel,
    matching,
    computeBestSix,
  }

  for (const sectionFile of sectionFiles) {
    const section = await import(sectionFile)
    await section.runSection(testContext)
  }

  console.log(`Admission checks passed: ${UNIVERSITIES.length} institutions, ${COURSES.length} programme records, 0 pending institutions remaining (fail-closed pending guard verified synthetically).`)
} finally {
  await server.close()
}
