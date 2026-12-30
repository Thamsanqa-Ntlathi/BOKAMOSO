import { useCallback, useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { LearnerProfile } from '@/types'
import { parseStoredProfile, PROFILE_STORAGE_KEY } from './useProfile'
import { parsePlannerState, PLANNER_STORAGE_KEY } from './usePlanner'
import type { PlannerState } from './usePlanner'

type SyncStatus = 'guest' | 'loading' | 'needs-choice' | 'ready' | 'syncing' | 'synced' | 'local-only' | 'error'
type ChoiceMode = 'guest-import' | 'local-vs-cloud'

interface CloudProfileRow {
  display_name: string
  grade: string
  province: string
  interests: unknown
  school_quintile: string
  subjects: unknown
}

interface CloudPlanRow {
  programme_ids: unknown
  compare_ids: unknown
  tvet_offering_ids: unknown
  university_ids: unknown
  tvet_colleges: unknown
  career_ids: unknown
  application_stages: unknown
  milestones: unknown
}

interface CloudSnapshot {
  profile: LearnerProfile | null
  planner: PlannerState | null
}

function hasMeaningfulPlannerData(state: PlannerState): boolean {
  return Boolean(
    state.programmeIds.length || state.compareIds.length || state.tvetOfferingIds.length ||
    state.universityIds.length || state.tvetColleges.length || state.careerIds.length ||
    Object.keys(state.applicationStages).length || state.milestones.length,
  )
}

function hasMeaningfulProfileData(profile: LearnerProfile): boolean {
  return Boolean(
    profile.name.trim() || profile.province || profile.in¶»§q«^