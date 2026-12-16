import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/courses'
import { subjectLabel } from '@/data/subjects'
import { band7, band8, bestIn, computeAps } from './aps'

/**
 * Evaluate one course against the learner's marks + that university's APS.
 * "close" = meets APS (or within 2 points) and misses at most one subject
 * requirement by a single band (≤ 10%).
 */
export function evaluateCourse(
  course: Course,
  uni: University,
  profile: LearnerProfile,
  aps?: ApsResult,
): CourseMatch {
  const gaps: string[] = []
  const requiredApsSubjects: string[] = []

  // Subject requirements
  let missedSubjects = 0
  let missingSubjectInput = false
  let closeSubjectGap = false
  for (const req of course.requirements) {
    const candidates = req.anyOf.flatMap((subject) => {
      const best = bestIn(profile, [subject])
      return best ? [{ subject, best, minimum: req.minBySubject?.[subject] ?? req.min }] : []
    })
    const meeting = candidates.filter((candidate) => candidate.best.mark >= candidate.minimum)
    const selected = (meeting.length ? meeting : candidates)
      .sort((a, b) => meeting.length
        ? b.best.mark - a.best.mark
        : (a.minimum - a.best.mark) - (b.minimum - b.best.mark))[0]
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')

    if (!selected) {
      missedSubjects += 1
      missingSubjectInput = true
      gaps.push(`${label}: subject not entered (needs ${req.min}% or the listed alternative)`)
      continue
    }

    if (!requiredApsSubjects.includes(selected.subject)) requiredApsSubjects.push(selected.subject)
    if (selected.best.mark < selected.minimum) {
      missedSubjects += 1
      if (selected.minimum - selected.best.mark <= 10) closeSubjectGap = true
      gaps.push(`${subjectLabel(selected.subject)}: ${selected.best.mark}% vs ${selected.minimum}% needed`)
    }
  }

  for (const extra of course.additionalSubjectRequirements ?? []) {
    const remaining = profile.subjects
      .filter((row) =>
        typeof row.mark === 'number' &&
        row.subject !== 'life-orientation' &&
        !row.subject.startsWith('ap-') &&
        !extra.excludeSubjects?.includes(row.subject) &&
        (!extra.includeSubjects || extra.includeSubjects.includes(row.subject)) &&
        !requiredApsSubjects.includes(row.subject),
      )
      .map((row) => ({ subject: row.subject, mark: row.mark as number }))
      .sort((a, b) => b.mark - a.mark)
    const selected = remaining.slice(0, extra.count)
    for (const item of selected) {
      if (!requiredApsSubjects.includes(item.subject)) requiredApsSubjects.push(item.subject)
    }

    if (selected.length < extra.count) {
      missedSubjects += 1
      missingSubjectInput = true
      gaps.push(`${extra.label}: enter ${extra.count} additional recognised subject${extra.count === 1 ? '' : 's'}.`)
      continue
    }

    if (extra.min !== undefined) {
      const belowMinimum = selected.filter((item) => item.mark < extra.min!)
      if (belowMinimum.length > 0) {
        missedSubjects += 1
        const closest = belowMinimum[0]
        if (belowMinimum.every((item) => extra.min! - item.mark <= 10)) closeSubjectGap = true
        gaps.push(`${extra.label}: highest available mark is ${closest.mark}% vs ${extra.min}% needed.`)
      }
    }

    if (extra.minTotalPoints !== undefined) {
      const band = uni.method === 'top6Standard8' || uni.method === 'wsu' ? band8 : band7
      const totalPoints = selected.reduce((sum, item) => sum + band(item.mark), 0)
      if (totalPoints < extra.minTotalPoints) {
        missedSubjects += 1
        if (extra.minTotalPoints - totalPoints <= 1) closeSubjectGap = true
        gaps.push(`${extra.label}: combined score is ${totalPoints} points vs ${extra.minTotalPoints} needed.`)
      }
    }
  }

  const result = aps ?? computeAps(uni, profile, requiredApsSubjects, course.apsMethodOverride)

  // Programme-specific requirements may affect which subjects count toward
  // the APS at some institutions, so calculate the gap only after scoring.
  const apsRequired =
    requiredApsSubjects
      .map((subject) => course.minApsBySubject?.[subject])
      .find((minimum): minimum is number => minimum !== undefined) ?? course.minAps
  const apsShort = Math.max(0, Math.ceil(apsRequired - result.total))
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${apsRequired} needed (${apsShort} points short)`)
  }

  const manualChecks = course.manualVerificationRequired ?? []
  for (const check of manualChecks) gaps.push(`Manual check: ${check}`)

  const scoreIncomplete =
    ((uni.method === 'top6Standard7' || uni.method === 'top6Standard8' || uni.method === 'wsu') && result.counted.length < 6) ||
    (uni.method === 'ufs' && result.counted.filter((item) => item.subject !== 'life-orientation').length < 6) ||
    (uni.method === 'tut' && result.counted.length < 6) ||
    (uni.method === 'cut' && (result.counted.filter((item) => item.subject !== 'life-orientation').length < 6 || !result.counted.some((item) => item.subject === 'life-orientation'))) ||
    (uni.method === 'ufh' && (result.counted.filter((item) => item.subject !== 'life-orientation').length !== 6 || !result.counted.some((item) => item.subject === 'life-orientation') || result.notes.some((note) => note.startsWith('APS estimate incomplete')))) ||
    (uni.method === 'nmu' && (result.counted.length !== 6 || result.notes.some((note) => note.startsWith('NMU requires')) || result.notes.some((note) => note.startsWith('One or more programme-required subjects')))) ||
    (uni.method === 'univen' && result.counted.length < 7) ||
    (uni.method === 'ump' && (result.counted.length < 7 || result.notes.some((note) => note.includes('programme-prescribed elective subjects')))) ||
    (uni.method === 'rhodes' && (result.counted.length < 6 || result.notes.some((note) => note.includes('requires English')))) ||
    (uni.method === 'uct' && (result.counted.length < 6 || result.notes.some((note) => note.includes('requires English')))) ||
    (uni.method === 'maties' && (result.counted.length < 6 || result.notes.some((note) => note.startsWith('Stellenbosch requires')))) ||
    ((uni.method === 'standard7' || uni.method === 'standard8') && (
      result.counted.length < 6 ||
      result.notes.some((note) => note.includes('requires English') || note.includes('requires Mathematics'))
    )) ||
    ((uni.method === 'wits' || uni.method === 'uwc') && (result.counted.length !== 7 || result.notes.some((note) => note.startsWith('APS estimate incomplete')))) ||
    (uni.method.startsWith('cput') && result.notes.some((note) => note.startsWith('APS estimate incomplete')))
  if (scoreIncomplete) {
    gaps.push('APS estimate incomplete; see the formula notes for the missing components.')
  }

  let status: MatchStatus
  if (!scoreIncomplete && apsShort === 0 && missedSubjects === 0 && manualChecks.length > 0) {
    status = 'review'
  } else if (!scoreIncomplete && apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (!scoreIncomplete && ((apsShort > 0 && apsShort <= 2 && missedSubjects === 0) || (apsShort === 0 && missedSubjects === 1 && closeSubjectGap && !missingSubjectInput))) {
    // Near miss: at most 2 APS points short, or one entered subject mark is within 10 points of its minimum.
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort, apsRequired }
}

/** All matches for one university, best first: qualify → close → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, review: 2, miss: 3 }
  return coursesFor(uni.id)
    .map((c) => evaluateCourse(c, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All qualifying, near-miss and manual-review matches across selected universities */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const out: CourseMatch[] = []
  for (const uni of unis) out.push(...matchesForUniversity(uni, profile))
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, review: 2, miss: 3 }
  return out
    .filter((m) => m.status !== 'miss')
    .sort((a, b) => order[a.status] - order[b.status] || a.course.minAps - b.course.minAps)
}

/** Courses in the same career family with lower bars — used for alternatives */
const FAMILY_KEYWORDS: Record<string, string[]> = {
  engineer: ['engineering', 'eng)', 'beng', 'bsc (eng)'],
  medical: ['mbchb'],
  doctor: ['mbchb'],
  medicine: ['mbchb'],
  nurse: ['nursing'],
  law: ['llb', 'law'],
  account: ['bcom', 'bacc', 'accounting'],
  ca: ['accounting', 'bacc'],
  actuar: ['actuarial'],
  teach: ['bed'],
  computer: ['computer science', 'it', 'bsc (computer'],
  software: ['computer science', 'bsc (computer'],
  data: ['bsc', 'computer science', 'bcom'],
  physiotherap: ['physiotherapy'],
}

export function findAlternatives(
  field: string,
  profile: LearnerProfile,
  unis: University[],
  limit = 4,
): CourseMatch[] {
  const keys = FAMILY_KEYWORDS[field.toLowerCase()] ?? []
  const pool = unis.flatMap((uni) => matchesForUniversity(uni, profile))
  return pool
    .filter((m) => keys.some((k) => m.course.name.toLowerCase().includes(k)))
    .filter((m) => m.status !== 'miss')
    .sort((a, b) => a.course.minAps - b.course.minAps)
    .slice(0, limit)
}
