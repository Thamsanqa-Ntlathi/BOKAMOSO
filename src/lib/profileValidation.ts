import { ENGLISH, LANGUAGES, MATHS_ANY, SUBJECTS } from '../data/subjects.ts'
import type { ApsMethod, University } from '../types'

export type ApsReadiness = 'ready' | 'incomplete' | 'invalid' | 'unverified' | 'review-required'

export interface ProfileValidation {
  valid: boolean
  errors: string[]
  completedSubjects: string[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Runtime validation is deliberately repeated at calculation boundaries.
 * TypeScript types do not protect localStorage, browser devtools, or stale data.
 */
export function validateProfile(input: unknown): ProfileValidation {
  const errors: string[] = []
  const completedSubjects: string[] = []

  if (!isRecord(input)) {
    return { valid: false, errors: ['Learner profile is not a valid object.'], completedSubjects }
  }

  if (!Array.isArray(input.subjects)) {
    return { valid: false, errors: ['Subject marks are missing or invalid.'], completedSubjects }
  }

  if (input.grade !== '11' && input.grade !== '12' && input.grade !== 'matriculated') {
    errors.push('Choose a valid grade or results type.')
  }
  if (typeof input.admissionYear !== 'string' || !/^\d{4}$/.test(input.admissionYear)) {
    errors.push('Choose a valid four-digit intended intake year.')
  }
  if (typeof input.name !== 'string' || typeof input.province !== 'string') {
    errors.push('Learner details are invalid. Please review your profile.')
  }
  if (!Array.isArray(input.interests) || input.interests.some((item) => typeof item !== 'string')) {
    errors.push('Your interests list is invalid. Please review your profile.')
  }

  const seen = new Set<string>()
  for (const [index, row] of input.subjects.entries()) {
    if (!isRecord(row) || typeof row.subject !== 'string') {
      errors.push(`Subject entry ${index + 1} is invalid. Choose a subject again.`)
      continue
    }

    const subject = row.subject
    if (!SUBJECTS.some((item) => item.key === subject)) {
      errors.push(`Subject entry ${index + 1} is not recognized. Choose a CAPS subject from the list.`)
      continue
    }
    if (seen.has(subject)) {
      errors.push(`${SUBJECTS.find((item) => item.key === subject)?.label ?? subject} appears more than once.`)
      continue
    }
    seen.add(subject)

    if (row.mark === '') continue
    if (typeof row.mark !== 'number' || !Number.isFinite(row.mark) || row.mark < 0 || row.mark > 100) {
      errors.push(`${SUBJECTS.find((item) => item.key === subject)?.label ?? subject} must be a number from 0 to 100.`)
      continue
    }
    completedSubjects.push(subject)
  }

  return { valid: errors.length === 0, errors, completedSubjects }
}

const hasOneOf = (subjects: string[], options: string[]) =>
  subjects.some((subject) => options.includes(subject))

/** Evidence is usable only when it is secure and matches the requested intake. */
export function hasVerifiedSourceForYear(
  status: string | undefined,
  sourceYear: string | undefined,
  sourceUrl: string | undefined,
  intakeYear: unknown,
): boolean {
  if (status !== 'verified' || !sourceYear || sourceYear !== intakeYear || !sourceUrl) return false
  try {
    return new URL(sourceUrl).protocol === 'https:'
  } catch {
    return false
  }
}

/** Check the input minimum implied by the currently configured calculation. */
export function getApsReadiness(uni: University, profile: unknown): {
  status: ApsReadiness
  messages: string[]
} {
  const validation = validateProfile(profile)
  if (!validation.valid) return { status: 'invalid', messages: validation.errors }

  const marked = validation.completedSubjects
  const nonLifeOrientation = marked.filter((subject) => subject !== 'life-orientation')
  const englishPresent = hasOneOf(marked, ENGLISH)
  const mathsPresent = hasOneOf(marked, MATHS_ANY)
  let requiredCount = 6
  let eligibleCount = nonLifeOrientation.length

  switch (uni.method as ApsMethod) {
    case 'uct':
      eligibleCount = marked.filter((subject) => subject !== 'life-orientation' && !subject.startsWith('ap-')).length
      break
    case 'maties':
      break
    case 'wits':
    case 'uwc':
      requiredCount = 7
      eligibleCount = marked.length
      break
    case 'up':
      eligibleCount = marked.filter((subject) => subject !== 'life-orientation' && !subject.startsWith('ap-')).length
      break
    case 'standard7':
    case 'standard8':
      break
    case 'pending':
      return {
        status: 'unverified',
        messages: ['This institution’s APS method has not been verified. No score or eligibility decision is shown.'],
      }
  }

  const missing: string[] = []
  if (eligibleCount < requiredCount) {
    missing.push(`Enter at least ${requiredCount} marked subjects for this calculation; ${eligibleCount} currently count.`)
  }

  if (['uct', 'wits', 'uwc', 'standard7', 'standard8'].includes(uni.method) && !englishPresent) {
    missing.push('Enter an English Home Language or First Additional Language mark.')
  }
  if (uni.method === 'wits' && !marked.includes('maths')) {
    // Wits gives Mathematics an additional APS weighting, but which subjects
    // must occupy the seven APS slots depends on the selected faculty/programme.
    // The final outcome remains review-required until that course-aware selection exists.
    missing.push('Enter Mathematics if it is one of your programme’s required subjects.')
  }
  if (uni.method === 'uwc' && !mathsPresent) {
    missing.push('Enter Mathematics or Mathematical Literacy for the UWC points profile.')
  }
  if (uni.method === 'uwc' && !hasOneOf(marked, LANGUAGES.filter((subject) => !ENGLISH.includes(subject)))) {
    missing.push('Enter an additional language result for the UWC points profile.')
  }
  if (uni.method === 'uwc' && !marked.includes('life-orientation')) {
    missing.push('Enter your Life Orientation result for the UWC points profile.')
  }
  if (['standard7', 'standard8'].includes(uni.method) && !mathsPresent) {
    missing.push('Enter Mathematics or Mathematical Literacy.')
  }
  if (uni.method === 'maties' && !hasOneOf(marked, LANGUAGES)) {
    missing.push('Enter a language mark for this configured method.')
  }

  if (missing.length > 0) return { status: 'incomplete', messages: missing }

  if ((uni.method === 'wits' || uni.method === 'uwc') && marked.length !== 7) {
    return {
      status: 'review-required',
      messages: ['This configured method expects exactly seven subject results. Check the subject list before calculating.'],
    }
  }

  if (uni.method === 'uct') {
    return {
      status: 'review-required',
      messages: [
        'UCT 2027 requires English and each programme-required subject to occupy APS slots. Faculty Points Scores also differ: Health Sciences adds NBT scores, while Science weights Mathematics and Physical Sciences. BOKAMOSO does not yet calculate these programme-specific variations, so it will not show a single institution-wide UCT score.',
      ],
    }
  }

  if (uni.method === 'wits') {
    return {
      status: 'review-required',
      messages: [
        'Wits selects the best seven subjects including Life Orientation, but required faculty-specific subjects must also be included. BOKAMOSO does not yet choose APS slots using each course’s compulsory subjects, so no numeric Wits score is shown.',
      ],
    }
  }

  // Existing formulas do not yet carry an institution source, intake year, and
  // programme-level verification record. Do not turn an estimate into admission advice.
  const admissionYear = (profile as Record<string, unknown>).admissionYear
  if (!hasVerifiedSourceForYear(
    uni.verificationStatus,
    uni.verificationYear,
    uni.verificationSource,
    admissionYear,
  )) {
    return {
      status: 'review-required',
      messages: [
        `The APS formula has not been verified against a dated official source for the ${String(admissionYear)} intake. No eligibility decision is shown.`,
      ],
    }
  }

  return { status: 'ready', messages: [] }
}
