import type { Course, LearnerProfile } from '@/types'
import { COURSES } from '@/data/active-courses'
import { UNIVERSITIES, UNIVERSITY_MAP } from '@/data/universities'
import { getApplicationDeadlineStatus, getCalendarEventStatus } from './deadlines'
import { hasPublishedApsFloor } from './matching'

export interface PlannerCalendarItem {
  id: string
  institution: string
  universityId?: string
  title: string
  programme?: string
  category: 'application' | 'registration' | 'academic-calendar'
  date: string
  endDate?: string
  academicYear: number | 'not stated'
  sourceUrl: string
  status: string
  statusLabel: string
}

export function buildApplicationCalendar(referenceDate = new Date()): PlannerCalendarItem[] {
  const items: PlannerCalendarItem[] = []
  for (const course of COURSES) {
    if (!course.applicationDeadline) continue
    const uni = UNIVERSITY_MAP[course.uni]
    const status = getApplicationDeadlineStatus(course.applicationDeadline, referenceDate)
    items.push({
      id: `programme-${course.id}`,
      institution: uni?.name ?? course.uni,
      universityId: course.uni,
      title: `Published application closing date — ${course.name}`,
      programme: course.name,
      category: 'application',
      date: course.applicationDeadline,
      academicYear: course.sourceYear ?? (Number(course.applicationDeadline.slice(0, 4)) || 'not stated'),
      sourceUrl: course.programmeSourceUrl ?? uni?.website ?? 'https://www.cao.ac.za/',
      status,
      statusLabel: status === 'passed' ? 'Published date has passed — check official extension/reopening notices' : status === 'today' ? 'Published closing date is today — confirm with institution' : status === 'upcoming' ? 'Future published closing date — does not prove applications are open' : 'Date requires verification',
    })
  }
  for (const uni of UNIVERSITIES) {
    for (const event of uni.planningNotice?.events ?? []) {
      const status = getCalendarEventStatus(event.startDate, event.endDate, referenceDate)
      const registration = /registr/i.test(event.title)
      items.push({
        id: `calendar-${uni.id}-${event.id}`,
        institution: uni.name,
        universityId: uni.id,
        title: event.title,
        category: registration ? 'registration' : 'academic-calendar',
        date: event.startDate,
        endDate: event.endDate,
        academicYear: uni.planningNotice?.sourceYear ?? 'not stated',
        sourceUrl: uni.planningNotice?.sourceUrl ?? uni.website,
        status,
        statusLabel: status === 'passed' ? 'Past calendar milestone' : registration ? 'Registration milestone — never proof of admission or open applications' : 'Institutional calendar milestone — not an application opening',
      })
    }
  }
  return items.sort((a, b) => a.date.localeCompare(b.date))
}

export function buildPersonalNextSteps(profile: LearnerProfile, savedProgrammes: Course[]): string[] {
  const marked = profile.subjects.filter((row) => typeof row.mark === 'number').length
  const steps: string[] = []
  if (marked < 6) steps.push(`Enter more subject results (${marked} marked so far). A complete profile reduces false “miss” or “qualify” signals; keep all seven NSC subjects for national endorsement estimates.`)
  if (profile.interests.length === 0) steps.push('Choose two or three interests in Career Explorer to generate career and qualification pathways suited to you.')
  const hasPendingSelection = savedProgrammes.some((course) => UNIVERSITY_MAP[course.uni]?.method === 'pending' || course.scoreType === 'not-calculated')
  if (savedProgrammes.some((course) => UNIVERSITY_MAP[course.uni]?.method !== 'pending') && profile.grade !== '11') {
    steps.push('Open saved course cards and review counted versus excluded subjects, subject-level minimums and any review notes before applying.')
  }
  if (hasPendingSelection) steps.push('One or more saved options use an unscored/non-APS route. Contact the institution admissions office with the programme code and official requirement link.')
  if (savedProgrammes.length === 0) steps.push('Save two to five programmes from Results or Planner to compare subject requirements, campuses, deadlines and source years side by side.')
  steps.push('Prepare certified ID and latest/final school results, then verify exact document lists, application fees and official closing dates on each institution’s application portal.')
  steps.push('If you need funding, check NSFAS eligibility and the current NSFAS cycle separately from each college/university application — one application is not an application for the other.')
  return steps
}

export function formatProgrammeThreshold(course: Course): string {
  const uni = UNIVERSITY_MAP[course.uni]
  if (course.scoreType === 'not-calculated') return course.thresholdDescription ?? 'Separate / non-APS selection method'
  if (!hasPublishedApsFloor(course)) return course.thresholdDescription || 'No numeric APS total stated — manual review'
  if (uni?.method === 'pending') return course.thresholdDescription ?? `Published minimum reference APS ${course.minAps} (not scored)`
  return `Published minimum APS ${course.minAps}${course.maxAps !== undefined ? `–${course.maxAps}` : ''}`
}

export function buildPlannerSummaryText(
  profile: LearnerProfile,
  savedProgrammes: Course[],
  context: { universityNames: string[]; tvetCollegeNames: string[]; tvetOfferingTitles: string[] },
  includeMarks = false,
): string {
  const lines = [
    'BOKAMOSO — PLANNING SUMMARY (NOT AN ADMISSION OFFER)',
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    `Grade/status: ${profile.grade === 'matriculated' ? 'Already matriculated' : `Grade ${profile.grade}`}`,
    'Note: Mark patterns and published minimums are planning information only. Always confirm with the official institution.',
    '',
    'SAVED UNIVERSITY PROGRAMMES:',
    ...(savedProgrammes.length ? savedProgrammes.map((course) => {
      const uni = UNIVERSITY_MAP[course.uni]
      return `- ${course.name} (${uni?.name ?? course.uni}${course.programmeCode ? `, code ${course.programmeCode}` : ''}) — ${formatProgrammeThreshold(course)}. Source: ${course.programmeSourceUrl ?? uni?.website}`
    }) : ['- None saved']),
    '',
    `SAVED UNIVERSITIES: ${context.universityNames.join(', ') || 'None'}`,
    `SAVED TVET COLLEGES: ${context.tvetCollegeNames.join(', ') || 'None'}`,
    'SAVED TVET LISTINGS:', ...(context.tvetOfferingTitles.length ? context.tvetOfferingTitles.map((title) => `- ${title}`) : ['- None']),
  ]
  if (includeMarks) {
    lines.push('', 'OPTIONAL MARKS INCLUDED AT LEARNER REQUEST:', ...profile.subjects.map((row) => `- ${row.subject}: ${row.mark === '' ? 'not entered' : `${row.mark}%`}`))
  } else {
    lines.push('', 'Privacy: individual subject marks are omitted from this summary by default.')
  }
  return lines.join('\n')
}

export function qualificationTypeLabel(course: Course): string {
  const title = course.name.toLowerCase()
  if (title.includes('higher certificate')) return 'Higher Certificate'
  if (/\bdiploma\b/.test(title)) return course.pathway ? 'Diploma / alternative or extended curriculum route (confirm exact qualification label)' : 'Diploma'
  if (/\bbachelor\b|\bbcom\b|\bbsc\b|\bllb\b|\bmbchb\b/.test(title) || title.startsWith('ba ')) return course.pathway ? 'Extended / alternative degree route' : 'Bachelor’s degree'
  return 'Qualification type not explicit in title — verify prospectus'
}
