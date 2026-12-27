import { useCallback, useEffect, useState } from 'react'
import type { TvetCollegeOffering } from '@/types'
import { TVET_COLLEGE_NAMES } from '@/data/tvetCollegeNames'
import { UNIVERSITIES } from '@/data/universities'

const STORAGE_KEY = 'bokamoso-planner-v1'
export interface PlannerState {
  programmeIds: string[]
  compareIds: string[]
  tvetOfferingIds: string[]
  universityIds: string[]
  tvetColleges: string[]
}
const EMPTY: PlannerState = { programmeIds: [], compareIds: [], tvetOfferingIds: [], universityIds: [], tvetColleges: [] }
const SAFE_ID = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9-]{2,200}$/.test(value)
const UNI_IDS = new Set(UNIVERSITIES.map((uni) => uni.id))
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
    return {
      programmeIds,
      compareIds: compare.filter((id) => programmeIds.includes(id)),
      tvetOfferingIds: clean(value.tvetOfferingIds, null, 200),
      universityIds: clean(value.universityIds, UNI_IDS),
      tvetColleges: clean(value.tvetColleges, TVET_NAMES),
    }
  } catch {
    return EMPTY
  }
}
const toggle = (items: string[], item: string, cap = 100) =>
  items.includes(item) ? items.filter((entry) => entry !== item) : items.length < cap ? [...items, item] : items

export function usePlanner() {
  const [state, setState] = useState<PlannerState>(() => {
    try { return parsePlannerState(localStorage.getItem(STORAGE_KEY)) } catch { return EMPTY }
  })
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* private browsing or quota limits */ }
  }, [state])

  const toggleProgramme = useCallback((id: string) => {
    if (!SAFE_ID(id)) return
    setState((current) => {
      const programmeIds = toggle(current.programmeIds, id)
      return { ...current, programmeIds, compareIds: current.compareIds.filter((entry) => programmeIds.includes(entry)) }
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
  const clearPlanner = useCallback(() => setState(EMPTY), [])
  return { state, toggleProgramme, toggleCompare, toggleTvetOffering, toggleUniversity, toggleTvetCollege, clearPlanner }
}
