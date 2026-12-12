import type {
  AdmissionRequirement,
  InstitutionProgramme,
  OfficialSourceRecord,
  VerificationStatus,
} from '@/types'

export type ProgrammeVerificationStatus =
  | 'verified'
  | 'needs_review'
  | 'unverified'
  | 'outdated'

export interface ProgrammeVerificationResult {
  status: ProgrammeVerificationStatus
  isVerified: boolean
  issues: string[]
  matchedSourceIds: string[]
  academicYear: number
  lastVerifiedAt?: string
}

const MAX_SOURCE_AGE_DAYS = 365

function parseDate(value?: string): Date | undefined {
  if (!value?.trim()) return undefined
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function isValidRequirement(requirement: AdmissionRequirement): boolean {
  if (!requirement.id.trim() || !requirement.description.trim()) return false
  if (!requirement.sourceRecordId.trim()) return false
  if (requirement.verificationStatus !== 'verified') return false

  if (
    requirement.minimumAps !== undefined &&
    (!Number.isFinite(requirement.minimumAps) || requirement.minimumAps < 0)
  ) {
    return false
  }

  return requirement.subjectRequirements.every((subject) =>
    subject.anyOf.length > 0 &&
    subject.anyOf.every((key) => key.trim().length > 0) &&
    subject.label.trim().length > 0 &&
    Number.isFinite(subject.min) &&
    subject.min >= 0 &&
    subject.min <= 100,
  )
}

function isMatchingSource(
  source: OfficialSourceRecord,
  programme: InstitutionProgramme,
): boolean {
  return (
    source.institutionId === programme.institutionId &&
    source.programmeId === programme.id &&
    source.effectiveAcademicYear === programme.academicYear &&
    source.verificationStatus === 'verified' &&
    isHttpsUrl(source.sourceUrl) &&
    Boolean(source.documentTitle?.trim()) &&
    Boolean(parseDate(source.checkedAt))
  )
}

/**
 * Evaluate whether a programme can safely be labelled verified.
 *
 * A directory listing or a source for another programme/intake cannot verify
 * this record. Every admission requirement must point to a matching,
 * source-verified record for the same institution, programme and academic year.
 * The caller supplies an explicit as-of date to make the result deterministic.
 */
export function evaluateProgrammeVerification(
  programme: InstitutionProgramme,
  sourceRecords: OfficialSourceRecord[],
  asOf: Date = new Date(),
): ProgrammeVerificationResult {
  const issues: string[] = []
  const scopedSources = sourceRecords.filter(
    (source) =>
      source.institutionId === programme.institutionId &&
      source.programmeId === programme.id &&
      source.effectiveAcademicYear === programme.academicYear,
  )
  const matchingSources = scopedSources.filter((source) =>
    isMatchingSource(source, programme),
  )
  const sourceById = new Map(matchingSources.map((source) => [source.id, source]))

  if (!programme.id.trim()) issues.push('Programme ID is missing.')
  if (!programme.institutionId.trim()) issues.push('Institution ID is missing.')
  if (!programme.officialTitle.trim()) issues.push('Official programme title is missing.')
  if (!Number.isInteger(programme.academicYear) || programme.academicYear < 2020) {
    issues.push('A valid academic/intake year is required.')
  }
  if (!isHttpsUrl(programme.officialProgrammeUrl)) {
    issues.push('The programme URL must use HTTPS.')
  }
  if (programme.requirements.length === 0) {
    issues.push('No programme-specific admission requirements have been recorded.')
  }

  const lastVerifiedAt = parseDate(programme.lastVerifiedAt)
  if (!lastVerifiedAt) {
    issues.push('The programme verification date is missing or invalid.')
  } else if (lastVerifiedAt.getTime() > asOf.getTime()) {
    issues.push('The programme verification date is in the future.')
  }

  if (programme.verificationStatus !== 'verified') {
    issues.push('The programme record has not been marked verified by a reviewer.')
  }

  if (scopedSources.length === 0) {
    issues.push('No source record matches this exact institution, programme and academic year.')
  } else if (matchingSources.length === 0) {
    issues.push('Matching source records exist, but none has complete verified official-source evidence.')
  }

  if (
    matchingSources.length > 0 &&
    !matchingSources.some((source) => source.sourceUrl === programme.officialProgrammeUrl)
  ) {
    issues.push('The programme URL is not represented by its matching verified source records.')
  }

  for (const requirement of programme.requirements) {
    if (!isValidRequirement(requirement)) {
      issues.push(`Admission requirement "${requirement.id || 'unnamed'}" is incomplete or not verified.`)
      continue
    }

    const source = sourceById.get(requirement.sourceRecordId)
    if (!source) {
      issues.push(
        `Admission requirement "${requirement.id}" does not reference a verified source for this exact programme and intake year.`,
      )
    }
  }

  const scopedSourceDates = scopedSources
    .map((source) => parseDate(source.checkedAt))
    .filter((date): date is Date => Boolean(date))

  if (scopedSourceDates.some((date) => date.getTime() > asOf.getTime())) {
    issues.push('A supporting source has a future verification date.')
  }

  const validSourceDates = matchingSources
    .map((source) => parseDate(source.checkedAt))
    .filter((date): date is Date => Boolean(date))

  const newestSourceDate = validSourceDates.reduce<Date | undefined>(
    (newest, date) => (!newest || date > newest ? date : newest),
    undefined,
  )

  if (
    lastVerifiedAt &&
    newestSourceDate &&
    lastVerifiedAt.getTime() < newestSourceDate.getTime()
  ) {
    issues.push('The programme verification date predates one of its source checks.')
  }

  const maxAgeMs = MAX_SOURCE_AGE_DAYS * 24 * 60 * 60 * 1000
  const isStale =
    Boolean(lastVerifiedAt && asOf.getTime() - lastVerifiedAt.getTime() > maxAgeMs) ||
    validSourceDates.some((date) => asOf.getTime() - date.getTime() > maxAgeMs)

  if (isStale) {
    issues.push('At least one supporting source has not been checked within the last 365 days.')
  }

  let status: ProgrammeVerificationStatus
  if (isStale) {
    status = 'outdated'
  } else if (scopedSources.length === 0) {
    status = 'unverified'
  } else if (issues.length > 0) {
    status = 'needs_review'
  } else {
    status = 'verified'
  }

  return {
    status,
    isVerified: status === 'verified',
    issues,
    matchedSourceIds: matchingSources.map((source) => source.id),
    academicYear: programme.academicYear,
    lastVerifiedAt: programme.lastVerifiedAt,
  }
}

/** Convert a record's verification flag into the shared status type. */
export function isVerificationStatus(value: string): value is VerificationStatus {
  return value === 'verified' || value === 'needs_review' || value === 'unverified'
}
