import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/courses'
import { subjectLabel } from '@/data/subjects'
import { band8, bestIn, computeAps, matricPassType } from './aps'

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
  const requiredApsGroups = uni.method === 'wits'
    ? [...course.requirements.map((requirement) => requirement.anyOf), ...(course.apsSubjectGroups ?? [])]
    : course.apsSubjectGroups ?? []
  const result = aps ?? computeAps(uni, profile, requiredApsGroups, Boolean(course.includeLifeOrientationInAps), course.cputApsMethod ?? 'method1')
  const gaps: string[] = []

  // A score based on fewer subjects than the institution requires is only provisional.
  let missedSubjects = 0
  let nearSubjectMisses = 0
  if (!result.complete && !(uni.method === 'pending' && course.publishedApsMinimum !== undefined)) {
    missedSubjects += 1
    gaps.push(`Incomplete ${uni.scoreLabel ?? 'APS'} estimate: add the remaining subjects required by ${uni.short} before relying on this match.`)
  }

  // APS gap
  const apsShort = course.minAps === undefined
    ? 0
    : Math.max(0, Math.ceil(course.minAps - result.total))
  if (course.minAps !== undefined && apsShort > 0) {
    gaps.push(`${uni.short} ${uni.scoreLabel ?? 'APS'} ${result.total} vs ${course.minAps} needed (${apsShort} points short)`)
  }

  // Institution-wide gates (for example, UL's Life Orientation minimum).
  for (const req of uni.generalRequirements ?? []) {
    const best = bestIn(profile, req.anyOf)
    if (!best) {
      missedSubjects += 1
      gaps.push(`${req.label}: subject not entered (needs ${req.min}%)`)
    } else if (best.mark < req.min) {
      missedSubjects += 1
      if (req.min - best.mark <= 10) nearSubjectMisses += 1
      gaps.push(`${req.label}: ${best.mark}% vs ${req.min}% needed`)
    }
  }

  // Some institutions impose an additional certificate-level subject pattern.
  if (uni.minimumSubjectsAtLevel) {
    const rule = uni.minimumSubjectsAtLevel
    const eligible = profile.subjects.filter((s) =>
      typeof s.mark === 'number' &&
      s.mark >= rule.min &&
      (!rule.anyOf || rule.anyOf.includes(s.subject)) &&
      (!rule.excludeAnyOf || !rule.excludeAnyOf.includes(s.subject)) &&
      s.subject !== 'life-orientation' &&
      !s.subject.startsWith('ap-')
    )
    const count = new Set(eligible.map((s) => s.subject)).size
    if (count < rule.count) {
      missedSubjects += 1
      gaps.push(`${rule.label}: ${count} of ${rule.count} subjects meet the threshold`)
    }
  }

  if (uni.additionalMinimumSubjectsAtLevel) {
    const rule = uni.additionalMinimumSubjectsAtLevel
    const eligible = profile.subjects.filter((subject) =>
      typeof subject.mark === 'number' &&
      subject.mark >= rule.min &&
      (!rule.anyOf || rule.anyOf.includes(subject.subject)) &&
      (!rule.excludeAnyOf || !rule.excludeAnyOf.includes(subject.subject)) &&
      subject.subject !== 'life-orientation' &&
      !subject.subject.startsWith('ap-')
    )
    const count = new Set(eligible.map((subject) => subject.subject)).size
    if (count < rule.count) {
      missedSubjects += 1
      gaps.push(`${rule.label}: ${count} of ${rule.count} subjects meet the threshold`)
    }
  }

  // Course-specific required subject thresholds.
  for (const req of course.requirements) {
    const best = bestIn(profile, req.anyOf)
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    if (!best) {
      missedSubjects += 1
      gaps.push(`${label}: subject not entered (needs ${req.min}%)`)
    } else if (best.mark < req.min) {
      missedSubjects += 1
      if (req.min - best.mark <= 10) nearSubjectMisses += 1
      gaps.push(`${label}: ${best.mark}% vs ${req.min}% needed`)
    }
  }

  // Some programmes publish a minimum number of 20-credit subjects at a set NSC level.
  if (course.minimumSubjectsAtLevel) {
    const rule = course.minimumSubjectsAtLevel
    const eligible = profile.subjects.filter((subject) =>
      typeof subject.mark === 'number' &&
      subject.mark >= rule.min &&
      subject.subject !== 'life-orientation' &&
      !subject.subject.startsWith('ap-')
    )
    const count = new Set(eligible.map((subject) => subject.subject)).size
    if (count < rule.count) {
      missedSubjects += 1
      gaps.push(`${rule.label}: ${count} of ${rule.count} subjects meet the threshold`)
    }
  }

  // A programme may accept one of several subject/threshold combinations.
  if (course.oneOfRequirements?.length) {
    const met = course.oneOfRequirements.some((req) => {
      const best = bestIn(profile, req.anyOf)
      return Boolean(best && best.mark >= req.min)
    })
    if (!met) {
      missedSubjects += 1
      const hasNearAlternative = course.oneOfRequirements.some((req) => {
        const best = bestIn(profile, req.anyOf)
        return Boolean(best && best.mark < req.min && req.min - best.mark <= 10)
      })
      if (hasNearAlternative) nearSubjectMisses += 1
      const alternatives = course.oneOfRequirements.map((req) => {
        const best = bestIn(profile, req.anyOf)
        return best
          ? `${req.label}: ${best.mark}% (needs ${req.min}%)`
          : `${req.label}: not entered (needs ${req.min}%)`
      })
      gaps.push(`One of these alternatives is required: ${alternatives.join(' OR ')}`)
    }
  }

  // A programme may have multiple independent either/or rules (e.g. UFS Nursing).
  for (const alternatives of course.alternativeRequirementGroups ?? []) {
    const met = alternatives.some((req) => {
      const best = bestIn(profile, req.anyOf)
      return Boolean(best && best.mark >= req.min)
    })
    if (!met) {
      missedSubjects += 1
      const hasNearAlternative = alternatives.some((req) => {
        const best = bestIn(profile, req.anyOf)
        return Boolean(best && best.mark < req.min && req.min - best.mark <= 10)
      })
      if (hasNearAlternative) nearSubjectMisses += 1
      const options = alternatives.map((req) => {
        const best = bestIn(profile, req.anyOf)
        return best
          ? `${req.label}: ${best.mark}% (needs ${req.min}%)`
          : `${req.label}: not entered (needs ${req.min}%)`
      })
      gaps.push(`One of these alternatives is required: ${options.join(' OR ')}`)
    }
  }

  // NSC degree-endorsed qualifications need a bachelor certificate pass,
  // not just enough institutional APS/AP points.
  if (course.requiredNscPassLevel) {
    const pass = matricPassType(profile)
    const bachelorEndorsed = pass.type === "Bachelor's Degree access"
    const diplomaEndorsed = bachelorEndorsed || pass.type === 'Diploma access'
    const endorsed = profile.grade !== '11' && (course.requiredNscPassLevel === 'bachelor' ? bachelorEndorsed : diplomaEndorsed)
    if (!endorsed) {
      missedSubjects += 1
      gaps.push(
        profile.grade === '11'
          ? 'Grade 11 marks are provisional; a final NSC Bachelor pass endorsement must be confirmed in Grade 12.'
          : `NSC ${course.requiredNscPassLevel === 'bachelor' ? 'Bachelor' : 'Diploma'} pass endorsement not established: ${pass.type}. ${pass.detail}`
      )
    }
  }

  // Some programmes require a combined AP threshold across named subjects.
  if (course.combinedSubjectPoints) {
    const rule = course.combinedSubjectPoints
    const usedSubjects = new Set<string>()
    const selected = rule.subjectGroups.map((group) => {
      const subject = profile.subjects
        .filter((entry) =>
          group.includes(entry.subject) &&
          !usedSubjects.has(entry.subject) &&
          typeof entry.mark === 'number' &&
          entry.mark >= 0
        )
        .sort((a, b) => Number(b.mark) - Number(a.mark))[0]
      if (subject) usedSubjects.add(subject.subject)
      return subject
    })
    const missing = selected.some((subject) => !subject)
    const total = selected.reduce((sum, subject) => {
      if (!subject || typeof subject.mark !== 'number') return sum
      return sum + (subject.mark >= 30 ? band8(subject.mark) : 0)
    }, 0)
    if (missing || total < rule.minTotalPoints) {
      missedSubjects += 1
      const present = selected.filter(Boolean).length
      gaps.push(
        missing
          ? `${rule.label}: enter all ${rule.subjectGroups.length} required subjects (currently ${present} of ${rule.subjectGroups.length}).`
          : `${rule.label}: combined score ${total}; needs at least ${rule.minTotalPoints}.`
      )
    }
  }

  // Some prospectuses publish tiered subject counts, e.g. four subjects at
  // level 3 or higher, of which at least three must be at level 4 or higher.
  const minimumSubjectRules = [
    ...(course.minimumSubjectGroup ? [course.minimumSubjectGroup] : []),
    ...(course.minimumSubjectGroups ?? []),
  ]
  for (const rule of minimumSubjectRules) {
    const qualifying = profile.subjects.filter((s) =>
      rule.anyOf.includes(s.subject) &&
      typeof s.mark === 'number' &&
      s.mark >= rule.min &&
      !s.subject.startsWith('ap-')
    )
    const count = new Set(qualifying.map((s) => s.subject)).size
    if (count < rule.count) {
      missedSubjects += 1
      gaps.push(`${rule.label}: ${count} of ${rule.count} subjects meet the threshold`)
    }
  }

  let status: MatchStatus
  if (uni.method === 'pending') {
    status = 'pending'
    const publishedMinimum = course.publishedApsMinimum
    gaps.push(publishedMinimum === undefined
      ? `${uni.short} score is not verified in Bokamoso; subject checks cannot establish overall eligibility.`
      : `${uni.short} publishes an APS minimum of ${publishedMinimum} for this route, but the complete programme score method is not verified; your score has not been compared.`)
  } else if (apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if ((apsShort > 0 && apsShort <= 2 && missedSubjects === 0) || (apsShort === 0 && missedSubjects === 1 && nearSubjectMisses === 1)) {
    // Near miss: APS within 2 points, or one subject requirement within 10 percentage points.
    status = 'close'
  } else {
    status = 'miss'
  }

  return { course, aps: result, status, gaps, apsShort }
}

/** All matches for one university, best first: qualify → close → miss */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, pending: 2, miss: 3 }
  return coursesFor(uni.id)
    .map((c) => evaluateCourse(c, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All qualify/close matches across every university */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const out: CourseMatch[] = []
  for (const uni of unis) out.push(...matchesForUniversity(uni, profile))
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, pending: 2, miss: 3 }
  return out
    .filter((m) => m.status === 'qualify' || m.status === 'close')
    .sort((a, b) => order[a.status] - order[b.status] || (a.course.minAps ?? Number.POSITIVE_INFINITY) - (b.course.minAps ?? Number.POSITIVE_INFINITY))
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
    .sort((a, b) => (a.course.minAps ?? Number.POSITIVE_INFINITY) - (b.course.minAps ?? Number.POSITIVE_INFINITY))
    .slice(0, limit)
}
