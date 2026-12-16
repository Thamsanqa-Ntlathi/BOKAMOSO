export interface SubjectMark {
  /** Canonical subject key from SUBJECTS */
  subject: string
  /** Percentage 0–100 */
  mark: number | ''
}

export interface LearnerProfile {
  name: string
  grade: '11' | '12' | 'matriculated'
  province: string
  interests: string[]
  subjects: SubjectMark[]
}

export type ApsMethod = 'standard7' | 'standard8' | 'top6Standard7' | 'top6Standard8' | 'wits' | 'uwc' | 'uct' | 'maties' | 'wsu' | 'ufs' | 'tut' | 'univen' | 'rhodes' | 'ump' | 'cut' | 'ufh' | 'nmu' | 'cputBest6' | 'cputMathScience' | 'cputMathAccounting' | 'pending'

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
  /** Official source supporting the APS formula; only set when the exact formula is documented. */
  apsSourceUrl?: string
  apsSourceLabel?: string
  /** Date the current formula was checked (YYYY-MM-DD). */
  apsVerifiedOn?: string
}

export interface SubjectRequirement {
  /** Matches one or more canonical subject keys */
  anyOf: string[]
  /** Minimum percentage required */
  min: number
  label: string
  /** Optional per-subject thresholds when alternatives have different minimums. */
  minBySubject?: Record<string, number>
}

export interface Course {
  id: string
  uni: string
  name: string
  faculty: string
  /** Minimum APS in that university's own scale */
  minAps: number
  /** Optional APS threshold differences for alternative subject routes (keyed by canonical subject). */
  minApsBySubject?: Record<string, number>
  requirements: SubjectRequirement[]
  /** Extra distinct subjects required when a prospectus says 'one other subject' or gives a group total. */
  additionalSubjectRequirements?: { count: number; min?: number; minTotalPoints?: number; includeSubjects?: string[]; excludeSubjects?: string[]; label: string }[]
  careers: string[]
  note?: string
  /** A non-degree pathway (diploma/extended) shown as an alternative route */
  pathway?: boolean
  /** Some universities use different APS formulas for different programmes. */
  apsMethodOverride?: ApsMethod
  /** Additional admission checks that the app cannot reliably automate. */
  manualVerificationRequired?: string[]
  /** Official institution source for this qualification's listed requirements. */
  sourceUrl?: string
  sourceYear?: string
  verifiedOn?: string
}

export interface CountedSubject {
  subject: string
  mark: number
  points: number
}

export interface ApsResult {
  uni: University
  total: number
  max: number
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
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
  /** APS threshold applied after selecting a programme's subject route. */
  apsRequired: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  chips?: string[]
}

export interface TvetCollege { name: string; province: string }
