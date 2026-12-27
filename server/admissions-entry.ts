import type { LearnerProfile } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { computeAps, getProfileInputIssue } from '@/lib/aps'

export function computeInstitutionAps(uniId: string, rawProfile: unknown) {
  const uni = UNIVERSITY_MAP[uniId]
  if (!uni) return { status: 'unsupported', error: 'Unknown university identifier. No score or eligibility decision is produced.', }
  if (!rawProfile || typeof rawProfile !== 'object' || !Array.isArray((rawProfile as LearnerProfile).subjects)) {
    return { status: 'invalid', error: 'Profile subjects must be an array.', uni: uni.short }
  }
  const profile = rawProfile as LearnerProfile
  const inputIssue = getProfileInputIssue(profile)
  if (inputIssue) return { status: 'invalid', error: inputIssue, uni: uni.short }
  const result = computeAps(uni, profile)
  if (uni.method === 'pending') return { status: 'pending-unverified', uni: uni.short, methodNote: uni.methodNote, website: uni.website, result }
  if (result.max === 0) return { status: 'unsupported', error: result.notes[0] || 'Method unavailable.', uni: uni.short }
  return { status: 'estimated', uni: uni.short, scaleLabel: uni.scaleLabel, method: uni.method, result }
}
