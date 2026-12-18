import type { LearnerProfile } from '../types/index.ts'
import { validateProfile } from './profileValidation.ts'

export interface NscPassEstimate {
  type: string
  aps: number
  qualifies: boolean
  detail: string
}

const isLifeOrientation = (subject: string) => subject === 'life-orientation'
const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/**
 * Estimate the national NSC certificate subject pattern only.
 * Higher-education access also depends on each institution's language-of-learning
 * rule and programme requirements, so English is never assumed to be the LoLT.
 */
export function matricPassType(profile: LearnerProfile): NscPassEstimate {
  const validation = validateProfile(profile)
  if (!validation.valid) {
    return {
      type: 'Check your marks',
      aps: 0,
      qualifies: false,
      detail: validation.errors.join(' '),
    }
  }

  const enteredMarks = profile.subjects.filter(
    (row): row is { subject: string; mark: number } => typeof row.mark === 'number',
  )
  const homeLanguages = enteredMarks.filter((mark) => mark.subject.endsWith('-hl'))
  if (enteredMarks.length > 7) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'More than seven subject marks are entered. Confirm the official seven-subject NSC package before estimating a pass level; no estimate is shown.',
    }
  }
  if (homeLanguages.length > 1) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'More than one Home Language subject is entered. Choose the Home Language used for your NSC pass pattern before estimating access.',
    }
  }

  const pool = enteredMarks.filter((mark) => !isLifeOrientation(mark.subject))
  const aps6 = [...pool]
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((sum, mark) => sum + band7(mark.mark), 0)

  if (enteredMarks.length < 7) {
    return {
      type: '7 subjects needed',
      aps: aps6,
      qualifies: false,
      detail: `Enter all 7 subject results to estimate your NSC pass level. You have entered ${enteredMarks.length} of 7. A zero is a valid mark; leave a field blank only when you have not entered that result.`,
    }
  }

  const homeLanguage = homeLanguages[0]
  const otherSubjects = enteredMarks.filter(
    (mark) => !isLifeOrientation(mark.subject) && mark !== homeLanguage,
  )
  const homeLanguageOk = (homeLanguage?.mark ?? 0) >= 40
  const atLeastSix = enteredMarks.filter((mark) => mark.mark >= 30).length >= 6
  const otherAt40 = otherSubjects.filter((mark) => mark.mark >= 40).length
  const otherAt30 = otherSubjects.filter((mark) => mark.mark >= 30).length

  const qualifies = homeLanguageOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix
  let type = 'Not yet meeting NSC pass criteria'
  let detail = 'The entered marks do not currently meet the estimated NSC certificate subject pattern. Check every subject result and the official rules.'

  if (qualifies) {
    type = 'NSC pass-pattern met'
    detail = 'Estimated NSC certificate pattern: at least 40% in a Home Language, at least 40% in two other subjects, at least 30% in three other subjects, and at least 6 of 7 subjects at 30% or higher. This is not a Higher Certificate, Diploma or Bachelor admission decision. Each institution may also require a minimum in its own language of learning and teaching and programme-specific subjects.'
  }

  if (!homeLanguage) {
    detail += ' Add or identify the subject you took at Home Language level; the app cannot infer it from a First Additional Language result.'
  } else if (!homeLanguageOk) {
    detail += ' Your Home Language mark is below 40%.'
  }

  return { type, aps: aps6, qualifies, detail }
}
