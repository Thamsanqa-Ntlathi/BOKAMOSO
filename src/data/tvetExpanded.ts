import type { TvetCollegeOffering } from '@/types'
import { TVET_COLLEGES, TVET_COLLEGE_OFFERINGS } from './tvet'

export { TVET_COLLEGES } from './tvet'
import { TVET_ADDITIONAL_OFFERINGS } from './tvet-additional'

function resolveCollegeName(collegeName: string): string {
  return TVET_COLLEGES.find((college) =>
    college.name === collegeName || college.aliases?.includes(collegeName),
  )?.name ?? collegeName
}

/**
 * Combined, national TVET discovery catalogue. The curated 376-row tranche above
 * remains separately addressable for backwards-compatible audits; learner search
 * uses this combined catalogue. A listing is never proof of an open intake.
 */
export const ALL_TVET_OFFERINGS: TvetCollegeOffering[] = (() => {
  const seen = new Set<string>()
  return [...TVET_COLLEGE_OFFERINGS, ...TVET_ADDITIONAL_OFFERINGS].filter((offering) => {
    if (seen.has(offering.id)) return false
    seen.add(offering.id)
    return true
  })
})()

export function allOfferingsForCollege(collegeName: string): TvetCollegeOffering[] {
  const canonicalName = resolveCollegeName(collegeName)
  const rank = { 'officially-listed': 0, 'historical-listing': 1, 'discovery-lead': 2 }
  return ALL_TVET_OFFERINGS
    .filter((offering) => offering.college === canonicalName)
    .sort((a, b) =>
      rank[a.listingStatus ?? 'officially-listed'] - rank[b.listingStatus ?? 'officially-listed'] ||
      a.programme.localeCompare(b.programme) ||
      (a.campus ?? '').localeCompare(b.campus ?? '') ||
      a.levelLabel.localeCompare(b.levelLabel),
    )
}

export interface TvetCatalogueFilters {
  query?: string
  province?: string
  college?: string
  campus?: string
  system?: TvetCollegeOffering['system'] | 'All routes'
  listingStatus?: TvetCollegeOffering['listingStatus'] | 'all'
  includeDiscoveryLeads?: boolean
}

export function searchAllCollegeOfferings(filters: TvetCatalogueFilters): TvetCollegeOffering[] {
  const query = (filters.query ?? '').trim().toLowerCase()
  const campusQuery = (filters.campus ?? '').trim().toLowerCase()
  const province = filters.province ?? 'All provinces'
  const system = filters.system ?? 'All routes'
  const status = filters.listingStatus ?? 'all'
  const includeDiscovery = filters.includeDiscoveryLeads ?? true
  return ALL_TVET_OFFERINGS.filter((offering) => {
    const college = TVET_COLLEGES.find((item) => item.name === offering.college)
    if (province !== 'All provinces' && college?.province !== province) return false
    if (filters.college && filters.college !== 'All colleges' && offering.college !== resolveCollegeName(filters.college)) return false
    if (system !== 'All routes' && offering.system !== system) return false
    if (status !== 'all' && (offering.listingStatus ?? 'officially-listed') !== status) return false
    if (!includeDiscovery && offering.listingStatus === 'discovery-lead') return false
    if (campusQuery && !(offering.campus ?? '').toLowerCase().includes(campusQuery)) return false
    const haystack = [
      offering.programme, offering.system, offering.college, offering.levelLabel,
      offering.campus ?? '', offering.entryRequirements ?? '', offering.durationLabel ?? '',
      offering.statusNote ?? '', offering.saqaId ?? '', offering.sourceLabel ?? '',
    ].join(' ').toLowerCase()
    return !query || haystack.includes(query)
  }).sort((a, b) => a.college.localeCompare(b.college) || a.programme.localeCompare(b.programme))
}

export function getTvetCatalogueSummary() {
  const collegesRepresented = new Set(ALL_TVET_OFFERINGS.map((offering) => offering.college)).size
  const officialListingColleges = new Set(
    ALL_TVET_OFFERINGS
      .filter((offering) => (offering.listingStatus ?? 'officially-listed') === 'officially-listed')
      .map((offering) => offering.college),
  ).size
  const discoveryLeads = ALL_TVET_OFFERINGS.filter((offering) => offering.listingStatus === 'discovery-lead').length
  const historicalListings = ALL_TVET_OFFERINGS.filter((offering) => offering.listingStatus === 'historical-listing').length
  return {
    total: ALL_TVET_OFFERINGS.length,
    collegesRepresented,
    officialListingColleges,
    historicalListings,
    discoveryLeads,
    collegesResearched: TVET_COLLEGES.length,
  }
}
