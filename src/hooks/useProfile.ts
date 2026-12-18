import { useCallback, useEffect, useState } from 'react'
import type { LearnerProfile, SubjectMark } from '@/types'

const KEY = 'bokamoso-profile-v1'
const DEFAULT_ADMISSION_YEAR = String(new Date().getFullYear() + 1)

export const emptyProfile: LearnerProfile = {
  name: '',
  grade: '12',
  admissionYear: DEFAULT_ADMISSION_YEAR,
  province: '',
  interests: [],
  subjects: [
    { subject: 'english-hl', mark: '' },
    { subject: 'maths', mark: '' },
    { subject: 'life-orientation', mark: '' },
  ],
}

function load(): LearnerProfile {
  const invalidStoredSubject = { subject: '', mark: Number.NaN }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProfile
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ...emptyProfile, subjects: [invalidStoredSubject] }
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
      admissionYear: typeof record.admissionYear === 'string' && /^\\d{4}$/.test(record.admissionYear) ? record.admissionYear : DEFAULT_ADMISSION_YEAR,
      province: typeof record.province === 'string' ? record.province : '',
      interests: Array.isArray(record.interests) ? record.interests.filter((item): item is string => typeof item === 'string') : [],
      subjects,
    }
  } catch {
    return { ...emptyProfile, subjects: [invalidStoredSubject] }
  }
}

export function useProfile() {
  const [profile, setProfile] = useState<LearnerProfile>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(profile))
    } catch {
      /* storage may be unavailable; the app still works in-memory */
    }
  }, [profile])

  const update = useCallback((patch: Partial<LearnerProfile>) => {
    setProfile((p) => ({ ...p, ...patch }))
  }, [])

  const reset = useCallback(() => setProfile(emptyProfile), [])

  return { profile, update, reset }
}
