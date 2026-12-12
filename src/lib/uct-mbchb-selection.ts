import type { LearnerProfile } from '@/types'
import { ENGLISH } from '@/data/subjects'
import type { UctFacultyScore } from './uct-scoring'

export type UctSelectionBand = 'A' | 'B' | 'C'
export type UctNbtLevel = 'basic' | 'intermediate' | 'proficient'
export type UctRedressCategory = '1' | '2' | '3-4'

export interface UctMbchbSelectionInput {
  profile: LearnerProfile
  scores: UctFacultyScore
  band: UctSelectionBand
  /** Use only a band/category confirmed by UCT; never infer it from profile data. */
  officiallyConfirmedRedressCategory?: UctRedressCategory
  nbtLevels?: {
    academicLiteracy: UctNbtLevel
    quantitativeLiteracy: UctNbtLevel
    mathematics: UctNbtLevel
  }
}

export interface UctProgrammeCheck {
  status: 'meets_published_minimums' | 'does_not_meet_published_minimums' | 'insufficient_information'
  checks: { label: string; passed: boolean | null; detail: string }[]
  warning: string
}

const isValidMark = (mark: number | ''): mark is number =>
  typeof mark === 'number' && Number.isFinite(mark) && mark >= 0 && mark <= 100

/**
 * UCT 2027 MBChB NSC minimum-screening rules.
 * This is not a prediction of admission or an offer; selection is competitive.
 */
export function evaluateUct2027Mbchb(input: UctMbchbSelectionInput): UctProgrammeCheck {
  const { profile, scores, band } = input
  const marks = profile.subjects.filter((subject) => isValidMark(subject.mark))
  const getBest = (keys: string[]) =>
    marks.filter((subject) => keys.includes(subject.subject)).sort((a, b) => Number(b.mark) - Number(a.mark))[0]
  const english = getBest(ENGLISH)
  const maths = getBest(['maths'])
  const physical = getBest(['physical-sciences'])
  const checks: UctProgrammeCheck['checks'] = []

  const add = (label: string, passed: boolean | null, detail: string) =>
    checks.push({ label, passed, detail })

  add('English at least 65%', english ? Number(english.mark) >= 65 : null, english ? `${english.mark}% recorded` : 'English mark missing')
  add('Mathematics at least 70%', maths ? Number(maths.mark) >= 70 : null, maths ? `${maths.mark}% recorded` : 'Mathematics mark missing')
  add('Physical Sciences at least 70%', physical ? Number(physical.mark) >= 70 : null, physical ? `${physical.mark}% recorded` : 'Physical Sciences mark missing')

  const excludedKeys = new Set([
    ...ENGLISH,
    'maths',
    'physical-sciences',
    'life-orientation',
  ])
  const nextThree = marks
    .filter((subject) => !excludedKeys.has(subject.subject) && !subject.subject.startsWith('ap-'))
    .sort((a, b) => Number(b.mark) - Number(a.mark))
    .slice(0, 3)
  add(
    'Next three best subjects at least 70%',
    nextThree.length === 3 ? nextThree.every((subject) => Number(subject.mark) >= 70) : null,
    nextThree.length === 3
      ? nextThree.map((subject) => `${subject.subject}: ${subject.mark}%`).join(', ')
      : 'Three additional eligible subject marks are required',
  )

  const countedKeys = new Set(scores.aps.counted.map((subject) => subject.subject))
  const requiredSubjectsIncluded = Boolean(
    english && countedKeys.has(english.subject) &&
    maths && countedKeys.has(maths.subject) &&
    physical && countedKeys.has(physical.subject),
  )
  const apsReady = scores.aps.complete && requiredSubjectsIncluded
  add(
    'Subminimum APS of 450',
    apsReady ? scores.aps.total >= 450 : null,
    apsReady
      ? `APS ${scores.aps.total}/600 with English, Mathematics and Physical Sciences included`
      : 'Recalculate UCT APS with English, Mathematics and Physical Sciences included among the six counted subjects',
  )

  const nbt = input.nbtLevels
  const nbtRequiredLevel: UctNbtLevel = band === 'A' ? 'proficient' : 'intermediate'
  const rank: Record<UctNbtLevel, number> = { basic: 0, intermediate: 1, proficient: 2 }
  const nbtComplete = Boolean(nbt)
  const nbtPass = nbt ? (
    rank[nbt.academicLiteracy] >= rank[nbtRequiredLevel] &&
    rank[nbt.quantitativeLiteracy] >= rank[nbtRequiredLevel] &&
    rank[nbt.mathematics] >= rank[nbtRequiredLevel]
  ) : false
  add(
    `NBT components at ${nbtRequiredLevel} or above`,
    nbtComplete ? nbtPass : null,
    nbt ? `AL ${nbt.academicLiteracy}; QL ${nbt.quantitativeLiteracy}; Mathematics ${nbt.mathematics}` : 'All three NBT proficiency levels are required',
  )

  if (band === 'C') {
    add(
      'UCT-confirmed targeted redress category',
      input.officiallyConfirmedRedressCategory ? true : null,
      input.officiallyConfirmedRedressCategory
        ? `Category ${input.officiallyConfirmedRedressCategory} supplied as UCT-confirmed`
        : 'Band C requires the relevant category to be confirmed by UCT; BOKAMOSO does not infer it',
    )
  }

  const scoreValue = band === 'B' ? scores.wps : scores.fps
  const threshold = band === 'A' ? 810 : band === 'B' ? 807 : 644
  add(
    band === 'B' ? 'Band B WPS threshold (807)' : `Band ${band} FPS threshold (${threshold})`,
    typeof scoreValue === 'number' ? scoreValue >= threshold : null,
    typeof scoreValue === 'number' ? `${scoreValue} points` : band === 'B' ? 'WPS unavailable; official disadvantage factor required' : 'FPS unavailable',
  )

  const anyFailed = checks.some((check) => check.passed === false)
  const anyUnknown = checks.some((check) => check.passed === null)
  return {
    status: anyFailed
      ? 'does_not_meet_published_minimums'
      : anyUnknown
        ? 'insufficient_information'
        : 'meets_published_minimums',
    checks,
    warning: 'This checks published 2027 minimum criteria only. It does not predict selection or guarantee admission. Confirm all requirements with UCT. The 2027 application cycle is closed.',
  }
}
