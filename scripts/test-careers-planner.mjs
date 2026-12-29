import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })
try {
  const { CAREERS } = await server.ssrLoadModule('/src/data/careers.ts')
  const { careerUniversityCourses, careerTvetRoutes, matchCareers } = await server.ssrLoadModule('/src/lib/careers.ts')
  const { SUBJECTS, INTERESTS } = await server.ssrLoadModule('/src/data/subjects.ts')
  const { UNIVERSITY_MAP } = await server.ssrLoadModule('/src/data/universities.ts')
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { parsePlannerState } = await server.ssrLoadModule('/src/hooks/usePlanner.ts')
  const { buildApplicationCalendar, buildPersonalNextSteps, buildPlannerSummaryText, formatProgrammeThreshold } = await server.ssrLoadModule('/src/lib/planner.ts')
  const { requestGuideReply } = await server.ssrLoadModule('/src/lib/guideService.ts')

  assert.ok(CAREERS.length >= 35, 'Structured career database has substantial coverage')
  assert.equal(new Set(CAREERS.map((c) => c.id)).size, CAREERS.length)
  assert.ok(new Set(CAREERS.map((c) => c.category)).size >= 10)
  assert.ok(CAREERS.some((c) => /Electrician/i.test(c.title)) && CAREERS.some((c) => /Boilermaker|Welder/i.test(c.title)))
  const validSubjects = new Set(SUBJECTS.map((s) => s.key))
  for (const career of CAREERS) {
    assert.ok(career.summary.length > 30 && career.tasks.length >= 2 && career.qualificationPathways.length >= 1)
    assert.ok(career.alternativeRoutes.length > 30 && career.disclaimer.includes('not a guarantee of employment'))
    assert.ok(career.subjects.every((subject) => validSubjects.has(subject)), `Unknown subject on ${career.id}`)
    assert.equal(new Set(career.subjects).size, career.subjects.length, `Duplicate subject chip on ${career.id}`)
    assert.ok(career.interests.every((interest) => INTERESTS.includes(interest)), `Noncanonical interest on ${career.id}`)
    assert.ok(career.sources.length >= 2 && career.sources.every((s) => s.url.startsWith('https://')))
    const universityCourses = careerUniversityCourses(career)
    assert.ok(universityCourses.every((course) => UNIVERSITY_MAP[course.uni]), `Invalid institution link for ${career.id}`)
    const tvetRoutes = careerTvetRoutes(career)
    assert.ok(tvetRoutes.every((row) => row.listingStatus !== 'discovery-lead'), 'Career suggestions exclude unverified discovery leads by default')
  }

  const learner = { name: 'Test', grade: '12', province: 'Gauteng', interests: ['Engineering & Technology'], schoolQuintile: 'unknown', subjects: [{ subject: 'maths', mark: 83.37 }, { subject: 'physical-sciences', mark: 70 }] }
  const ranked = matchCareers(learner)
  assert.ok(ranked.slice(0, 8).some((row) => /electrician|electrical engineer|millwright/i.test(row.career.title)))
  assert.ok(matchCareers({ ...learner, interests: [] }, 'software coding').some((row) => /Software Developer/.test(row.career.title)))

  const planner = parsePlannerState(JSON.stringify({ programmeIds: ['fake-id', '  BAD  '], compareIds: ['fake-id', 'unknown'], tvetOfferingIds: ['ext-valid-id', 42], universityIds: ['uct', 'fake-uni'], tvetColleges: ['Orbit TVET College', 'Not A College'] }))
  assert.deepEqual(planner.programmeIds, ['fake-id'])
  assert.deepEqual(planner.compareIds, ['fake-id'])
  assert.deepEqual(planner.universityIds, ['uct'])
  assert.deepEqual(planner.tvetColleges, ['Orbit TVET College'])
  assert.equal(parsePlannerState('{bad json').programmeIds.length, 0)
  const extended = parsePlannerState(JSON.stringify({
    programmeIds: ['prog-a', 'prog-b'], careerIds: ['fake-career'],
    applicationStages: { 'prog-a': 4, 'prog-b': 99, 'not-saved': 3 },
    milestones: [{ id: 'ms-valid', title: 'Certify report', date: '2027-01-15' }, { id: 'BAD ID!', title: '', date: 'soon' }],
  }))
  assert.deepEqual(extended.applicationStages, { 'prog-a': 4 }, 'Stages clamp to saved programmes and valid 0..6 indices')
  assert.equal(extended.milestones.length, 1)
  assert.equal(extended.milestones[0].title, 'Certify report')

  const calendar = buildApplicationCalendar(new Date('2026-12-27T12:00:00'))
  assert.ok(calendar.length > 20)
  assert.ok(calendar.every((item) => item.sourceUrl.startsWith('https://') && typeof item.academicYear !== 'undefined'))
  assert.ok(calendar.every((item) => !item.statusLabel.toLowerCase().startsWith('applications are open')), 'Calendar never infers open applications from dates')
  assert.ok(calendar.some((item) => item.category === 'registration'))

  const steps = buildPersonalNextSteps(learner, [])
  assert.ok(steps.some((step) => /NSFAS/.test(step)) && steps.some((step) => /Save two to five/.test(step)))
  const course = COURSES[0]
  const nonApsOrNoFloor = COURSES.find((c) => c.minAps === 0 || c.scoreType === 'not-calculated' || c.thresholdDescription)
  assert.ok(!formatProgrammeThreshold(nonApsOrNoFloor).includes('APS 0'), 'Planner never displays a misleading APS 0 threshold')
  const withoutMarks = buildPlannerSummaryText(learner, [course], { universityNames: [], tvetCollegeNames: [], tvetOfferingTitles: [] }, false)
  assert.ok(!withoutMarks.includes('83.37'), 'Marks omitted from default shared summary')
  const withMarks = buildPlannerSummaryText(learner, [course], { universityNames: [], tvetCollegeNames: [], tvetOfferingTitles: [] }, true)
  assert.ok(withMarks.includes('83.37'))

  const chatFallback = await requestGuideReply('What is happening with my UFH APS?', { profile: learner, selectedUnis: [UNIVERSITY_MAP.ufh] }, [], false)
  assert.equal(chatFallback.role, 'assistant')
  assert.match(chatFallback.text, /unverified|not configured|not connected/)
  assert.ok(chatFallback.sources && chatFallback.sources.length > 0 && chatFallback.sources.every((s) => s.url.startsWith('https://')))

  console.log(`Career and planner checks passed: ${CAREERS.length} structured careers with sources, university/TVET links and vocational pathways; interest/search matching; planner storage sanitisation; non-inferred calendar rules; marks-free default export; offline Guide fallback.`)
} finally {
  await server.close()
}
