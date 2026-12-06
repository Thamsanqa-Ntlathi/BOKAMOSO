import { useCallback, useEffect, useState } from 'react'

const KEY = 'bokamoso-application-shortlist-v1'

function loadShortlist(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

/** Stores only selected programme IDs; no identity documents or sensitive learner data. */
export function useApplicationShortlist() {
  const [programmeIds, setProgrammeIds] = useState<string[]>(loadShortlist)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(programmeIds))
    } catch {
      /* The shortlist remains available in memory if browser storage is unavailable. */
    }
  }, [programmeIds])

  const toggleProgramme = useCallback((programmeId: string) => {
    setProgrammeIds((current) =>
      current.includes(programmeId)
        ? current.filter((id) => id !== programmeId)
        : [...current, programmeId],
    )
  }, [])

  const removeProgramme = useCallback((programmeId: string) => {
    setProgrammeIds((current) => current.filter((id) => id !== programmeId))
  }, [])

  return { programmeIds, toggleProgramme, removeProgramme }
}
