import type { LearnerProfile, SubjectMark } from '../types/index.ts'

export type ReadProfileValue = () => string | null
export type WriteProfileValue = (value: string) => void

/**
 * Parse local storage as untrusted input.
 * Corrupt records are retained as an invalid correction row instead of being
 * silently converted to a valid learner profile.
 */
export function restoreLearnerProfile(
  readValue: ReadProfileValue,
  fallback: LearnerProfile,
  defaultAdmissionYear: string,
): LearnerProfile {
  const invalidStoredSubject: SubjectMark = { subject: '', mark: Number.NaN }
  let raw: string | null

  try {
    raw = readValue()
  } catch {
    return fallback
  }

  if (!raw) return fallback

  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ...fallback, subjects: [invalidStoredSubject] }
    }

    const record = parsed as Record<string, unknown>
    const rawSubjects = Array.isArray(record.subjects) ? record.subjects : [invalidStoredSubject]
    const subjects: SubjectMark[] = rawSubjects.map((row) => {
      if (typeof row !== 'object' || row === null || Array.isArray(row)) return invalidStoredSubject
      const item = row as Record<string, unknown>
      return {
        subject: typeof item.subject === 'string' ? item.subject : '',
        mark: item.mark === '' || typeof item.mark === 'number' ? item.mark : Number.NaN,
      }
    })

    return {
      name: typeof record.name === 'string' ? record.name : '',
      grade: record.grade === '11' || record.grade === '12' || record.grade === 'matriculated' ? record.grade : '12',
      admissionYear: typeof record.admissionYear === 'string' && /^\d{4}$/.test(record.admissionYear)
        ? record.admissionYear
        : defaultAdmissionYear,
      province: typeof record.province === 'string' ? record.province : '',
      interests: Array.isArray(record.interests)
        ? record.interests.filter((item): item is string => typeof item === 'string')
        : [],
      subjects,
    }
  } catch {
    return { ...fallback, subjects: [invalidStoredSubject] }
  }
}

/** Persist profile changes without breaking the in-memory learner journey. */
export function saveLearnerProfile(
  writeValue: WriteProfileValue,
  profile: LearnerProfile,
): boolean {
  try {
    writeValue(JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}
