import { useCallback, useEffect, useState } from 'react'
import type { TvetCollegeOffering } from '@/types'
import { TVET_COLLEGE_NAMES } from '@/data/tvetCollegeNames'
import { UNIVERSITIES } from '@/data/universities'
import { CAREERS } from '@/data/careers'

export const PLANNER_STORAGE_KEY = 'bokamoso-planner-v1'

export function plannerStorageKey(scope = 'guest'): string {
  return scope === 'guest' ? PLANNER_STORAGE_KEY : `${PLANNER_STORAGE_KEY}:${scope}`
}

export interface PersonalMilestone {
  id: string
  title: string
  date: string
}

export interface PlannerState {
  programmeIds: string[]
  compareIds: string[]
  tvetOfferingIds: string[]
  universityIds: string[]
  tvetColleges: string[]
  careerIds: string[]
  applicationStages: Record<string, number>
  milestones: PersonalMilestone[]
}

export const APPLICATION_STAGES = [
  'Shortlisted',
  'Researching requirements',
  'Preparing documents',
  'Ready to apply',
  'Applied on official portal',
  'Application acknowledged',
  'Outcome received',
] as const

const EMPTY: PlannerState = {
  programmeIds: [], compareIds: [], tvetOfferingIds: [], universityIds: [], tvetColleges: [],
  careerIds: [], applicationStages: {}, milestones: [],
}
const SAFE_ID = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9-]{2,200}$/.test(value)
const UNI_IDS = new Set(UNIVERSITIES.map((uni) => uni.id))
const CAREER_IDS = new Set(CAREERS.map((career) => career.id))
const TVET_NAMES = new Set(TVET_COLLEGE_NA¶»§q«^