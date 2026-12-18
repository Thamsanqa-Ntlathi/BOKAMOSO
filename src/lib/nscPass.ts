import type { LearnerProfile } from '../types/index.ts'
import { validateProfile } from './profileValidation.ts'

export interface NscPassEstimate {
  type: string
  aps: number
  qualifies: boolean
  detail: string
  /** Official DBE explanation of the national NSC certification threshold. */
  sourceUrl: string
}

const NSC_SOURCE_URL = 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx'

const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/**
 * Estimate the national NSC certificate pattern only.
 *
 * The basic NSC pass rule is distinct from Higher Certificate, Diploma and
 * Bachelor's admission. The DBE requires 40% in three subjects (including an
 * official-language Home Language) and 30% in three other subjects, subject
 * to the SBA requirement for any failed subject. This tool cannot verify SBA
 * evidence, condonation, concessions, or the final Umalusi certificate.
 */
export function matricPassType(profile: LearnerProfile): NscPassEstimate {
  const validation = validateProfile(profile)
  if (!validation.valid) {
    return {
      type: 'Check your marks',
      aps: 0,
      qualifies: false,
      detail: validation.errors.join(' '),
      sourceUrl: NSC_SOURCE_URL,
    }
  }

  const enteredMarks = profile.subjects.filter(
    (row): row is { subject: string; mark: number } => typeof row.mark === 'number',
  )
  const homeLanguages = enteredMarks.filter((mark) => mark.subject.endsWith('-hl'))
  if (enteredMarks.length !== 7) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'Enter all 7 NSC subject results. The national certificate pattern is based on the approved seven-subject package; this estimate cannot infer missing subjects.',
      sourceUrl: NSC_SOURCE_URL,
    }
  }
  if (homeLanguages.length === 0) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'Identify at least one official-language subject taken at Home Language level before checking the NSC certificate pattern. Learners may offer more than one Home Language.',
      sourceUrl: NSC_SOURCE_URL,
    }
  }

  const aps6 = [...enteredMarks]
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((sum, mark) => sum + band7(mark.mark), 0)

  // The NSC rules require at least one official-language Home Language at 40%.
  // A learner may offer more than one Home Language, so test every eligible HL
  // rather than assuming the first language row is the one that meets the rule.
  const qualifyingHomeLanguage = homeLanguages.find((mark) => mark.mark >= 40)
  const otherSubjects = qualifyingHomeLanguage
    ? enteredMarks.filter((mark) => mark !== qualifyingHomeLanguage)
    : []
  const otherAt40 = otherSubjects.filter((mark) => mark.mark >= 40).length
  const allAtLeast30 = enteredMarks.filter((mark) => mark.mark >= 30).length
  const threeAt40IncludingHomeLanguage = Boolean(qualifyingHomeLanguage) && otherAt40 >= 2
  const atLeastSixSubjectsPassed = allAtLeast30 >= 6

  if (!threeAt40IncludingHomeLanguage || !atLeastSixSubjectsPassed) {
    return {
      type: 'Not yet meeting NSC pass pattern',
      aps: aps6,
      qualifies: false,
      detail: 'The marks entered do not currently show 40% in the Home Language and two other subjects, with at least six of the seven subjects at 30% or higher. This is an estimate only; confirm the current DBE rules, any applicable condonation or concession, and the final result with your school.',
      sourceUrl: NSC_SOURCE_URL,
    }
  }

  if (allAtLeast30 < 7) {
    return {
      type: 'Review SBA evidence',
      aps: aps6,
      qualifies: false,
      detail: 'The mark pattern is close to the NSC certificate requirement, but one subject is below 30%. The DBE rule requires the SBA component to be submitted for a failed subject. BOKAMOSO cannot verify SBA evidence, condonation or concessions, so it will not confirm a pass from marks alone.',
      sourceUrl: NSC_SOURCE_URL,
    }
  }

  return {
    type: 'NSC pass pattern met',
    aps: aps6,
    qualifies: true,
    detail: 'Estimated NSC certificate pattern met: at least 40% in the Home Language and two other subjects, and at least 30% in three other subjects. This does not establish Higher Certificate, Diploma or Bachelor admission. Those categories have additional subject and institution language-of-learning requirements. The final NSC certificate is issued after official assessment and SBA checks.',
    sourceUrl: NSC_SOURCE_URL,
  }
}
