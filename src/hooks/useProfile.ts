import { useCallback, useEffect, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { restoreLearnerProfile, saveLearnerProfile } from '@/lib/profileStorage'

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


export function useProfile() {
  const [profile, setProfile] = useState<LearnerProfile>(() => restoreLearnerProfile(() => localStorage.getItem(KEY), emptyProfile, DEFAULT_ADMISSION_YEAR))

  useEffect(() => {
    saveLearnerProfile((value) => localStorage.setItem(KEY, value), profile)
  }, [profile])

  const update = useCallback((patch: Partial<LearnerProfile>) => {
    setProfile((p) => ({ ...p, ...patch }))
  }, [])

  const reset = useCallback(() => setProfile(emptyProfile), [])

  return { profile, update, reset }
}
