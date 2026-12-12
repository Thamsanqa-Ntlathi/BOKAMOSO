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
  /** Exact official institutional source supporting this programme entry. */
  officialSourceUrl?: string
  sourceTitle?: string
  lastCheckedAt?: string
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

export interface TvetCollege {
  /** Stable internal identifier; not an institution-issued identifier. */
  id: string
  name: string
  province: string
  /** Official public website, populated only after source verification. */
  website?: string
  /** Campus records are added only when confirmed by an official source. */
  campuses?: TvetCampus[]
  directoryVerification?: 'unverified' | 'verified' | 'needs_review'
}

export interface TvetCampus {
  id: string
  name: string
  officialSourceUrl: string
  verifiedAt: string
}

export type ApplicationStatus =
  | 'discovered'
  | 'eligibility_pending'
  | 'eligible'
  | 'not_eligible'
  | 'insufficient_evidence'
  | 'drafting'
  | 'ready_for_review'
  | 'awaiting_learner_approval'
  | 'approved_for_submission'
  | 'submission_in_progress'
  | 'submitted_unconfirmed'
  | 'submitted_confirmed'
  | 'awaiting_documents'
  | 'under_institutional_review'
  | 'offer_received'
  | 'waitlisted'
  | 'unsuccessful'
  | 'withdrawn'
  | 'closed'

export type ApplicationSubmissionChannel =
  | 'official_api'
  | 'approved_portal_automation'
  | 'assisted_manual'

export type ApplicationFieldValue = string | number | boolean | null

export interface ApplicationDocument {
  id: string
  documentType: string
  fileName: string
  uploadedAt: string
  /** Storage reference only; never place raw document contents in application records. */
  storageReference: string
  required: boolean
}

export interface ApplicationDraft {
  id: string
  learnerId: string
  institutionId: string
  programmeId: string
  campusId?: string
  academicYear: number
  version: number
  fields: Record<string, ApplicationFieldValue>
  requiredFields: string[]
  documents: ApplicationDocument[]
  requiredDocumentTypes: string[]
  applicationFeeAmount?: number
  applicationFeeCurrency?: 'ZAR'
  createdAt: string
  updatedAt: string
}

export interface ApplicationApproval {
  learnerId: string
  draftVersion: number
  approvedAt: string
  /** Approval is per application and becomes invalid when the draft changes. */
  submissionApproved: true
}

export interface ApplicationEvent {
  id: string
  applicationId: string
  type: string
  fromStatus?: ApplicationStatus
  toStatus: ApplicationStatus
  occurredAt: string
  actor: 'learner' | 'system' | 'institution'
  source: 'institution_integration' | 'official_document' | 'learner_entry' | 'system'
  evidenceReference?: string
}

export interface ApplicationRecord {
  id: string
  draft: ApplicationDraft
  status: ApplicationStatus
  submissionChannel: ApplicationSubmissionChannel
  approval?: ApplicationApproval
  institutionalReference?: string
  events: ApplicationEvent[]
}


export type InstitutionType = 'university' | 'tvet'
export type VerificationStatus = 'unverified' | 'verified' | 'needs_review'

export interface OfficialSourceRecord {
  id: string
  institutionId: string
  programmeId?: string
  sourceType: 'official_prospectus' | 'official_admissions_page' | 'official_application_portal'
  sourceUrl: string
  documentTitle?: string
  pageOrSection?: string
  effectiveAcademicYear: number
  checkedAt: string
  verificationStatus: VerificationStatus
  verificationNotes?: string
}

export interface AdmissionRequirement {
  id: string
  description: string
  /** Use only when the institution publishes a programme-specific APS threshold. */
  minimumAps?: number
  apsMethodId?: string
  subjectRequirements: SubjectRequirement[]
  additionalSelectionRequirements: string[]
  sourceRecordId: string
  verificationStatus: VerificationStatus
}

export interface InstitutionProgramme {
  id: string
  institutionId: string
  institutionType: InstitutionType
  campusId?: string
  officialTitle: string
  qualificationType: string
  fieldOfStudy: string
  academicYear: number
  applicationOpenDate?: string
  applicationDeadline?: string
  officialProgrammeUrl: string
  requirements: AdmissionRequirement[]
  verificationStatus: VerificationStatus
  lastVerifiedAt?: string
}

/** Officially listed TVET offering; this is not proof of a live intake or admission eligibility. */
export interface TvetProgrammeListing {
  id: string
  institutionId: string
  campusId: string
  officialTitle: string
  qualificationType: 'NCV' | 'NATED' | 'OCCUPATIONAL'
  level: string
  sourceUrl: string
  sourceTitle: string
  lastCheckedAt: string
  listingStatus: 'officially_listed'
  intakeStatus: 'not_confirmed'
  /** Important programme lifecycle or teach-out caveat shown beside the listing. */
  availabilityNote?: string
}
