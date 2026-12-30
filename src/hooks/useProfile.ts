import { useCallback, useEffect, useState } from 'react'
import type { LearnerProfile, SubjectMark } from '@/types'
import { INTERESTS, PROVINCES, SUBJECTS } from '@/data/subjects'

export const PROFILE_STORAGE_KEY = 'bokamoso-profile-v1'

export function profileStorageKey(scope = 'guest'): string {
  return scope === 'guest' ? PROFILE_STORAGE_KEY : `${PROFILE_STORAGE_KEY}:${scope}`
}
const SUBJECT_KEYS = new Set(SUBJECTS.map((subject) => subject.key))
const INTEREST_KEYS = new Set(INTERESTS)
const GRADES = ['11', '12', 'matriculated'] as const
const QUINTILES = ['q1-q3', 'q4-q5', 'private-or-other', 'unknown'] as const

export const emptyProfile: LearnerProfile = {
  name: '',
  grade: '12',
  province: '',
  interests: [],
  schoolQuintile: 'unknown',
  subjects: [
    { subject: 'english-hl', mark: '' },
    { subject: 'maths', mark: '' },
    { subject: 'life-orientation', mark: '' },
  ],
}

function freshEmptyProfile(): LearnerProfile {
  return {
    ...emptyProfile,
    interests: [],
    subjects: emptyProfile.subjects.map((subject) => ({ ...subject })),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Restore only fields that match the current learner-profile schema.
 * localStorage can contain stale, manually edited or malformed JSON; it must
 * never be trusted as a correctly typed LearnerProfile.
 */
export function parseStoredProfile(raw: string | null): LearnerProfile {
  const fallback = freshEmptyProfile()
  if (!raw) return fallback

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return fallback

    const subjects: SubjectMark[] = []
    const seenSubjects = new Set<string>()
    if (Array.isArray(parsed.subjects)) {
      for (const candidate of parsed.subjects) {
        if (!isRecord(candidate)) continue
        const subject = candidate.subject
        const mark = candidate.mark
        if (typeof subject !== 'string' || !SUBJECT_KEYS.has(subject) || seenSubjects.has(subject)) continue
        if (mark !== '' && (
          typeof mark !== 'number' ||
          !Number.isFinite(mark) ||
          mark < 0 ||
          mark > 100
        )) continue

        seenSubjects.add(subject)
        subjects.push({ subject, mark: mark as number | '' })
      }
    }

    const grade = typeof parsed.grade === 'string' &&
      (GRADES as readonly string[]).includes(parsed.grade)
      ? parsed.grade as LearnerProfile['grade']
      : '12'
    const schoolQuintile = typeof parsed.schoolQuintile === 'string' &&
      (QUINTILES as readonly string[]).includes(parsed.schoolQuintile)
      ? parsed.schoolQuintile as NonNullable<LearnerProfile['schoolQuintile']>
      : 'unknown'

    return {
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 80) : '',
      grade,
      province: typeof parsed.province === 'string' && PROVINCES.includes(parsed.province)
        ? parsed.province
        : '',
      interests: Array.isArray(parsed.interests)
        ? [...new Set(parsed.interests.filter((item): item is string =>
            typeof item === 'string' && INTEREST_KEYS.has(item),
          ))]
        : [],
      schoolQuintile,
      subjects: subjects.length ? subjects : fallback.subjects,
    }
  } catch {
    return fallback
  }
}

function load(key: string): LearnerProfile {
  try {
    return parseStoredProfile(localStorage.getItem(key))
  } catch {
    // Storage can be unavailable in private browsing or restricted contexts.
    return freshEmptyProfile()
  }
}

export function useProfile(scope = 'guest') {
  const key = profileStorageKey(scope)
  const [profile, setProfile] = useState<LearnerProfile>(() => load(key))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(profile))
    } catch {
      /* storage may be unavailable; the app still works in-memory */
    }
  }, [profile, key])

  const update = useCallback((patch: Partial<LearnerProfile>) => {
    setProfile((p) => ({ ...p, ...patch }))
  }, [])

  const reset = useCallback(() => setProfile(freshEmptyProfile()), [])
  const replace = useCallback((next: LearnerProfile) => {
    setProfile(parseStoredProfile(JSON.stringify(next)))
  }, [])

  return { profile, update, reset, replace }
}
