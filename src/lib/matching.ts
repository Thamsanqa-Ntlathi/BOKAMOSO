import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/courses'
import { subjectLabel } from '@/data/subjects'
import { bestIn, computeAps } from './aps'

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

  const result = aps ?? computeAps(uni, profile, requiredApsSubjects)

  // Programme-specific requirements may affect which subjects count toward
  // the APS at some institutions, so calculate the gap only after scoring.
  const apsShort = Math.max(0, Math.ceil(course.minAps - result.total))
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  const scoreIncomplete =
    (uni.method === 'top6Standard7' || uni.method === 'top6Standard8' || uni.method === 'wsu') &&
    result.counted.length < 6
  if (scoreIncomplete) {
    gaps.push(`APS estimate incomplete: ${result.counted.length} of 6 required subjects are currently counted.`)
  }

  let status: MatchStatus
  if (!scoreIncomplete && apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (!scoreIncomplete && ((apsShort > 0 && apsShort <= 2 && missedSubjects === 0) || (apsShort === 0 && missedSubjects === 1 && closeSubjectGap && !missingSubjectInput))) {
    // Near miss: at most 2 APS points short, or one entered subject mark is within 10 points of its minimum.
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/** All matches for one university, best first: qualify → close → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, miss: 2 }
  return coursesFor(uni.id)
    .map((c) => evaluateCourse(c, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All qualify/close matches across every university */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const out: CourseMatch[] = []
  for (const uni of unis) out.push(...matchesForUniversity(uni, profile))
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, miss: 2 }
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
