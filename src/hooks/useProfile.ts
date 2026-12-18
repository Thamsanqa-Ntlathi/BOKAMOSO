import { useCallback, useEffect, useState } from 'react'
import type { LearnerProfile } from '@/types'

const KEY = 'bokamoso-profile-v1'

export const emptyProfile: LearnerProfile = {
  name: '',
  grade: '12',
  province: '',
  interests: [],
  homeLanguageSubject: '',
  languageOfLearning: '',
  subjects: [
    { subject: 'english-hl', mark: '' },
    { subject: 'maths', mark: '' },
    { subject: 'life-orientation', mark: '' },
  ],
}

function load(): LearnerProfile {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProfile
    const parsed = JSON.parse(raw) as LearnerProfile
    return { ...emptyProfile, ...parsed, subjects: parsed.subjects?.length ? parsed.subjects : emptyProfile.subjects }
  } catch {
    return emptyProfile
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
