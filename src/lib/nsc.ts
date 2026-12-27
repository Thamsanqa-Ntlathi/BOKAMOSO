import type { LearnerProfile } from '@/types'
import { getProfileInputIssue } from './aps'

export const NSC_RULE_SOURCES = {
  dbeReport: 'https://www.education.gov.za/Portals/0/Documents/Reports/2025%20NSC%20Examination%20Report.pdf',
  promotionRules: 'https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/PromotionrequirementsforGrade10-12.aspx',
  policy: "https://www.dhet.gov.za/HED%20Policies/Minimum%20Admission%20Requirements%20for%20Higher%20Certificate,%20Diploma%20and%20Bachelor's%20Degree.pdf",
} as const

export type NscPatternStatus = 'pattern-met' | 'review-required' | 'pattern-not-met'
export interface NscCategoryEstimate {
  id: 'nsc' | 'higher-certificate' | 'diploma' | 'bachelor'
  label: string
  status: NscPatternStatus
  reasons: string[]
}

export interface NscPlanOptions {
  /** Explicit language of learning and teaching intended at the institution. Never defaults to English. */
  loitSubject: string
  /** Exact seven-subject NSC package selected by the learner. */
  packageSubjects: string[]
}

export interface NscPlanEstimate {
  validation: 'valid' | 'incomplete' | 'invalid' | 'review-required'
  provisional: boolean
  loitSubject: string
  packageSubjects: string[]
  highestPattern: string
  categories: NscCategoryEstimate[]
  notices: string[]
  sources: typeof NSC_RULE_SOURCES
}

/** Designated 20-credit NSC subjects named in the official minimum-admission policy. */
export const BACHELOR_DESIGNATED_SUBJECTS = new Set([
  'accounting', 'agricultural-sciences', 'business-studies', 'dramatic-arts',
  'economics', 'egd', 'geography', 'history', 'consumer-studies', 'it',
  'life-sciences', 'maths', 'maths-lit', 'music', 'physical-sciences',
  'religion-studies', 'visual-arts',
])
const LANGUAGE_SUBJECT = (subject: string) => subject.endsWith('-hl') || subject.endsWith('-fal')
const MATHS_OPTIONS = new Set(['maths', 'maths-lit', 'tech-maths'])
const languageFamily = (subject: string) => subject.replace(/-(hl|fal)$/, '')

/** Count distinct 20-credit subjects, never counting two levels of the same language twice. */
function countDistinctTwentyCredit(marks: Map<string, number>, predicate: (subject: string) => boolean, minimum: number) {
  const chosen = new Set<string>()
  for (const [subject, mark] of marks) {
    if (subject === 'life-orientation' || subject.startsWith('ap-') || !predicate(subject) || mark < minimum) continue
    const key = LANGUAGE_SUBJECT(subject) ? `lang:${languageFamily(subject)}` : subject
    chosen.add(key)
  }
  return chosen.size
}

export function estimateNscPatterns(profile: LearnerProfile, options: NscPlanOptions): NscPlanEstimate {
  const provisional = profile.grade === '11'
  const base: NscPlanEstimate = {
    validation: 'incomplete',
    provisional,
    loitSubject: options.loitSubject,
    packageSubjects: options.packageSubjects,
    highestPattern: 'Not yet estimated',
    categories: [],
    notices: [
      'This national estimator is separate from university-specific APS/AP/AS scores. Meeting a national pattern never guarantees programme admission.',
      'Final NSC certification, condonation, concessions and SBA evidence are confirmed by the school, DBE and Umalusi — not by this calculator.',
    ],
    sources: NSC_RULE_SOURCES,
  }

  const inputIssue = getProfileInputIssue(profile)
  if (inputIssue) return { ...base, validation: 'invalid', notices: [inputIssue, ...base.notices] }

  const marked = new Map<string, number>()
  for (const row of profile.subjects) if (typeof row.mark === 'number') marked.set(row.subject, row.mark)
  const selected = [...new Set(options.packageSubjects)]
  const packageMarks = new Map<string, number>()
  for (const subject of selected) {
    const mark = marked.get(subject)
    if (mark !== undefined) packageMarks.set(subject, mark)
  }

  const problems: string[] = []
  if (options.packageSubjects.length !== 7 || selected.length !== 7 || packageMarks.size !== 7) {
    problems.push(`Select exactly seven distinct marked subjects for the NSC subject package (${selected.length} currently selected).`)
  }
  if (!options.loitSubject) {
    problems.push('Choose your intended language of learning and teaching (LOIT) explicitly. Bokamoso does not assume English.')
  } else if (!packageMarks.has(options.loitSubject) || !LANGUAGE_SUBJECT(options.loitSubject)) {
    problems.push('The selected LOIT must be a language subject inside your selected seven-subject package.')
  }

  if (selected.includes('ap-maths')) {
    problems.push('Advanced Programme subjects are not part of the statutory seven-subject NSC package.')
  }

  const reviewWarnings: string[] = []
  if (selected.length === 7 && packageMarks.size === 7) {
    if (!packageMarks.has('life-orientation')) reviewWarnings.push('Life Orientation is not in this seven-subject selection. Confirm the NSC curriculum package with your school.')
    if (![...packageMarks.keys()].some((subject) => MATHS_OPTIONS.has(subject))) reviewWarnings.push('No Mathematics, Technical Mathematics or Mathematical Literacy subject is in this package; confirm an approved subject combination.')
    const languages = [...packageMarks.keys()].filter(LANGUAGE_SUBJECT)
    if (languages.length < 2 || !languages.some((subject) => subject.endsWith('-hl'))) reviewWarnings.push('The package should include at least two official languages, with at least one at Home Language level.')
    const mathChoices = [...packageMarks.keys()].filter((subject) => MATHS_OPTIONS.has(subject))
    if (mathChoices.length > 1) reviewWarnings.push('More than one mathematics option is selected; confirm with your school that this is an approved NSC combination.')
    // A single language taken at both HL and FAL cannot count as two separate language subjects.
    const familyCounts = new Map<string, number>()
    for (const subject of languages) familyCounts.set(languageFamily(subject), (familyCounts.get(languageFamily(subject)) ?? 0) + 1)
    if ([...familyCounts.values()].some((count) => count > 1)) reviewWarnings.push('Two levels of the same language appear in this package. Confirm distinct official language subjects with your school.')
  }

  if (problems.length) return { ...base, validation: selected.length === 0 ? 'incomplete' : 'review-required', notices: [...problems, ...base.notices] }
  if (reviewWarnings.length) return { ...base, validation: 'review-required', notices: [...reviewWarnings, ...base.notices] }

  const entries = [...packageMarks.entries()]
  const qualifyingHl = entries.filter(([subject, mark]) => subject.endsWith('-hl') && mark >= 40).sort((a, b) => b[1] - a[1])[0]
  const otherAt40 = qualifyingHl ? entries.filter(([subject]) => subject !== qualifyingHl[0] && packageMarks.get(subject)! >= 40).length : 0
  const atLeast30 = entries.filter(([, mark]) => mark >= 30).length
  const basicReasons: string[] = []
  if (!qualifyingHl) basicReasons.push('No official-language Home Language result reaches 40%.')
  if (otherAt40 < 2) basicReasons.push(`Only ${otherAt40} additional subject(s) reach 40%; the NSC pattern needs 40% in three subjects including a Home Language.`)
  if (atLeast30 < 6) basicReasons.push(`Only ${atLeast30} of seven subjects reach 30%; at least six must reach 30%.`)

  // DBE rule: 40% in 3 subjects (incl. official HL) and 30% in 3 other subjects,
  // which permits at most ONE subject below 30% only where SBA was submitted for it.
  // Separately, Grade 12 condonation can cover a max 2% shortfall (28% to <30%) in at
  // most one subject where it allows the learner to obtain the NSC. Neither SBA
  // submission nor official condonation can be verified from percentages alone.
  const belowThirty = entries.filter(([, mark]) => mark < 30)
  const oneSubjectBelow30 = atLeast30 === 6 && belowThirty.length === 1
  const inTwoPercentWindow = !provisional && oneSubjectBelow30 && belowThirty[0][1] >= 28

  const nscStatus: NscPatternStatus = basicReasons.length
    ? 'pattern-not-met'
    : oneSubjectBelow30
      ? 'review-required'
      : 'pattern-met'
  const sbaReason = inTwoPercentWindow
    ? `One subject is ${belowThirty[0][1]}%. It sits inside the 2% condonation window (28% to under 30%) for a final Grade 12 NSC examination, and the DBE also requires SBA to have been submitted for any failed subject. Bokamoso cannot verify SBA evidence or official condonation.`
    : `One subject is below 30% (${belowThirty[0]?.[1]}%). Under the DBE pattern, one failed subject requires its SBA component to have been submitted${provisional ? ' and Grade 11 progression is confirmed by your school' : ''}; Bokamoso cannot verify SBA records.`
  const nscNotes = nscStatus === 'pattern-met'
    ? ['The marks fit the basic NSC pattern: 40% in three subjects including a Home Language and at least 30% in the other three. SBA completion and official Umalusi certification are still required.']
    : nscStatus === 'review-required'
      ? [sbaReason]
      : basicReasons

  const nsc: NscCategoryEstimate = { id: 'nsc', label: 'National Senior Certificate', status: nscStatus, reasons: nscNotes }
  const loitMark = packageMarks.get(options.loitSubject)!
  const category = (
    id: NscCategoryEstimate['id'],
    label: string,
    checks: Array<{ ok: boolean; message: string }>,
    dependsOnNsc = true,
  ): NscCategoryEstimate => {
    const failed = checks.filter((check) => !check.ok).map((check) => check.message)
    const blockedByNsc = dependsOnNsc && nscStatus !== 'pattern-met'
    return {
      id,
      label,
      status: failed.length || blockedByNsc ? 'pattern-not-met' : nscStatus === 'review-required' ? 'review-required' : 'pattern-met',
      reasons: failed.length
        ? failed
        : nscStatus === 'review-required'
          ? nsc.reasons
          : [`Meets the national mark pattern for ${label}. Institutional subject minima, APS, selection tests and available spaces still apply.`],
    }
  }

  const higherCertificate = category('higher-certificate', 'Higher Certificate', [
    { ok: loitMark >= 30, message: `LOIT (${options.loitSubject.replaceAll('-', ' ')}) is ${loitMark}%; Higher Certificate entry requires at least 30% in the institution's language of learning and teaching.` },
  ])
  const diploma40 = countDistinctTwentyCredit(packageMarks, () => true, 40)
  const diploma = category('diploma', 'Diploma', [
    { ok: loitMark >= 30, message: `LOIT is ${loitMark}%; Diploma entry requires at least 30% in the institution's LOIT.` },
    { ok: diploma40 >= 4, message: `Only ${diploma40} distinct non-Life-Orientation 20-credit subject(s) reach 40%; Diploma entry requires four.` },
  ])
  const bachelor50 = countDistinctTwentyCredit(packageMarks, (subject) => (LANGUAGE_SUBJECT(subject) || BACHELOR_DESIGNATED_SUBJECTS.has(subject)), 50)
  const bachelor = category('bachelor', 'Bachelor’s Degree', [
    { ok: loitMark >= 30, message: `LOIT is ${loitMark}%; Bachelor's entry requires at least 30% in the institution's LOIT (and universities may set higher language thresholds).` },
    { ok: bachelor50 >= 4, message: `Only ${bachelor50} designated 20-credit subject(s) reach 50%; Bachelor's admission requires four designated subjects at 50% or higher (Life Orientation excluded).` },
  ])

  const categories = [nsc, higherCertificate, diploma, bachelor]
  const highest = categories.slice(1).filter((item) => item.status === 'pattern-met').pop()?.label
    ?? (nsc.status === 'pattern-met' ? nsc.label : 'Review / not yet met')
  return {
    ...base,
    validation: 'valid',
    highestPattern: `${provisional ? 'Provisional Grade 11 pattern: ' : ''}${highest}`,
    categories,
    notices: [
      ...(provisional ? ['Provisional school performance: these are Grade 11 marks, not final NSC results or a Umalusi certificate.'] : []),
      ...reviewWarnings,
      ...base.notices,
    ],
  }
}
