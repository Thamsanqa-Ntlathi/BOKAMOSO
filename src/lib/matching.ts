import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '../data/courses.ts'
import { computeAps } from './aps.ts'
import { evaluateSubjectRequirement, evaluateSubjectCountRequirement } from './subjectRequirements.ts'
import { hasVerifiedSourceForYear } from './profileValidation.ts'

/**
 * Evaluate one course against the learner's marks + that university's APS.
 * "close" = meets APS (or within 2 points) and misses at most one subject
 * requirement by a single band (≤ 10%).
 */
function evaluateCourseWithAps(
  course: Course,
  uni: University,
  profile: LearnerProfile,
  result: ApsResult,
): CourseMatch {
  const gaps: string[] = []

  if (result.readiness !== 'ready') {
    return {
      course,
      aps: result,
      status: result.readiness,
      gaps: result.notes.length ? result.notes : ['Eligibility cannot be confirmed from the current profile and source records.'],
      apsShort: 0,
    }
  }

  if (!hasVerifiedSourceForYear(
    course.verificationStatus,
    course.verificationYear,
    course.verificationSource,
    profile.admissionYear,
  )) {
    return {
      course,
      aps: result,
      status: 'review-required',
      gaps: ['This programme’s minimum APS and subject requirements have not been verified against a dated official source for a specific intake year.'],
      apsShort: 0,
    }
  }

  // APS gap
  const apsShort = Math.max(0, Math.ceil(course.minAps - result.total))
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  // Subject requirements
  let missedSubjects = 0
  let allMissedSubjectGapsAreNear = true
  for (const req of course.requirements) {
    const evaluation = evaluateSubjectRequirement(req, profile.subjects)
    if (!evaluation.met) {
      missedSubjects += 1
      allMissedSubjectGapsAreNear = allMissedSubjectGapsAreNear && evaluation.nearMiss === true
      gaps.push(evaluation.gap ?? `${req.label}: required subject threshold not met`)
    }
  }

  for (const req of course.subjectCountRequirements ?? []) {
    const evaluation = evaluateSubjectCountRequirement(req, profile.subjects)
    if (!evaluation.met) {
      missedSubjects += 1
      allMissedSubjectGapsAreNear = allMissedSubjectGapsAreNear && evaluation.nearMiss === true
      gaps.push(evaluation.gap ?? `${req.label}: subject count requirement not met`)
    }
  }

  let status: MatchStatus
  if (apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (
    (apsShort > 0 && apsShort <= 2 && missedSubjects === 0) ||
    (apsShort === 0 && missedSubjects === 1 && allMissedSubjectGapsAreNear)
  ) {
    // near miss: APS within 2 with subject rules met, or APS met with one subject gap of at most 10%.
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/**
 * Public matching boundary: ignore caller-supplied cached APS data because it
 * is not bound to the exact learner profile and university.
 */
export function evaluateCourse(
  course: Course,
  uni: University,
  profile: LearnerProfile,
  _cachedAps?: ApsResult,
): CourseMatch {
  // Keep the optional parameter for backwards compatibility; never trust it.
  void _cachedAps
  const result = computeAps(uni, profile)
  if (course.uni !== uni.id) {
    return {
      course,
      aps: result,
      status: 'review-required',
      gaps: ['This programme is not associated with the selected institution record. Eligibility cannot be evaluated safely.'],
      apsShort: 0,
    }
  }
  return evaluateCourseWithAps(course, uni, profile, result)
}

/** All matches for one university, best first: qualify → close → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const aps = computeAps(uni, profile)
  const order: Record<MatchStatus, number> = {
    qualify: 0, close: 1, 'review-required': 2, incomplete: 3, invalid: 4, unverified: 5, miss: 6,
  }
  return coursesFor(uni.id)
    .map((c) => evaluateCourseWithAps(c, uni, profile, aps))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All qualify/close matches across every university */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const out: CourseMatch[] = []
  for (const uni of unis) out.push(...matchesForUniversity(uni, profile))
  const order: Record<MatchStatus, number> = {
    qualify: 0, close: 1, 'review-required': 2, incomplete: 3, invalid: 4, unverified: 5, miss: 6,
  }
  return out
    .filter((m) => m.status === 'qualify' || m.status === 'close')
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
    .filter((m) => m.status === 'qualify' || m.status === 'close')
    .sort((a, b) => a.course.minAps - b.course.minAps)
    .slice(0, limit)
}
