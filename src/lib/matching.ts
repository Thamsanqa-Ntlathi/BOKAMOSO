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
  const requiredSubjects = course.requirements
    .map((req) => bestIn(profile, req.anyOf)?.subject)
    .filter((subject): subject is string => Boolean(subject))
  const result = aps ?? computeAps(course.apsMethod ? { ...uni, method: course.apsMethod } : uni, profile, requiredSubjects)
  const gaps: string[] = []

  // APS gap
  const apsShort = result.complete ? Math.max(0, Math.ceil(course.minAps - result.total)) : 0
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  // Subject requirements: an absent mark is unknown, not a failed requirement.
  let missedSubjects = 0
  let missingSubjects = 0
  let smallestSubjectGap = Number.POSITIVE_INFINITY
  for (const req of course.requirements) {
    const best = bestIn(profile, req.anyOf)
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    if (!best) {
      missingSubjects += 1
      gaps.push(`${label}: mark not entered (or subject not taken); ${req.min}% required`)
    } else if (best.mark < req.min) {
      missedSubjects += 1
      smallestSubjectGap = Math.min(smallestSubjectGap, req.min - best.mark)
      gaps.push(`${label}: ${best.mark}% vs ${req.min}% needed`)
    }
  }

  let status: MatchStatus
  if (course.needsVerification || !result.complete || missingSubjects > 0) {
    // Do not make an eligibility claim while a compulsory mark is unknown.
    if (course.needsVerification) gaps.unshift('This course entry still needs programme-specific verification; do not treat the current figures as a confirmed eligibility result.')
    if (!result.complete) gaps.unshift('APS calculation incomplete: enter the full set of subjects required by this university.')
    status = 'incomplete'
  } else if (apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (
    (apsShort > 0 && apsShort <= 2 && missedSubjects === 0) ||
    (apsShort === 0 && missedSubjects === 1 && smallestSubjectGap <= 10)
  ) {
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/** All matches for one university, best first: qualify → close → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, incomplete: 2, miss: 3 }
  return coursesFor(uni.id)
    .map((c) => evaluateCourse(c, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All potentially relevant matches across every university, including incomplete ones. */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const out: CourseMatch[] = []
  for (const uni of unis) out.push(...matchesForUniversity(uni, profile))
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, incomplete: 2, miss: 3 }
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
