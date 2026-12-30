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
export function parseStoredProfile(raw: string | ¶»§q«^