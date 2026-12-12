import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/courses'
import { subjectLabel } from '@/data/subjects'
import { bestIn, computeAps } from './aps'

/**
 * Evaluate one course using its university's APS rules and the programme's
 * subject requirements. A "close" result is deliberately narrow: at most
 * two APS points short, or one subject requirement missed by no more than 10%.
 */
export function evaluateCourse(
  course: Course,
  uni: University,
  profile: LearnerProfile,
  aps?: ApsResult,
): CourseMatch {
  const result = aps ?? computeAps(uni, profile, course.requirements.map((req) => req.anyOf))
  const gaps: string[] = []
  const apsShort = Math.max(0, Math.ceil(course.minAps - result.total))
  if (apsShort > 0) {
    gaps.push(`${uni.short} APS ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  let missedSubjects = 0
  let nearSubjectGaps = 0
  for (const req of course.requirements) {
    const candidates = profile.subjects
      .filter((subject) => req.anyOf.includes(subject.subject) && typeof subject.mark === 'number')
      .sort((a, b) => {
        const aMark = Number(a.mark)
        const bMark = Number(b.mark)
        const aMinimum = req.minimumBySubject?.[a.subject] ?? req.min
        const bMinimum = req.minimumBySubject?.[b.subject] ?? req.min
        return (bMark - bMinimum) - (aMark - aMinimum)
      })
    const best = candidates[0]
    const requiredMark = best ? (req.minimumBySubject?.[best.subject] ?? req.min) : req.min
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    if (!best || typeof best.mark !== 'number') {
      missedSubjects += 1
      gaps.push(`${label}: subject not entered (needs ${req.min}% or the listed alternative)`)
    } else if (best.mark < requiredMark) {
      missedSubjects += 1
      if (requiredMark - best.mark <= 10) nearSubjectGaps += 1
      gaps.push(`${label}: ${best.mark}% vs ${requiredMark}% needed`)
    }
  }

  let status: MatchStatus = 'miss'
  if (apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (
    (apsShort > 0 && apsShort <= 2 && missedSubjects === 0) ||
    (apsShort === 0 && missedSubjects === 1 && nearSubjectGaps === 1)
  ) {
    status = 'close'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/** Each course is calculated independently because some institutions count required subjects in the APS. */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, miss: 2 }
  return coursesFor(uni.id)
    .map((course) => evaluateCourse(course, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All published minimums met or near-met across the selected universities. */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, miss: 2 }
  return unis
    .flatMap((uni) => matchesForUniversity(uni, profile))
    .filter((match) => match.status !== 'miss')
    .sort((a, b) => order[a.status] - order[b.status] || a.course.minAps - b.course.minAps)
}

/** Courses in the same career family with lower bars — used for alternatives. */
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
  computer: ['computer science', 'information technology', 'bsc (computer'],
  software: ['computer science', 'information technology', 'bsc (computer'],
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
  return unis
    .flatMap((uni) => matchesForUniversity(uni, profile))
    .filter((match) => keys.some((key) => match.course.name.toLowerCase().includes(key)))
    .filter((match) => match.status !== 'miss')
    .sort((a, b) => a.course.minAps - b.course.minAps)
    .slice(0, limit)
}
