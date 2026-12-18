export interface SubjectMark {
  /** Canonical subject key from SUBJECTS */
  subject: string
  /** Percentage 0–100 */
  mark: number | ''
}

export interface LearnerProfile {
  /** Optional school quintile, used only where an institution explicitly awards a quintile bonus. */
  schoolQuintile?: '1' | '2' | '3' | '4' | '5' | ''
  /** Explicit seven-subject NSC certificate package when more than seven NSC results are entered. */
  nscCertificateSubjects?: string[]
  name: string
  grade: '11' | '12' | 'matriculated'
  province: string
  interests: string[]
  subjects: SubjectMark[]
}

export type ApsMethod = 'ufh' | 'standard7' | 'standard8' | 'wits' | 'uwc' | 'uct' | 'maties' | 'unisa' | 'ul' | 'ufs' | 'wsu' | 'rhodes' | 'univen' | 'nmu' | 'cput' | 'dut' | 'pending'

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
  /** Label for the institution's score: APS or AP */
  scoreLabel?: string
  /** General non-programme admission gates that apply across this institution. */
  generalRequirements?: SubjectRequirement[]
  /** Minimum number of distinct academic subjects at or above a percentage threshold. */
  minimumSubjectsAtLevel?: { count: number; min: number; label: string; anyOf?: string[]; excludeAnyOf?: string[] }
  /** Additional distinct academic-subject count at a lower threshold, where an institution publishes a tiered entry pattern. */
  additionalMinimumSubjectsAtLevel?: { count: number; min: number; label: string; anyOf?: string[]; excludeAnyOf?: string[] }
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
  /** Published minimum APS/AP in that university's own scale; absent when the institution does not publish a numeric score threshold. */
  minAps?: number
  /** Published programme threshold retained for display when the institution's formula is not yet computable. */
  publishedApsMinimum?: number
  /** Additional threshold when the prospectus publishes a different minimum for an alternative subject route. */
  publishedApsAlternativeMinimum?: { label: string; minimum: number }
  /** Required explanation when a programme's score cannot be safely compared in Bokamoso. */
  selectionNote?: string
  requirements: SubjectRequirement[]
  /** Required subject groups that must be included in the six-subject score for this programme. */
  apsSubjectGroups?: string[][]
  /** Extra distinct subjects from a permitted pool that must meet a level threshold. */
  minimumSubjectGroup?: { anyOf: string[]; count: number; min: number; label: string }
  /** Additional independent subject-count thresholds over the same or another pool. */
  minimumSubjectGroups?: { anyOf: string[]; count: number; min: number; label: string }[]
  /** Programme-level NSC certificate pattern, separate from APS. */
  minimumSubjectsAtLevel?: { count: number; min: number; label: string }
  /** At least one of these alternative subject thresholds must be met. */
  oneOfRequirements?: SubjectRequirement[]
  /** Each group represents a separate either/or requirement; one item in every group must be met. */
  alternativeRequirementGroups?: SubjectRequirement[][]
  /** Extra summed institutional point threshold across named subject groups. */
  combinedSubjectPoints?: { subjectGroups: string[][]; minTotalPoints: number; label: string }
  /** NSC certificate endorsement required in addition to the programme AP/APS minimum. */
  requiredNscPassLevel?: 'diploma' | 'bachelor'
  /** Include the additional Life Orientation category when the prospectus says it is part of this qualification's APS. */
  includeLifeOrientationInAps?: boolean
  /** CPUT 2027 prospectus formula selected for this qualification. */
  cputApsMethod?: 'method1' | 'method2' | 'method3'
  /** Optional course-specific score label, e.g. a special WSU Education score out of 56. */
  apsScaleLabel?: string
  /** Direct official prospectus or qualification page used to verify this route. */
  sourceUrl?: string
  careers: string[]
  note?: string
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
  /** True only when all subjects needed by the institution's scoring method are present. */
  complete: boolean
  total: number
  max: number
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
}

export type MatchStatus = 'qualify' | 'close' | 'pending' | 'miss'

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
