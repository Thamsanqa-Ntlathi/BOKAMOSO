export interface SubjectMark {
  /** Canonical subject key from SUBJECTS */
  subject: string
  /** Percentage 0–100 */
  mark: number | ''
}

export type SchoolLanguage = 'afrikaans' | 'english' | 'isindebele' | 'isixhosa' | 'isizulu' | 'sepedi' | 'sesotho' | 'setswana' | 'siswati' | 'tshivenda' | 'itsonga'

export interface LearnerProfile {
  name: string
  grade: '11' | '12' | 'matriculated'
  /** Home/school language used as the language of learning and teaching (LoLT). */
  languageOfLearning: SchoolLanguage | ''
  province: string
  interests: string[]
  subjects: SubjectMark[]
}

export type ApsMethod = 'standard7' | 'standard8' | 'wits' | 'uwc' | 'uct' | 'uj' | 'nwu' | 'ukzn' | 'unisa' | 'univen' | 'dut' | 'tut' | 'wsu' | 'maties' | 'pending'

export interface University {
  id: string
  name: string
  short: string
  city: string
  province: string
  method: ApsMethod
  /** Short plain-language explanation of how this university counts APS */
  methodNote: string
  /** Human-readable scale label, e.g. "out of 42" */
  scaleLabel: string
  max: number
  website: string
  /** Rough competitiveness hint shown on the picker card */
  vibe: string
}

export interface SubjectRequirement {
  /** Matches one or more canonical subject keys */
  anyOf: string[]
  /** Minimum percentage required when all alternatives share one threshold */
  min: number
  /** Optional per-subject thresholds when alternatives have different minimums. */
  minBySubject?: Record<string, number>
  label: string
}

export interface Course {
  id: string
  uni: string
  name: string
  faculty: string
  /** Minimum APS in that university's own scale */
  minAps: number
  requirements: SubjectRequirement[]
  careers: string[]
  note?: string
  /** Additional selection criteria the app cannot calculate (NBTs, portfolios, interviews, etc.). */
  additionalChecks?: string[]
  /** A non-degree pathway (diploma/extended) shown as an alternative route */
  pathway?: boolean
}

export interface CountedSubject {
  subject: string
  mark: number
  points: number
}

export interface ApsResult {
  uni: University
  /** False when compulsory subject slots or the full APS subject count are missing. */
  complete: boolean
  total: number
  max: number
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
  /** Published mandatory APS eligibility gates that the entered marks do not meet. */
  eligibilityIssues: string[]
}

export type MatchStatus = 'qualify' | 'close' | 'review' | 'miss'

export interface CourseMatch {
  course: Course
  aps: ApsResult
  status: MatchStatus
  /** Why the learner misses / nearly misses, e.g. "Mathematics 55% vs 70% needed" */
  gaps: string[]
  /** How many APS points short (in that uni's scale), 0 if met */
  apsShort: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  chips?: string[]
}

export interface TvetCollege { name: string; province: string }
