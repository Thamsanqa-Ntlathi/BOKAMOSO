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
    profile.name.trim() || profile.province || profile.interests.length ||
    profile.subjects.some((subject) => subject.mark !== ''),
  )
}

function readGuestData(): { profile: LearnerProfile; planner: PlannerState; meaningful: boolean } {
  try {
    const profile = parseStoredProfile(localStorage.getItem(PROFILE_STORAGE_KEY))
    const planner = parsePlannerState(localStorage.getItem(PLANNER_STORAGE_KEY))
    return { profile, planner, meaningful: hasMeaningfulProfileData(profile) || hasMeaningfulPlannerData(planner) }
  } catch {
    return { profile: parseStoredProfile(null), planner: parsePlannerState(null), meaningful: false }
  }
}

function mapCloudProfile(row: CloudProfileRow): LearnerProfile {
  return parseStoredProfile(JSON.stringify({
    name: row.display_name,
    grade: row.grade,
    province: row.province,
    interests: row.interests,
    schoolQuintile: row.school_quintile,
    subjects: row.subjects,
  }))
}

function mapCloudPlan(row: CloudPlanRow): PlannerState {
  return parsePlannerState(JSON.stringify({
    programmeIds: row.programme_ids,
    compareIds: row.compare_ids,
    tvetOfferingIds: row.tvet_offering_ids,
    universityIds: row.university_ids,
    tvetColleges: row.tvet_colleges,
    careerIds: row.career_ids,
    applicationStages: row.application_stages,
    milestones: row.milestones,
  }))
}

export function useStudentCloudSync({
  supabase,
  userId,
  profile,
  planner,
  replaceProfile,
  replacePlanner,
}: {
  supabase: SupabaseClient | null
  userId: string | null
  profile: LearnerProfile
  planner: PlannerState
  replaceProfile: (value: LearnerProfile) => void
  replacePlanner: (value: PlannerState) => void
}) {
  const [status, setStatus] = useState<SyncStatus>('guest')
  const [errorMessage, setErrorMessage] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [saveRetry, setSaveRetry] = useState(0)
  const [syncEnabled, setSyncEnabled] = useState(false)
  const [errorStage, setErrorStage] = useState<'load' | 'save' | null>(null)
  const [choiceMode, setChoiceMode] = useState<ChoiceMode | null>(null)
  const [pendingCloud, setPendingCloud] = useState<CloudSnapshot | null>(null)
  const latestRef = useRef({ profile, planner })
  const queueRef = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    latestRef.current = { profile, planner }
  }, [profile, planner])

  useEffect(() => {
    let cancelled = false

    const loadCloudData = async () => {
      await Promise.resolve()
      if (cancelled || !userId) return
      if (!supabase) {
        setStatus('local-only')
        return
      }

      setStatus('loading')
      setErrorMessage('')
      setErrorStage(null)
      setSyncEnabled(false)

      const [profileResult, planResult] = await Promise.all([
        supabase.from('student_profiles').select('display_name,grade,province,interests,school_quintile,subjects').eq('clerk_user_id', userId).maybeSingle(),
        supabase.from('student_plans').select('programme_ids,compare_ids,tvet_offering_ids,university_ids,tvet_colleges,career_ids,application_stages,milestones').eq('clerk_user_id', userId).maybeSingle(),
      ])
      if (profileResult.error) throw profileResult.error
      if (planResult.error) throw planResult.error
      if (cancelled) return

      const cloud: CloudSnapshot = {
        profile: profileResult.data ? mapCloudProfile(profileResult.data as CloudProfileRow) : null,
        planner: planResult.data ? mapCloudPlan(planResult.data as CloudPlanRow) : null,
      }
      const hasCloudData = Boolean(cloud.profile || cloud.planner)
      const localHasData = hasMeaningfulProfileData(latestRef.current.profile) || hasMeaningfulPlannerData(latestRef.current.planner)

      if (hasCloudData && localHasData) {
        // Never silently overwrite a device copy or a cloud backup when both contain learner data.
        setPendingCloud(cloud)
        setChoiceMode('local-vs-cloud')
        setStatus('needs-choice')
        return
      }

      if (hasCloudData) {
        if (cloud.profile) replaceProfile(cloud.profile)
        if (cloud.planner) replacePlanner(cloud.planner)
        setPendingCloud(null)
        setChoiceMode(null)
        setSyncEnabled(true)
        setStatus('ready')
        return
      }

      const guest = readGuestData()
      if (!localHasData && guest.meaningful) {
        setPendingCloud(null)
        setChoiceMode('guest-import')
        setStatus('needs-choice')
        return
      }

      // No cloud copy or guest copy needs a decision: back up this account's local data.
      setPendingCloud(null)
      setChoiceMode(null)
      setSyncEnabled(true)
      setStatus('ready')
    }

    void loadCloudData().catch((error: unknown) => {
      if (cancelled) return
      setSyncEnabled(false)
      setErrorStage('load')
      setErrorMessage(error instanceof Error ? error.message : 'Could not read your cloud account data.')
      setStatus('error')
    })

    return () => { cancelled = true }
  }, [supabase, userId, retryToken, replaceProfile, replacePlanner])

  useEffect(() => {
    if (!userId || !supabase || !syncEnabled) return
    const profileSnapshot = profile
    const plannerSnapshot = planner
    const timer = window.setTimeout(() => {
      queueRef.current = queueRef.current.catch(() => undefined).then(async () => {
        setStatus('syncing')
        const profilePayload = {
          clerk_user_id: userId,
          display_name: profileSnapshot.name,
          grade: profileSnapshot.grade,
          province: profileSnapshot.province,
          interests: profileSnapshot.interests,
          school_quintile: profileSnapshot.schoolQuintile ?? 'unknown',
          subjects: profileSnapshot.subjects,
        }
        const profileWrite = await supabase.from('student_profiles').upsert(profilePayload, { onConflict: 'clerk_user_id' })
        if (profileWrite.error) throw profileWrite.error

        const planPayload = {
          clerk_user_id: userId,
          programme_ids: plannerSnapshot.programmeIds,
          compare_ids: plannerSnapshot.compareIds,
          tvet_offering_ids: plannerSnapshot.tvetOfferingIds,
          university_ids: plannerSnapshot.universityIds,
          tvet_colleges: plannerSnapshot.tvetColleges,
          career_ids: plannerSnapshot.careerIds,
          application_stages: plannerSnapshot.applicationStages,
          milestones: plannerSnapshot.milestones,
        }
        const planWrite = await supabase.from('student_plans').upsert(planPayload, { onConflict: 'clerk_user_id' })
        if (planWrite.error) throw planWrite.error
        setErrorMessage('')
        setErrorStage(null)
        setStatus('synced')
      }).catch((error: unknown) => {
        setErrorStage('save')
        setErrorMessage(error instanceof Error ? error.message : 'Your latest changes could not be synced.')
        setStatus('error')
      })
    }, 700)

    return () => window.clearTimeout(timer)
  }, [supabase, userId, profile, planner, syncEnabled, saveRetry])

  const importGuestData = useCallback(() => {
    const guest = readGuestData()
    replaceProfile(guest.profile)
    replacePlanner(guest.planner)
    setPendingCloud(null)
    setChoiceMode(null)
    setSyncEnabled(true)
    setStatus('ready')
  }, [replaceProfile, replacePlanner])

  const useCloudBackup = useCallback(() => {
    // Restore the cloud snapshot exactly. A missing row represents an empty
    // copy, so clear that part of the device state rather than merging stale data.
    replaceProfile(pendingCloud?.profile ?? parseStoredProfile(null))
    replacePlanner(pendingCloud?.planner ?? parsePlannerState(null))
    setPendingCloud(null)
    setChoiceMode(null)
    setSyncEnabled(true)
    setStatus('ready')
  }, [pendingCloud, replaceProfile, replacePlanner])

  const keepDeviceCopy = useCallback(() => {
    setPendingCloud(null)
    setChoiceMode(null)
    setSyncEnabled(true)
    setStatus('ready')
  }, [])

  const startFresh = useCallback(() => {
    // A deliberate fresh start must clear this account's current device state
    // before the empty/default plan is allowed to sync over any cloud copy.
    replaceProfile(parseStoredProfile(null))
    replacePlanner(parsePlannerState(null))
    setPendingCloud(null)
    setChoiceMode(null)
    setSyncEnabled(true)
    setStatus('ready')
  }, [replaceProfile, replacePlanner])

  const retry = useCallback(() => {
    setErrorMessage('')
    if (errorStage === 'save') {
      setStatus('ready')
      setSaveRetry((value) => value + 1)
    } else {
      setRetryToken((value) => value + 1)
    }
  }, [errorStage])

  return {
    status,
    errorMessage,
    choiceMode,
    importGuestData,
    useCloudBackup,
    keepDeviceCopy,
    startFresh,
    retry,
  }
}
