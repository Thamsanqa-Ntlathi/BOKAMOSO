import type { Course, University } from '../types/index.ts'

export interface CatalogueIssue {
  path: string
  message: string
}

/**
 * Deterministic QA for static admissions catalogue records.
 * This does not establish that a programme rule is true; it catches schema,
 * provenance and cross-record inconsistencies before data can be released.
 */
export function validateCourseCatalogue(
  courses: Course[],
  universities: University[],
): CatalogueIssue[] {
  const issues: CatalogueIssue[] = []
  const universityById = new Map(universities.map((uni) => [uni.id, uni]))
  const seenIds = new Set<string>()

  for (const [index, course] of courses.entries()) {
    const path = `courses[${index}] (${course.id || 'missing id'})`

    if (!course.id || seenIds.has(course.id)) {
      issues.push({ path, message: 'Course id is missing or duplicated.' })
    } else {
      seenIds.add(course.id)
    }

    const university = universityById.get(course.uni)
    if (!university) {
      issues.push({ path, message: `Unknown university id: ${course.uni}.` })
    }

    if (!Number.isFinite(course.minAps) || course.minAps < 0) {
      issues.push({ path, message: 'Minimum APS must be a finite non-negative number.' })
    } else if (university && university.max > 0 && course.minAps > university.max) {
      issues.push({
        path,
        message: `Minimum APS ${course.minAps} exceeds the institution scale maximum ${university.max}.`,
      })
    }

    if (!Array.isArray(course.requirements)) {
      issues.push({ path, message: 'Subject requirements must be an array.' })
    } else {
      for (const [reqIndex, requirement] of course.requirements.entries()) {
        const reqPath = `${path}.requirements[${reqIndex}]`
        if (!requirement.label?.trim()) {
          issues.push({ path: reqPath, message: 'Requirement label is missing.' })
        }
        const options = [
          { anyOf: requirement.anyOf, min: requirement.min },
          ...(requirement.alternatives ?? []),
        ]
        for (const option of options) {
          if (!Array.isArray(option.anyOf) || option.anyOf.length === 0) {
            issues.push({ path: reqPath, message: 'Every requirement option must name at least one accepted subject.' })
          }
          if (!Number.isFinite(option.min) || option.min < 0 || option.min > 100) {
            issues.push({ path: reqPath, message: 'Every subject minimum must be between 0 and 100.' })
          }
          if (option.when && (!option.when.subject || typeof option.when.present !== 'boolean')) {
            issues.push({ path: reqPath, message: 'Conditional requirement must define a subject and boolean presence condition.' })
          }
        }
      }
    }

    for (const [countIndex, requirement] of (course.subjectCountRequirements ?? []).entries()) {
      const countPath = `${path}.subjectCountRequirements[${countIndex}]`
      if (!Number.isInteger(requirement.count) || requirement.count < 1) {
        issues.push({ path: countPath, message: 'Subject count must be a positive integer.' })
      }
      if (!Number.isFinite(requirement.minMark) || requirement.minMark < 0 || requirement.minMark > 100) {
        issues.push({ path: countPath, message: 'Subject count minimum mark must be between 0 and 100.' })
      }
      if (!requirement.label?.trim()) {
        issues.push({ path: countPath, message: 'Subject count requirement label is missing.' })
      }
    }

    if (course.campuses && course.campuses.some((campus) => !campus.trim())) {
      issues.push({ path, message: 'Campus entries must be non-empty.' })
    }

    if (course.verificationStatus === 'verified') {
      if (!course.verificationYear || !/^\d{4}$/.test(course.verificationYear)) {
        issues.push({ path, message: 'Verified programme requires a four-digit source year.' })
      }
      if (!course.verificationSource || !isHttpsUrl(course.verificationSource)) {
        issues.push({ path, message: 'Verified programme requires an HTTPS official source URL.' })
      }
      if (university && university.verificationStatus !== 'verified') {
        issues.push({ path, message: 'Programme cannot be verified while its institution APS method is not verified.' })
      }
      if (university && (!university.verificationYear || !/^\\d{4}$/.test(university.verificationYear))) {
        issues.push({ path, message: 'Verified programme requires its institution APS method to have a four-digit verification year.' })
      }
      if (university && (!university.verificationSource || !isHttpsUrl(university.verificationSource))) {
        issues.push({ path, message: 'Verified programme requires its institution APS method to have an HTTPS official source URL.' })
      }
      if (university?.verificationYear && course.verificationYear !== university.verificationYear) {
        issues.push({ path, message: 'Programme and institution verification years do not match.' })
      }
    }
  }

  return issues
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
