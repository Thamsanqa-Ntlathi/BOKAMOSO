export type ApplicationDeadlineStatus = 'passed' | 'today' | 'upcoming' | 'invalid'

/**
 * Compare a published ISO calendar deadline with the learner's local calendar
 * date. This describes only the stored date; it does not prove that applications
 * are open, closed, extended or still have available places.
 */
export function getApplicationDeadlineStatus(
  deadline: string,
  now: Date = new Date(),
): ApplicationDeadlineStatus {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline)
  if (!match) return 'invalid'

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const deadlineUtc = Date.UTC(year, month - 1, day)
  const validated = new Date(deadlineUtc)

  if (
    validated.getUTCFullYear() !== year ||
    validated.getUTCMonth() !== month - 1 ||
    validated.getUTCDate() !== day
  ) return 'invalid'

  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  if (deadlineUtc < todayUtc) return 'passed'
  if (deadlineUtc > todayUtc) return 'upcoming'
  return 'today'
}
