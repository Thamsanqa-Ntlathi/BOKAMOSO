export type CalendarEventStatus = 'passed' | 'today' | 'upcoming' | 'ongoing' | 'invalid'
export type ApplicationDeadlineStatus = Exclude<CalendarEventStatus, 'ongoing'>

function parseIsoCalendarDate(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const dateUtc = Date.UTC(year, month - 1, day)
  const validated = new Date(dateUtc)

  if (
    validated.getUTCFullYear() !== year ||
    validated.getUTCMonth() !== month - 1 ||
    validated.getUTCDate() !== day
  ) return null

  return dateUtc
}

/**
 * Compare a published institutional-calendar date or date range with the
 * learner's local calendar day. "Passed" describes only the published dates;
 * it does not confirm that an event happened or that applications are closed.
 */
export function getCalendarEventStatus(
  startDate: string,
  endDate?: string,
  now: Date = new Date(),
): CalendarEventStatus {
  const startUtc = parseIsoCalendarDate(startDate)
  const endUtc = endDate === undefined ? startUtc : parseIsoCalendarDate(endDate)
  if (startUtc === null || endUtc === null || endUtc < startUtc) return 'invalid'

  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  if (todayUtc < startUtc) return 'upcoming'
  if (todayUtc > endUtc) return 'passed'
  return startUtc === endUtc ? 'today' : 'ongoing'
}

/**
 * Compare a published ISO application deadline with the learner's local
 * calendar date. This describes only the stored date; it does not prove that
 * applications are open, closed, extended or still have available places.
 */
export function getApplicationDeadlineStatus(
  deadline: string,
  now: Date = new Date(),
): ApplicationDeadlineStatus {
  const status = getCalendarEventStatus(deadline, undefined, now)
  return status === 'ongoing' ? 'today' : status
}
