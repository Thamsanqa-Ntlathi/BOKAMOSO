import type { InstitutionProgramme, OfficialSourceRecord } from '@/types'
import { evaluateProgrammeVerification } from '@/lib/programme-verification'

/**
 * Canonical programme-level admissions registry.
 *
 * Keep these arrays empty until exact programme, campus/intake and official
 * source evidence have been researched. Institution directory presence is not
 * evidence that a qualification is currently offered or open for applications.
 */
export const INSTITUTION_PROGRAMMES: InstitutionProgramme[] = []

/** Source records are maintained separately so one official source can support multiple requirements. */
export const OFFICIAL_ADMISSION_SOURCES: OfficialSourceRecord[] = []

export type ProgrammeRegistryLookup =
  | { status: 'not_found'; reason: string }
  | { status: 'found'; programme: InstitutionProgramme; verification: ReturnType<typeof evaluateProgrammeVerification> }

/** Resolve only an exact institution + programme + academic-year match. */
export function getProgrammeRegistryRecord(
  institutionId: string,
  programmeId: string,
  academicYear: number,
): ProgrammeRegistryLookup {
  const programme = INSTITUTION_PROGRAMMES.find(
    (item) =>
      item.institutionId === institutionId &&
      item.id === programmeId &&
      item.academicYear === academicYear,
  )

  if (!programme) {
    return {
      status: 'not_found',
      reason: 'No programme record exists for this exact institution, programme and academic year.',
    }
  }

  return {
    status: 'found',
    programme,
    verification: evaluateProgrammeVerification(programme, OFFICIAL_ADMISSION_SOURCES),
  }
}
