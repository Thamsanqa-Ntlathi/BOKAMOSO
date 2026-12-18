import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '../data/courses.ts'
import { subjectLabel } from '../data/subjects.ts'
import { bestIn, computeAps } from './aps.ts'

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
  const result = aps ?? computeAps(uni, profile)
  const gaps: string[] = []

  // A missing subject basket is not an APS score; never describe it as zero points.
  const apsShort = result.calculated ? Math.max(0, Math.ceil(course.minAps - result.total)) : 0
  if (result.calculated && apsShort > 0) {
    const scoreName = uni.method === 'maties' ? 'NSC average' : uni.method === 'ufs' ? 'AP score' : 'APS'
    const unit = uni.method === 'maties' ? 'percentage points' : uni.method === 'ufs' ? 'AP points' : 'APS points'
    gaps.push(`${uni.short} ${scoreName} ${result.total} vs ${course.minAps} needed (${apsShort} ${unit} short)`)
  } else if (!result.calculated) {
    const scoreName = uni.method === 'maties' ? 'NSC average' : uni.method === 'ufs' ? 'AP score' : 'APS'
    gaps.push(`${uni.short} ${scoreName} not calculated: ${result.notes[0] ?? 'required subject results are missing'}`)
  }

  // Subject requirements
  let missedSubjects = 0
  let withinOneBandSubjects = 0
  for (const req of course.requirements) {
    const best = bestIn(profile, req.anyOf)
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    if (!best) {
      missedSubjects += 1
      gaps.push(`${label}: subject not entered (needs ${req.min}%)`)
    } else if (best.mark < req.min) {
      missedSubjects += 1
      if (req.min - best.mark <= 10) withinOneBandSubjects += 1
      gaps.push(`${label}: ${best.mark}% vs ${req.min}% needed`)
    }
  }

  let status: MatchStatus
  if (result.calculated && apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (result.calculated && ((apsShort > 0 && apsShort <= 2 && missedSubjects === 0) || (apsShort === 0 && missedSubjects === 1 && withinOneBandSubjects === 1))) {
    // near miss: APS within 2 with subjects fine, or APS fine with exactly one subject gap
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
    .map((course) => {
      // UCT and Wits require programme-specific subjects in their counted baskets.
      const requiredSubjectKeys = uni.method === 'wits' || uni.method === 'uct'
        ? course.requirements
            .map((requirement) => bestIn(profile, requirement.anyOf)?.subject)
            .filter((key): key is string => Boolean(key))
        : []
      const aps = computeAps(uni, profile, requiredSubjectKeys)
      return evaluateCourse(course, uni, profile, aps)
    })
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
