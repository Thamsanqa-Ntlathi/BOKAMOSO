import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/courses'
import { subjectLabel } from '@/data/subjects'
import { computeAps } from './aps'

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
  const result = aps ?? computeAps(uni, profile, course.requirements.map((req) => req.anyOf))
  const gaps: string[] = []
  const eligibilityIssues = result.eligibilityIssues ?? []
  gaps.push(...eligibilityIssues)

  // An incomplete subject set must never be presented as a qualifying APS.
  if (!result.complete) gaps.push('APS estimate incomplete: enter the institution’s compulsory subjects and enough results to fill every APS slot.')

  // APS gap
  const apsShort = Math.max(0, Math.ceil(course.minAps - result.total))
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  if (course.additionalChecks?.length) {
    gaps.push(...course.additionalChecks.map((check) => `Further selection check: ${check}`))
  }

  // Subject requirements
  let missedSubjects = 0
  for (const req of course.requirements) {
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    const options = profile.subjects
      .filter((mark) => req.anyOf.includes(mark.subject) && typeof mark.mark === 'number')
      .map((mark) => ({
        subject: mark.subject,
        mark: mark.mark as number,
        minimum: req.minBySubject?.[mark.subject] ?? req.min,
      }))
    const passing = options
      .filter((option) => option.mark >= option.minimum)
      .sort((x, y) => y.mark - x.mark)
    const closest = [...options].sort((x, y) =>
      (x.minimum - x.mark) - (y.minimum - y.mark) || y.mark - x.mark,
    )[0]
    const selected = passing[0] ?? closest
    if (!selected) {
      missedSubjects += 1
      gaps.push(`${label}: subject not entered (minimum ${req.min}% or the subject-specific threshold)`) 
    } else if (selected.mark < selected.minimum) {
      missedSubjects += 1
      gaps.push(`${label}: ${subjectLabel(selected.subject)} ${selected.mark}% vs ${selected.minimum}% needed`)
    }
  }
  let status: MatchStatus
  if (!result.complete) {
    // Incomplete data is unknown, not proof that the learner misses the course.
    // Keep it visible for review, but never label it qualifying or close.
    status = 'review'
  } else if (eligibilityIssues.length > 0) {
    status = 'miss'
  } else if (apsShort === 0 && missedSubjects === 0) {
    // A learner may meet the known academic minimums while still needing
    // NBTs, a portfolio, an interview or another externally assessed criterion.
    status = course.additionalChecks?.length ? 'review' : 'qualify'
  } else if ((apsShort > 0 && apsShort <= 2 && missedSubjects === 0) || (apsShort === 0 && missedSubjects === 1)) {
    // near miss: APS within 2 with subjects fine, or APS fine with exactly one subject gap
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/** All matches for one university, best first: qualify → close → review → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, review: 2, miss: 3 }
  return coursesFor(uni.id)
    .map((c) => evaluateCourse(c, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All non-definitive and qualifying matches across every university; excludes definite misses. */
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
