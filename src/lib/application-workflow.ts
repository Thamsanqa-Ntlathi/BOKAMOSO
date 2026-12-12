import type {
  ApplicationApproval,
  ApplicationDraft,
  ApplicationEvent,
  ApplicationRecord,
  ApplicationStatus,
} from '@/types'

export interface DraftValidation {
  valid: boolean
  errors: string[]
}

/** Validate only fields explicitly declared as required by an institution's application schema. */
export function validateApplicationDraft(draft: ApplicationDraft): DraftValidation {
  const errors: string[] = []

  if (!draft.learnerId.trim()) errors.push('A learner profile must be linked.')
  if (!draft.institutionId.trim()) errors.push('An institution must be selected.')
  if (!draft.programmeId.trim()) errors.push('A programme must be selected.')
  if (!Number.isInteger(draft.academicYear) || draft.academicYear < 2020) {
    errors.push('A valid academic year is required.')
  }
  if (!Number.isInteger(draft.version) || draft.version < 1) {
    errors.push('The draft version must be a positive integer.')
  }

  for (const field of draft.requiredFields) {
    const value = draft.fields[field]
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
      errors.push(`Required application field is missing: ${field}`)
    }
  }

  const availableDocumentTypes = new Set(draft.documents.map((document) => document.documentType))
  for (const documentType of draft.requiredDocumentTypes) {
    if (!availableDocumentTypes.has(documentType)) {
      errors.push(`Required document is missing: ${documentType}`)
    }
  }

  if (
    draft.applicationFeeAmount !== undefined &&
    (!Number.isFinite(draft.applicationFeeAmount) || draft.applicationFeeAmount < 0)
  ) {
    errors.push('The application fee must be a non-negative amount.')
  }

  return { valid: errors.length === 0, errors }
}

/** Create an application-specific approval only after the learner's draft passes validation. */
export function createSubmissionApproval(
  draft: ApplicationDraft,
  approvedAt: string,
): ApplicationApproval {
  if (!approvedAt.trim()) throw new Error('An approval timestamp is required.')
  const validation = validateApplicationDraft(draft)
  if (!validation.valid) {
    throw new Error(`Application draft is not ready for approval: ${validation.errors.join('; ')}`)
  }

  return {
    learnerId: draft.learnerId,
    draftVersion: draft.version,
    approvedAt,
    submissionApproved: true,
  }
}

/** Any material edit increments the draft version and invalidates an earlier approval. */
export function isApprovalCurrent(
  draft: ApplicationDraft,
  approval?: ApplicationApproval,
): boolean {
  return Boolean(
    approval &&
      approval.submissionApproved &&
      approval.learnerId === draft.learnerId &&
      approval.draftVersion === draft.version,
  )
}

const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  discovered: ['eligibility_pending', 'insufficient_evidence', 'withdrawn'],
  eligibility_pending: ['eligible', 'not_eligible', 'insufficient_evidence', 'withdrawn'],
  eligible: ['drafting', 'withdrawn'],
  not_eligible: ['withdrawn', 'closed'],
  insufficient_evidence: ['eligibility_pending', 'withdrawn', 'closed'],
  drafting: ['ready_for_review', 'withdrawn'],
  ready_for_review: ['drafting', 'awaiting_learner_approval', 'withdrawn'],
  awaiting_learner_approval: ['drafting', 'approved_for_submission', 'withdrawn'],
  approved_for_submission: ['drafting', 'submission_in_progress', 'withdrawn'],
  submission_in_progress: ['submitted_unconfirmed', 'awaiting_learner_approval', 'withdrawn'],
  submitted_unconfirmed: ['submitted_confirmed', 'awaiting_documents', 'under_institutional_review', 'withdrawn'],
  submitted_confirmed: ['awaiting_documents', 'under_institutional_review', 'offer_received', 'waitlisted', 'unsuccessful', 'withdrawn', 'closed'],
  awaiting_documents: ['under_institutional_review', 'offer_received', 'waitlisted', 'unsuccessful', 'withdrawn', 'closed'],
  under_institutional_review: ['awaiting_documents', 'offer_received', 'waitlisted', 'unsuccessful', 'withdrawn', 'closed'],
  offer_received: ['closed', 'withdrawn'],
  waitlisted: ['offer_received', 'unsuccessful', 'withdrawn', 'closed'],
  unsuccessful: ['closed'],
  withdrawn: ['closed'],
  closed: [],
}

export interface TransitionInput {
  nextStatus: ApplicationStatus
  event: ApplicationEvent
}

/**
 * Apply one auditable status transition. A confirmed submission must carry
 * evidence, and submission cannot start without a current application-specific approval.
 */
export function transitionApplication(
  application: ApplicationRecord,
  input: TransitionInput,
): ApplicationRecord {
  const { nextStatus, event } = input
  const currentStatus = application.status

  if (!ALLOWED_TRANSITIONS[currentStatus].includes(nextStatus)) {
    throw new Error(`Invalid application status transition: ${currentStatus} → ${nextStatus}`)
  }

  if (
    (nextStatus === 'submission_in_progress' || nextStatus === 'approved_for_submission') &&
    !isApprovalCurrent(application.draft, application.approval)
  ) {
    throw new Error('A current learner approval is required before submission can proceed.')
  }

  if (nextStatus === 'submitted_confirmed') {
    if (!event.evidenceReference?.trim()) {
      throw new Error('Submission cannot be marked confirmed without institutional evidence.')
    }
    if (event.source !== 'institution_integration' && event.source !== 'official_document') {
      throw new Error('Submission confirmation must come from an institutional integration or official document.')
    }
  }

  if (event.applicationId !== application.id || event.toStatus !== nextStatus) {
    throw new Error('The application event does not match this application transition.')
  }

  // Every transition must leave a usable audit record. TypeScript protects
  // normal callers, but persisted/API data can still be malformed at runtime.
  if (!event.id.trim() || !event.type.trim()) {
    throw new Error('An application event ID and event type are required.')
  }
  if (!event.occurredAt.trim() || !Number.isFinite(Date.parse(event.occurredAt))) {
    throw new Error('A valid application event timestamp is required.')
  }

  const actorMatchesSource =
    (event.source === 'learner_entry' && event.actor === 'learner') ||
    (event.source === 'system' && event.actor === 'system') ||
    ((event.source === 'institution_integration' || event.source === 'official_document') &&
      (event.actor === 'institution' || event.actor === 'system'))
  if (!actorMatchesSource) {
    throw new Error('The application event actor does not match its evidence source.')
  }

  if (nextStatus === 'approved_for_submission' &&
      (event.actor !== 'learner' || event.source !== 'learner_entry')) {
    throw new Error('Submission approval must be explicitly recorded as a learner action.')
  }

  return {
    ...application,
    status: nextStatus,
    events: [...application.events, { ...event, fromStatus: currentStatus }],
  }
}
