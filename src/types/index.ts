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
  /** NMU's 7-point Applicant Score bonus depends on the learner's public-school quintile. */
  schoolQuintile?: 'q1-q3' | 'q4-q5' | 'private-or-other' | 'unknown'
}

export type ApsMethod = 'unisa' | 'tut' | 'standard7' | 'standard8' | 'nwu' | 'nmu' | 'cput' | 'cut' | 'wits' | 'uwc' | 'uct' | 'maties' | 'ufs' | 'rhodes' | 'wsu' | 'univen' | 'ul' | 'ufh' | 'spu' | 'smu' | 'vut' | 'uzulu' | 'mut' | 'ump' | 'pending'

export type CputApsMethod = 'method1' | 'method2' | 'method3'

/** Programme/faculty-specific APS overrides where a verified qualification uses a distinct published formula. */
export type CourseApsMethod = CputApsMethod | 'smu-six-excl-lo' | 'uzulu-six-band7' | 'mut-best-six' | 'ump-foundation-phase-half-lo'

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
  /** Current institution calendar or planning notice; never treated as an application deadline. */
  planningNotice?: {
    title: string
    text: string
    sourceYear: number
    sourceUrl: string
    /** Optional wording for a non-calendar primary source, such as a registration communiqué. */
    sourceLabel?: string
    /** Additional official sources that support events in the same notice. */
    supportingSources?: Array<{
      label: string
      url: string
    }>
    /** Independently dated events transcribed from the same official calendar. */
    events?: Array<{
      id: string
      title: string
      startDate: string
      endDate?: string
    }>
  }
  /** Rough competitiveness hint shown on the picker card */
  vibe: string
}

export interface SubjectRequirement {
  /** Matches one or more canonical subject keys */
  anyOf: string[]
  /** Minimum percentage required */
  min: number
  label: string
  /** Optional different thresholds for alternative subjects in the same requirement. */
  minimumBySubject?: Record<string, number>
  /** Minimum number of distinct subjects from anyOf that must meet the threshold. Defaults to one. */
  minSubjects?: number
  /** Minimum combined institution-specific points for the selected minSubjects, when published. */
  minTotalPoints?: number
  /** Exact source wording for thresholds that are not a single percentage value. */
  publishedThresholdText?: string
  /** Published combined subject-point requirement retained for reference, not calculated as a learner APS. */
  publishedTotalPoints?: number
  /** Require distinct subjects from earlier requirements in the same programme. */
  distinctFromPrevious?: boolean
  /** Exclude subjects already allocated to named institutional APS categories. */
  excludeApsCategories?: Array<'category1' | 'category2' | 'category3'>
}

export interface AdmissionAlternative {
  /** Short label that distinguishes this independently published entry route. */
  label: string
  /** Source-faithful summary of the route; never treated as an automatic scoring formula. */
  description: string
  /** Official page that publishes this route. */
  sourceUrl: string
}

export interface Course {
  id: string
  uni: string
  name: string
  faculty: string
  /** Minimum APS in that university's own scale */
  minAps: number
  /** Optional upper APS bound for a restricted alternative-entry route, e.g. an ECP band. */
  maxAps?: number
  /** Some programmes publish a different APS minimum for an alternative subject route, e.g. Mathematics vs Mathematical Literacy. */
  minApsBySubject?: Record<string, number>
  /** Subject groups that the programme explicitly requires inside the institutional APS basket, overriding the default subject selection where specified. */
  apsSubjectGroups?: string[][]
  /** Course-specific APS override: CPUT's three formulas, SMU BSc six-subject basket, UNIZULU FSAE 1–7 basket, or MUT best-six ICT route. */
  apsMethod?: CourseApsMethod
  /** Official programme identifiers and source metadata, when published. */
  programmeCode?: string
  saqaId?: string
  campuses?: string[]
  sourceYear?: number
  /** Published programme deadline (ISO date), if an official intake notice states one. */
  applicationDeadline?: string
  /** Human-readable published entry route when a numeric APS floor is not stated. */
  thresholdDescription?: string
  /** Set when the programme uses a non-APS assessment that this app does not calculate. */
  scoreType?: 'aps' | 'not-calculated'
  /** Direct official programme page used for a current cross-check, where available. */
  programmeSourceUrl?: string
  /** Link text for sources where intake year or scope needs explicit labelling. */
  programmeSourceLabel?: string
  /** Additional official pages that corroborate, supplement or qualify the primary programme source. */
  supportingSources?: { label: string; url: string }[]
  /** Distinct official entry routes shown separately; the matcher never combines or scores them. */
  admissionAlternatives?: AdmissionAlternative[]
  /** Non-computational admission ambiguity that must be confirmed with the institution. */
  admissionReview?: string
  requirements: SubjectRequirement[]
  careers: string[]
  note?: string
  /** A non-degree pathway (diploma/extended) shown as an alternative route */
  pathway?: boolean
  /** General NSC endorsement that must also be met for institutions with explicit baseline rules. */
  nscEndorsement?: 'bachelor' | 'diploma'
  /** Additional subjects scored in a separate institutional APS category, e.g. WSU Category 3 Life Orientation. */
  apsBonusSubjects?: string[]
}

export interface CountedSubject {
  subject: string
  mark: number
  points: number
  /** Weight applied to the raw percentage in CPUT's formula (normally 1, or 2 for a doubled subject). */
  weight?: number
  /** Used by institutions whose APS formula assigns subjects to named groups. */
  category?: 'category1' | 'category2' | 'category3'
}

export interface ApsResult {
  uni: University
  total: number
  max: number
  counted: CountedSubject[]
  excluded: { subject: string; mark: number; reason: string }[]
  notes: string[]
  /** Official-source ambiguities that prevent this estimate from being treated as final. */
  reviewNotes?: string[]
  /** CPUT has a different APS formula per programme; record the one used for this result. */
  formulaMethod?: CputApsMethod
  formulaLabel?: string
  /** A separately published addition to the main six-subject score, e.g. NMU's quintile bonus. */
  bonusPoints?: number
  bonusLabel?: string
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
  /** APS threshold for the route selected from the learner's entered subject marks. */
  requiredAps: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  chips?: string[]
  sources?: { label: string; url: string }[]
  modeLabel?: string
}

export interface CareerProfile {
  id: string
  title: string
  category: string
  summary: string
  tasks: string[]
  interests: string[]
  subjects: string[]
  qualificationPathways: string[]
  courseKeywords: string[]
  tvetProgrammeNames: string[]
  tvetKeywords: string[]
  alternativeRoutes: string
  sources: { label: string; url: string }[]
  disclaimer: string
}

export interface TvetCollege { name: string; province: string; aliases?: string[]; website?: string; websiteLabel?: string }


export interface TvetProgramme {
  id: string
  /** Qualification title as published by DHET. */
  name: string
  saqaId: string
  programmeCode: string
  nqfLevel?: number
  field: string
  nsfasAllowances: 'Yes' | 'No' | 'Not stated'
  /** Canonical names matching the public-college directory in tvet.ts. */
  colleges: string[]
  sourceSection: 'DHET occupational qualifications' | 'Dual System Pilot Project'
  sourceYear: 2026
}

/** Course routes transcribed from a college's own current public programme page. */
export interface TvetCollegeOffering {
  id: string
  college: string
  programme: string
  system: 'NC(V)' | 'NATED / Report 191' | 'Occupational qualification'
  /** Exact level range stated by the source, or an explicit note where it is omitted. */
  levelLabel: string
  campus?: string
  sourceUrl: string
  /** Official admission, phase-out, or teach-out caveat for this offering. */
  statusNote?: string
  /** Direct official source supporting the caveat, where published. */
  statusSourceUrl?: string
  /** Edition year printed on the source; distinct from the date it was checked. */
  sourceYear?: number
  /** Published SAQA identifier, when the college source includes one. */
  saqaId?: string
  /** Published duration, preserved as printed rather than calculated. */
  durationLabel?: string
  /** Concise admission wording transcribed from the source, not an eligibility decision. */
  entryRequirements?: string
  sourceCheckedAt: string
  /** Whether the title was found on a current official page, an older official edition, or only as an unverified discovery lead. */
  listingStatus?: 'officially-listed' | 'historical-listing' | 'discovery-lead'
  /** Application/intake state explicitly supported by the source; never inferred from a website listing. */
  intakeStatus?: 'not-confirmed' | 'closed' | 'open'
  /** Custom label for the primary source link, e.g. to disclose a maintenance page or archive index. */
  sourceLabel?: string
  /** Non-official historical listing link used only when listingStatus is discovery-lead. */
  discoverySourceUrl?: string
  discoverySourceLabel?: string
}
