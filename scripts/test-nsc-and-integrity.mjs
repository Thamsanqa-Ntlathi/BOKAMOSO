import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })
try {
  const { estimateNscPatterns, BACHELOR_DESIGNATED_SUBJECTS } = await server.ssrLoadModule('/src/lib/nsc.ts')
  const { getProfileInputIssue, computeAps } = await server.ssrLoadModule('/src/lib/aps.ts')
  const { evaluateCourse } = await server.ssrLoadModule('/src/lib/matching.ts')
  const { UNIVERSITIES, UNIVERSITY_MAP } = await server.ssrLoadModule('/src/data/universities.ts')
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { parseStoredProfile } = await server.ssrLoadModule('/src/hooks/useProfile.ts')

  const makeProfile = (rows, grade = '12') => ({ name: '', grade, province: '', interests: [], schoolQuintile: 'unknown', subjects: rows.map(([subject, mark]) => ({ subject, mark })) })
  const standardRows = [
    ['sepedi-hl', 55], ['english-fal', 58], ['maths', 62], ['life-orientation', 80],
    ['accounting', 55], ['geography', 52], ['life-sciences', 51],
  ]
  const seven = standardRows.map(([s]) => s)
  const base = estimateNscPatterns(makeProfile(standardRows), { loitSubject: 'sepedi-hl', packageSubjects: seven })
  assert.equal(base.validation, 'valid')
  assert.equal(base.categories[3].status, 'pattern-met')
  assert.match(base.highestPattern, /Bachelor/)

  // Explicit LOIT, never inferred as English: 29% fails when selected, 30% passes.
  for (const [mark, expected] of [[29, 'pattern-not-met'], [30, 'pattern-met'], [100, 'pattern-met']]) {
    const rows = standardRows.map(([s, m]) => s === 'sepedi-hl' ? [s, Math.max(m, 45)] : s === 'english-fal' ? [s, mark] : [s, m])
    const result = estimateNscPatterns(makeProfile(rows), { loitSubject: 'english-fal', packageSubjects: seven })
    assert.equal(result.categories[1].status, expected, `LOIT ${mark}% boundary`)
  }
  const noLoit = estimateNscPatterns(makeProfile(standardRows), { packageSubjects: seven })
  assert.notEqual(noLoit.validation, 'valid')
  assert.match(noLoit.notices[0], /does not assume English/)
  const missingLoit = estimateNscPatterns(makeProfile(standardRows.map(([s, m]) => s === 'life-orientation' ? ['history', m] : [s, m])), { loitSubject: 'sepedi-hl', packageSubjects: [...seven.filter((x) => x !== 'life-orientation'), 'history'] })
  assert.equal(missingLoit.validation, 'review-required')

  // Diploma boundary: four non-LO 20-credit subjects at 40, but not bachelor 50.
  const diplomaRows = [
    ['sepedi-hl', 40], ['english-fal', 40], ['maths', 40], ['life-orientation', 30], ['accounting', 40], ['history', 30], ['geography', 30],
  ]
  const diploma = estimateNscPatterns(makeProfile(diplomaRows), { loitSubject: 'sepedi-hl', packageSubjects: diplomaRows.map(([s]) => s) })
  assert.equal(diploma.categories[1].status, 'pattern-met')
  assert.equal(diploma.categories[2].status, 'pattern-met')
  assert.equal(diploma.categories[3].status, 'pattern-not-met')

  // Non-designated subjects do not count toward the four Bachelor's subjects, LO excluded.
  assert.ok(!BACHELOR_DESIGNATED_SUBJECTS.has('cat'))
  assert.ok(!BACHELOR_DESIGNATED_SUBJECTS.has('tourism'))
  const moreThanSeven = makeProfile([...standardRows, ['history', 70]])
  assert.notEqual(estimateNscPatterns(moreThanSeven, { loitSubject: 'sepedi-hl', packageSubjects: moreThanSeven.subjects.map((s) => s.subject) }).validation, 'valid')
  const provisional = estimateNscPatterns(makeProfile(standardRows, '11'), { loitSubject: 'sepedi-hl', packageSubjects: seven })
  assert.equal(provisional.provisional, true)
  assert.match(provisional.highestPattern, /Provisional Grade 11/)

  // Multiple Home Languages: any qualifying HL may satisfy the rule.
  const multiHl = makeProfile([['english-hl', 32], ['isizulu-hl', 45], ['sepedi-fal', 45], ['maths', 45], ['accounting', 45], ['geography', 35], ['life-orientation', 80]])
  const multiResult = estimateNscPatterns(multiHl, { loitSubject: 'isizulu-hl', packageSubjects: multiHl.subjects.map((s) => s.subject) })
  assert.equal(multiResult.categories[0].status, 'pattern-met')

  // Basic NSC one-subject SBA / 2% condonation review state (final Grade 12 exam only).
  const sbaProfile = makeProfile(standardRows.map(([s, m], i) => i === 6 ? [s, 29] : [s, m]))
  assert.equal(estimateNscPatterns(sbaProfile, { loitSubject: 'sepedi-hl', packageSubjects: seven }).categories[0].status, 'review-required')
  const condonationEdge28 = makeProfile(standardRows.map(([s, m], i) => i === 6 ? [s, 28] : [s, m]))
  assert.equal(estimateNscPatterns(condonationEdge28, { loitSubject: 'sepedi-hl', packageSubjects: seven }).categories[0].status, 'review-required')
  for (const mark of [27.99, 20, 0]) {
    const belowWindow = makeProfile(standardRows.map(([s, m], i) => i === 6 ? [s, mark] : [s, m]))
    assert.equal(estimateNscPatterns(belowWindow, { loitSubject: 'sepedi-hl', packageSubjects: seven }).categories[0].status, 'review-required', `Mark ${mark}% with one failed subject needs SBA evidence review`)
  }
  const twoBelow30 = makeProfile(standardRows.map(([s, m], i) => i === 6 ? [s, 29] : i === 5 ? [s, 20] : [s, m]))
  assert.equal(estimateNscPatterns(twoBelow30, { loitSubject: 'sepedi-hl', packageSubjects: seven }).categories[0].status, 'pattern-not-met', 'Two subjects below 30% fails basic NSC mark pattern')
  const grade11At29 = estimateNscPatterns(makeProfile(standardRows.map(([s, m], i) => i === 6 ? [s, 29] : [s, m]), '11'), { loitSubject: 'sepedi-hl', packageSubjects: seven })
  assert.equal(grade11At29.categories[0].status, 'review-required', 'Grade 11 single subject below 30% remains SBA/school review, not certified condonation')
  assert.equal(grade11At29.provisional, true)
  // Same language at HL and FAL cannot satisfy two distinct official language subjects.
  const sameFamilyTwoLevels = makeProfile([['english-hl', 60], ['english-fal', 55], ['maths', 60], ['accounting', 50], ['geography', 50], ['life-sciences', 50], ['life-orientation', 70]])
  assert.equal(estimateNscPatterns(sameFamilyTwoLevels, { loitSubject: 'english-hl', packageSubjects: sameFamilyTwoLevels.subjects.map((s) => s.subject) }).validation, 'review-required')

  // Issue #8 profile boundaries and malformed imports.
  for (const bad of [-1, 101, NaN, Infinity, -Infinity, '70', null]) {
    assert.ok(getProfileInputIssue({ ...makeProfile([]), subjects: [{ subject: 'maths', mark: bad }] }), `Reject mark ${String(bad)}`)
  }
  for (const good of [0, 100]) assert.equal(getProfileInputIssue({ ...makeProfile([]), subjects: [{ subject: 'maths', mark: good }] }), null)
  assert.ok(getProfileInputIssue({ ...makeProfile([]), subjects: [{ subject: 'maths', mark: '' }, { subject: 'maths', mark: 60 }] }), 'Duplicate blank+marked rows rejected')
  assert.ok(getProfileInputIssue({ ...makeProfile([]), subjects: [{ subject: 'invented', mark: '' }] }), 'Unknown blank-row key rejected')
  assert.ok(getProfileInputIssue({ ...makeProfile([]), subjects: [null] }), 'Non-object row rejected')

  // Scoring must fail closed without throwing when a restored/imported profile
  // has no subject array or contains malformed subject rows.
  const malformedProfiles = [
    null,
    undefined,
    {},
    { subjects: null },
    { subjects: 'not-an-array' },
    { ...makeProfile([]), subjects: [null] },
    { ...makeProfile([]), subjects: [[]] },
  ]
  for (const malformed of malformedProfiles) {
    assert.ok(getProfileInputIssue(malformed), 'Malformed profile must expose a learner-facing validation issue')
    for (const uni of UNIVERSITIES) {
      const malformedAps = computeAps(uni, malformed)
      assert.equal(malformedAps.total, 0, `Malformed profile must not score points at ${uni.short}`)
      assert.equal(malformedAps.max, 0, `Malformed profile must not retain a score maximum at ${uni.short}`)
      assert.equal(malformedAps.counted.length, 0, `Malformed profile must not count subjects at ${uni.short}`)
    }
  }

  const restored = parseStoredProfile(JSON.stringify({ grade: '12', subjects: [{ subject: 'maths', mark: 120 }, { subject: 'english-hl', mark: 80 }, { subject: 'english-hl', mark: 50 }, { subject: 'fake', mark: 60 }] }))
  assert.deepEqual(restored.subjects.map((row) => [row.subject, row.mark]), [['english-hl', 80]])

  // Every one of the 26 directory methods is tested across every conversion boundary and never produces definitive results on malformed/pending profiles.
  const boundaryMarks = [0, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 89, 90, 99, 100]
  assert.equal(UNIVERSITIES.length, 26)
  for (const uni of UNIVERSITIES) {
    for (const value of boundaryMarks) {
      const p = makeProfile([['english-hl', value], ['maths', value], ['physical-sciences', value], ['life-sciences', value], ['accounting', value], ['geography', value], ['life-orientation', value]])
      const aps = computeAps(uni, p)
      assert.ok(Number.isFinite(aps.total) && aps.total >= 0, `${uni.id} finite total at ${value}%`)
      if (uni.method === 'pending') {
        assert.equal(aps.total, 0)
        assert.equal(aps.max, 0)
        assert.equal(aps.counted.length, 0)
      }
    }
    for (const p of [makeProfile([]), makeProfile([['english-hl', 80]]), makeProfile([['english-hl', 80], ['maths', 70]])]) {
      const course = COURSES.find((row) => row.uni === uni.id)
      if (!course) continue
      const match = evaluateCourse(course, uni, p)
      assert.ok(['review', 'close', 'miss'].includes(match.status))
      assert.notEqual(match.status, 'qualify', `${uni.short} short profile must never qualify`)
    }
  }

  const unsupported = { ...UNIVERSITY_MAP.up, method: 'future-unverified-method' }
  const unsupportedResult = computeAps(unsupported, makeProfile(standardRows))
  assert.equal(unsupportedResult.max, 0)
  assert.match(unsupportedResult.notes[0], /not implemented/)
  const mismatchCourse = { ...COURSES.find((row) => row.uni === 'uct'), uni: 'up' }
  assert.equal(evaluateCourse(mismatchCourse, UNIVERSITY_MAP.up, makeProfile(standardRows)).status, 'review')

  console.log('NSC and integrity checks passed: explicit LOIT, 7-subject package, Higher Certificate/Diploma/Bachelor boundaries, SBA review, multiple Home Languages, Grade 11 provisional labels, storage sanitisation, all 26 APS methods across 17 percentage boundaries, short profiles and fail-closed association/method guards.')
} finally {
  await server.close()
}
