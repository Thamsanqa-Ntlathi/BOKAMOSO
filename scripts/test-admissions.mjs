import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  // The admission suite imports modules directly through ssrLoadModule; it
  // does not serve browser pages, so dependency discovery only starts a scan
  // that races with server.close() during teardown.
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})



import { runAdmissionsPart1 } from './admissions-sections/part-1.mjs'
import { runAdmissionsPart2 } from './admissions-sections/part-2.mjs'
import { runAdmissionsPart3 } from './admissions-sections/part-3.mjs'
import { runAdmissionsPart4 } from './admissions-sections/part-4.mjs'

try {
  const [{ computeAps, getApsScaleDisplayLabel, getProfileInputIssue, band7, band8, bandTut, bandUl, bandCut, bandUfs }, { UNIVERSITY_MAP }, { evaluateCourse, matchesForUniversity, getApsCompletionWarning, hasPublishedApsFloor }, { COURSES }, { getReply }, { getApplicationDeadlineStatus, getCalendarEventStatus }, { SUBJECTS }, { parseStoredProfile }, { COURSES: BASE_COURSES }] = await Promise.all([
    server.ssrLoadModule('/src/lib/aps.ts'),
    server.ssrLoadModule('/src/data/universities.ts'),
    server.ssrLoadModule('/src/lib/matching.ts'),
    server.ssrLoadModule('/src/data/active-courses.ts'),
    server.ssrLoadModule('/src/lib/chat.ts'),
    server.ssrLoadModule('/src/lib/deadlines.ts'),
    server.ssrLoadModule('/src/data/subjects.ts'),
    server.ssrLoadModule('/src/hooks/useProfile.ts'),
    server.ssrLoadModule('/src/data/courses.ts'),
  ])
  let testContext = { assert, computeAps, getApsScaleDisplayLabel, getProfileInputIssue, band7, band8, bandTut, bandUl, bandCut, bandUfs, UNIVERSITY_MAP, evaluateCourse, matchesForUniversity, getApsCompletionWarning, hasPublishedApsFloor, COURSES, getReply, getApplicationDeadlineStatus, getCalendarEventStatus, SUBJECTS, parseStoredProfile, BASE_COURSES }
  testContext = { ...testContext, ...runAdmissionsPart1(testContext) }
  testContext = { ...testContext, ...runAdmissionsPart2(testContext) }
  testContext = { ...testContext, ...runAdmissionsPart3(testContext) }
  testContext = { ...testContext, ...runAdmissionsPart4(testContext) }
} finally {
  await server.close()
}
