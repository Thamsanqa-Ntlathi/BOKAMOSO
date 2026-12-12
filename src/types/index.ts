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

export type ApsMethod = 'standard7' | 'standard8' | 'wits' | 'uwc' | 'uct' | 'maties' | 'rhodes' | 'ufs' | 'cput' | 'cput2' | 'cput3' | 'cut' | 'nmu' | 'tut' | 'vut' | 'wsu' | 'smu' | 'spu' | 'univen' | 'ufh' | 'unizulu' | 'mut' | 'dut' | 'pending'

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
  /** Minimum percentage required */
  min: number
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
  /** A non-degree pathway (diploma/extended) shown as an alternative route */
  pathway?: boolean
  /** CPUT qualification-specific APS variant: method 1, 2 or 3. */
  apsMethod?: 'cput' | 'cput2' | 'cput3'
  /** Keep this match incomplete until programme-specific rules are verified. */
  needsVerification?: boolean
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
  /** Whether enough marks are present to calculate this institution's full score. */
  complete: boolean
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
}

export type MatchStatus = 'qualify' | 'close' | 'incomplete' | 'miss'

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
