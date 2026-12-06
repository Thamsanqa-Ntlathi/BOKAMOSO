import { useCallback, useEffect, useState } from 'react'
import type { ApplicationDraft } from '@/types'

const KEY = 'bokamoso-application-drafts-v1'
const LEARNER_KEY = 'bokamoso-local-learner-id-v1'

function loadDrafts(): ApplicationDraft[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed as ApplicationDraft[] : []
  } catch {
    return []
  }
}

function getLocalLearnerId(): string {
  try {
    const existing = localStorage.getItem(LEARNER_KEY)
    if (existing) return existing
    const id = globalThis.crypto?.randomUUID?.() ?? `local-learner-${Date.now()}`
    localStorage.setItem(LEARNER_KEY, id)
    return id
  } catch {
    return 'local-learner-session'
  }
}

/** Stores application-preparation metadata locally. It never stores document contents. */
export function useApplicationDrafts() {
  const [drafts, setDrafts] = useState<ApplicationDraft[]>(loadDrafts)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(drafts))
    } catch {
      /* Drafts remain available in memory when storage is unavailable. */
    }
  }, [drafts])

  const createDraft = useCallback((institutionId: string, programmeId: string, academicYear: number) => {
    const now = new Date().toISOString()
    const draft: ApplicationDraft = {
      id: globalThis.crypto?.randomUUID?.() ?? `draft-${Date.now()}`,
      learnerId: getLocalLearnerId(),
      institutionId,
      programmeId,
      academicYear,
      version: 1,
      fields: {},
      requiredFields: [],
      documents: [],
      requiredDocumentTypes: [],
      createdAt: now,
      updatedAt: now,
    }
    setDrafts((current) => current.some((item) =>
      item.institutionId === institutionId && item.programmeId === programmeId && item.academicYear === academicYear
    ) ? current : [...current, draft])
    return draft
  }, [])

  const updateDraft = useCallback((draftId: string, changes: Partial<Pick<ApplicationDraft, 'fields'>>) => {
    setDrafts((current) => current.map((draft) => {
      if (draft.id !== draftId) return draft
      return {
        ...draft,
        ...changes,
        version: draft.version + 1,
        updatedAt: new Date().toISOString(),
      }
    }))
  }, [])

  const removeDraft = useCallback((draftId: string) => {
    setDrafts((current) => current.filter((draft) => draft.id !== draftId))
  }, [])

  return { drafts, createDraft, updateDraft, removeDraft }
}
