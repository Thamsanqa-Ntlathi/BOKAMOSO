import type { SubjectMark, SubjectRequirement } from '../types/index.ts'
import { subjectLabel } from '../data/subjects.ts'

export interface SubjectRequirementEvaluation {
  met: boolean
  gap?: string
  /** True only when one entered mark is at most 10 percentage points short. */
  nearMiss?: boolean
}

/**
 * One requirement can have multiple acceptable subject/threshold routes.
 * A route is satisfied only when one of its own subject options reaches its
 * own minimum mark; separate requirement rows are still conjunctive (AND).
 */
export function evaluateSubjectRequirement(
  requirement: SubjectRequirement,
  subjects: SubjectMark[],
): SubjectRequirementEvaluation {
  const options = [
    { anyOf: requirement.anyOf, min: requirement.min },
    ...(requirement.alternatives ?? []),
  ].filter((option) => {
    if (!option.when) return true
    const subjectWasTaken = subjects.some((row) => row.subject === option.when?.subject)
    return subjectWasTaken === option.when.present
  })

  const candidates = options.map((option) => {
    const best = subjects
      .filter((row): row is SubjectMark & { mark: number } =>
        option.anyOf.includes(row.subject) && typeof row.mark === 'number',
      )
      .sort((a, b) => b.mark - a.mark)[0]

    return {
      option,
      best,
      shortfall: best ? Math.max(0, option.min - best.mark) : Number.POSITIVE_INFINITY,
    }
  })

  const successful = candidates.find(({ best, option }) => best && best.mark >= option.min)
  if (successful) return { met: true }

  const closest = [...candidates].sort((a, b) =>
    a.shortfall - b.shortfall || (b.best?.mark ?? -1) - (a.best?.mark ?? -1),
  )[0]

  if (!closest.best) {
    const accepted = closest.option.anyOf.map(subjectLabel).join(' or ')
    return {
      met: false,
      gap: `${requirement.label}: enter ${accepted} at ${closest.option.min}% or higher`,
    }
  }

  return {
    met: false,
    gap: `${requirement.label}: ${subjectLabel(closest.best.subject)} ${closest.best.mark}% vs ${closest.option.min}% needed`,
    nearMiss: closest.shortfall > 0 && closest.shortfall <= 10,
  }
}


export function evaluateSubjectCountRequirement(
  requirement: import('../types/index.ts').SubjectCountRequirement,
  subjects: SubjectMark[],
): SubjectRequirementEvaluation {
  const excluded = new Set(requirement.exclude ?? [])
  const seen = new Set<string>()
  const eligible: (SubjectMark & { mark: number })[] = []

  for (const row of subjects) {
    if (typeof row.mark !== 'number' || excluded.has(row.subject)) continue
    if (seen.has(row.subject)) {
      return {
        met: false,
        gap: `${requirement.label}: duplicate subject entries were found; correct your marks before this requirement can be checked`,
      }
    }
    seen.add(row.subject)
    eligible.push(row as SubjectMark & { mark: number })
  }

  const achieved = eligible.filter((row) => row.mark >= requirement.minMark).length
  if (achieved >= requirement.count) return { met: true }

  const needed = requirement.count - achieved
  const belowThreshold = eligible
    .filter((row) => row.mark < requirement.minMark)
    .sort((a, b) => b.mark - a.mark)
  const nextBest = belowThreshold[needed - 1]
  return {
    met: false,
    gap: `${requirement.label}: ${achieved} of ${requirement.count} subjects are at ${requirement.minMark}% or higher; ${needed} more needed`,
    nearMiss: needed === 1 && Boolean(nextBest) && requirement.minMark - nextBest.mark <= 10,
  }
}
