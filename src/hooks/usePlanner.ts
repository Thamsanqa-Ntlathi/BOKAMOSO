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
const TVET_NAMES = new Set(TVET_COLLEGE_NAMES)

const clean = (value: unknown, allowed: Set<string> | null, max = 100) =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => allowed ? allowed.has(item) : SAFE_ID(item)))].slice(0, max) : []

export function parsePlannerState(raw: string | null): PlannerState {
  if (!raw) return EMPTY
  try {
    const value = JSON.parse(raw) as Partial<PlannerState> | null
    if (!value || typeof value !== 'object') return EMPTY
    const programmeIds = clean(value.programmeIds, null)
    const compare = clean(value.compareIds, null, 4)
    const rawStages = value.applicationStages && typeof value.applicationStages === 'object' && !Array.isArray(value.applicationStages) ? value.applicationStages : {}
    const applicationStages: Record<string, number> = {}
    for (const id of programmeIds) {
      const stage = rawStages[id]
      if (typeof stage === 'number' && Number.isInteger(stage) && stage >= 0 && stage < APPLICATION_STAGES.length) applicationStages[id] = stage
    }
    const milestones = Array.isArray(value.milestones)
      ? value.milestones.filter((row): row is PersonalMilestone =>
          Boolean(row) && typeof row === 'object' &&
          typeof row.id === 'string' && SAFE_ID(row.id) &&
          typeof row.title === 'string' && row.title.trim().length >= 1 && row.title.length <= 120 &&
          typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date),
        ).slice(0, 40).map((row) => ({ id: row.id, title: row.title.trim(), date: row.date }))
      : []
    return {
      programmeIds,
      compareIds: compare.filter((id) => programmeIds.includes(id)),
      tvetOfferingIds: clean(value.tvetOfferingIds, null, 200),
      universityIds: clean(value.universityIds, UNI_IDS),
      tvetColleges: clean(value.tvetColleges, TVET_NAMES),
      careerIds: clean(value.careerIds, CAREER_IDS, 60),
      applicationStages,
      milestones,
    }
  } catch {
    return EMPTY
  }
}
const toggle = (items: string[], item: string, cap = 100) =>
  items.includes(item) ? items.filter((entry) => entry !== item) : items.length < cap ? [...items, item] : items

export function usePlanner(scope = 'guest') {
  const key = plannerStorageKey(scope)
  const [state, setState] = useState<PlannerState>(() => {
    try { return parsePlannerState(localStorage.getItem(key)) } catch { return EMPTY }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)) } catch { /* private browsing or quota limits */ }
  }, [state, key])

  const replaceState = useCallback((next: PlannerState) => {
    setState(parsePlannerState(JSON.stringify(next)))
  }, [])

  const toggleProgramme = useCallback((id: string) => {
    if (!SAFE_ID(id)) return
    setState((current) => {
      const programmeIds = toggle(current.programmeIds, id)
      const applicationStages = { ...current.applicationStages }
      if (!programmeIds.includes(id)) delete applicationStages[id]
      return { ...current, programmeIds, compareIds: current.compareIds.filter((entry) => programmeIds.includes(entry)), applicationStages }
    })
  }, [])
  const toggleCompare = useCallback((id: string) => {
    setState((current) => {
      if (!current.programmeIds.includes(id)) return current
      return { ...current, compareIds: toggle(current.compareIds, id, 4) }
    })
  }, [])
  const toggleTvetOffering = useCallback((offering: TvetCollegeOffering) => {
    if (SAFE_ID(offering.id)) setState((current) => ({ ...current, tvetOfferingIds: toggle(current.tvetOfferingIds, offering.id, 200) }))
  }, [])
  const toggleUniversity = useCallback((id: string) => {
    if (UNI_IDS.has(id)) setState((current) => ({ ...current, universityIds: toggle(current.universityIds, id) }))
  }, [])
  const toggleTvetCollege = useCallback((name: string) => {
    if (TVET_NAMES.has(name)) setState((current) => ({ ...current, tvetColleges: toggle(current.tvetColleges, name) }))
  }, [])
  const toggleCareer = useCallback((id: string) => {
    if (CAREER_IDS.has(id)) setState((current) => ({ ...current, careerIds: toggle(current.careerIds, id, 60) }))
  }, [])
  const setApplicationStage = useCallback((programmeId: string, stage: number) => {
    if (!Number.isInteger(stage) || stage < 0 || stage >= APPLICATION_STAGES.length) return
    setState((current) => {
      if (!current.programmeIds.includes(programmeId)) return current
      return { ...current, applicationStages: { ...current.applicationStages, [programmeId]: stage } }
    })
  }, [])
  const addMilestone = useCallback((title: string, date: string) => {
    const cleanTitle = title.trim().slice(0, 120)
    if (!cleanTitle || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
    const id = `ms-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    setState((current) => current.milestones.length >= 40 ? current : { ...current, milestones: [...current.milestones, { id, title: cleanTitle, date }].sort((a, b) => a.date.localeCompare(b.date)) })
    return true
  }, [])
  const removeMilestone = useCallback((id: string) => {
    setState((current) => ({ ...current, milestones: current.milestones.filter((row) => row.id !== id) }))
  }, [])
  const clearPlanner = useCallback(() => setState(EMPTY), [])
  return {
    state, toggleProgramme, toggleCompare, toggleTvetOffering, toggleUniversity, toggleTvetCollege,
    toggleCareer, setApplicationStage, addMilestone, removeMilestone, clearPlanner, replaceState,
  }
}
