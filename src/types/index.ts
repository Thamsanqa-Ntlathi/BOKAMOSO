export interface SubjectMark {
  /** Canonical subject key from SUBJECTS */
  subject: string
  /** Percentage 0–100 */
  mark: number | ''
}

export interface LearnerProfile {
  name: string
  grade: '11' | '12' | 'matriculated'
  /** Intended university/college intake year used to check source freshness. */
  admissionYear: string
  province: string
  interests: string[]
  subjects: SubjectMark[]
}

export type ApsMethod = 'standard7' | 'standard8' | 'up' | 'nwu' | 'wits' | 'uwc' | 'uct' | 'maties' | 'pending'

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
  /** Set only after the formula is checked against a dated official source. */
  verificationStatus?: 'verified' | 'review-required'
  verificationYear?: string
  verificationSource?: string
}

export interface SubjectRequirementOption {
  /** One or more equivalent subject keys accepted for this option. */
  anyOf: string[]
  /** Minimum percentage for this option. */
  min: number
  /** Optional applicability condition based on whether a subject was taken. */
  when?: { subject: string; present: boolean }
}

export interface SubjectRequirement extends SubjectRequirementOption {
  label: string
  /** Alternative subject/threshold combinations; any one option satisfies the requirement. */
  alternatives?: SubjectRequirementOption[]
}

export interface SubjectCountRequirement {
  /** Minimum mark required for an individual subject to count. */
  minMark: number
  /** Number of distinct eligible subjects that must reach minMark. */
  count: number
  label: string
  /** Subject keys that do not contribute to this count, such as Life Orientation. */
  exclude?: string[]
}

export interface Course {
  id: string
  uni: string
  name: string
  faculty: string
  /** Minimum APS in that university's own scale */
  minAps: number
  requirements: SubjectRequirement[]
  /** Additional rules such as a minimum number of subjects at a threshold. */
  subjectCountRequirements?: SubjectCountRequirement[]
  careers: string[]
  note?: string
  /** A non-degree pathway (diploma/extended) shown as an alternative route */
  pathway?: boolean
  /** Campuses at which this exact programme/entry rule is offered, when source specifies them. */
  campuses?: string[]
  /** Programme threshold and subject rules need their own dated official source. */
  verificationStatus?: 'verified' | 'review-required'
  verificationYear?: string
  verificationSource?: string
}

export interface CountedSubject {
  subject: string
  mark: number
  points: number
}

export type ApsReadiness = 'ready' | 'incomplete' | 'invalid' | 'unverified' | 'review-required'

export interface ApsResult {
  uni: University
  readiness: ApsReadiness
  total: number
  max: number
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
}

export type MatchStatus = 'qualify' | 'close' | 'miss' | 'incomplete' | 'invalid' | 'unverified' | 'review-required'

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
