import type { TvetCollegeOffering } from '@/types'

export interface TvetCompactPart {
  /** Shared value tables in fixed field order. */
  d: Record<string, (string | number)[]>
  /** Compact index tuples; -1 means the optional field is absent. */
  r: number[][]
  /** Sparse non-dictionary details keyed by row offset within this part. */
  e: Record<string, Record<string, string | number>>
}

const FIELDS = [
  'college', 'programme', 'system', 'levelLabel', 'sourceUrl', 'sourceCheckedAt',
  'listingStatus', 'intakeStatus', 'campus', 'sourceLabel',
] as const

export function decodeTvetPart(part: TvetCompactPart, offset: number): TvetCollegeOffering[] {
  return part.r.map((tuple, rowIndex) => {
    const item: Record<string, unknown> = { id: `tvx-${String(offset + rowIndex + 1).padStart(4, '0')}` }
    FIELDS.forEach((field, column) => {
      const index = tuple[column]
      if (index >= 0) item[field] = part.d[field][index]
    })
    const extra = part.e[rowIndex]
    if (extra) Object.assign(item, extra)
    return item as unknown as TvetCollegeOffering
  })
}
