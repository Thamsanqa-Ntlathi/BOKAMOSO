/**
 * Institution-specific application schema registry.
 *
 * IMPORTANT:
 * - Only add a schema after checking an official institutional source.
 * - Never infer required fields, documents, fees or deadlines from another institution.
 * - Keep the registry empty until source-backed requirements have been verified.
 */

export interface VerifiedApplicationSchema {
  institutionId: string
  programmeId: string
  effectiveAcademicYear: number
  verificationStatus: 'verified' | 'needs_review'
  sourceUrl: string
  sourceTitle: string
  checkedAt: string
  requiredFields: string[]
  requiredDocumentTypes: string[]
  applicationFeeAmount?: number
  notes?: string
}

/**
 * No programme-specific application schemas are marked verified yet.
 * Add entries only with an official admissions page, prospectus or portal source.
 */
export const VERIFIED_APPLICATION_SCHEMAS: VerifiedApplicationSchema[] = []

export type ApplicationSchemaReadiness =
  | { status: 'verified'; schema: VerifiedApplicationSchema }
  | { status: 'needs_review'; reason: string }
  | { status: 'unverified'; reason: string }

/** Resolve the exact institution + programme schema; never fall back to a generic institution rule. */
export function getApplicationSchemaReadiness(
  institutionId: string,
  programmeId: string,
  academicYear: number,
): ApplicationSchemaReadiness {
  const schema = VERIFIED_APPLICATION_SCHEMAS.find(
    (item) =>
      item.institutionId === institutionId &&
      item.programmeId === programmeId &&
      item.effectiveAcademicYear === academicYear,
  )

  if (!schema) {
    return {
      status: 'unverified',
      reason: 'No source-verified application schema exists for this exact programme and intake year.',
    }
  }

  if (schema.verificationStatus !== 'verified') {
    return {
      status: 'needs_review',
      reason: 'The institution-specific application requirements still need review.',
    }
  }

  let source: URL
  try {
    source = new URL(schema.sourceUrl)
  } catch {
    return {
      status: 'needs_review',
      reason: 'The official source URL is missing or invalid.',
    }
  }

  if (source.protocol !== 'https:' || !schema.sourceTitle.trim() || !schema.checkedAt.trim()) {
    return {
      status: 'needs_review',
      reason: 'The official source record is incomplete.',
    }
  }

  if (
    schema.requiredFields.length === 0 ||
    schema.requiredDocumentTypes.length === 0
  ) {
    return {
      status: 'needs_review',
      reason: 'Required application fields and document types must be explicitly verified.',
    }
  }

  return { status: 'verified', schema }
}
