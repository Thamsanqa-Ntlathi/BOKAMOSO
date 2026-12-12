import type { ApsResult, LearnerProfile, University } from '@/types'
import { computeAps } from './aps'

export type UctFaculty =
  | 'commerce'
  | 'engineering-built-environment'
  | 'humanities-law'
  | 'science'
  | 'health-sciences'

export interface UctNbtScores {
  academicLiteracy: number
  quantitativeLiteracy: number
  mathematics: number
}

export interface UctScoreOptions {
  /** Officially determined factor from UCT; do not estimate this from learner data. */
  disadvantageFactor?: number
  /** Required for Health Sciences FPS. Each component is a percentage from 0 to 100. */
  nbt?: UctNbtScores
}

export interface UctFacultyScore {
  faculty: UctFaculty
  aps: ApsResult
  fps?: number
  fpsMaximum: 600 | 800 | 900
  wps?: number
  disadvantageFactor?: number
  complete: boolean
  notes: string[]
}

const validPercentage = (value: number): boolean =>
  Number.isFinite(value) && value >= 0 && value <= 100

/**
 * Calculate the published UCT 2027 NSC faculty score.
 *
 * This calculates the score only. Programme-specific subject thresholds,
 * redress bands, NBT proficiency categories, portfolios and selection rules
 * must still be evaluated separately before eligibility can be confirmed.
 */
export function calculateUctFacultyScore(
  university: University,
  profile: LearnerProfile,
  faculty: UctFaculty,
  requiredSubjects: string[] = [],
  options: UctScoreOptions = {},
): UctFacultyScore {
  const aps = computeAps(university, profile, requiredSubjects)
  const notes = [...aps.notes]
  const fpsMaximum = faculty === 'health-sciences' ? 900 : faculty === 'science' ? 800 : 600

  if (university.id !== 'uct' || university.method !== 'uct') {
    notes.push('UCT faculty scoring requires the University of Cape Town NSC scoring profile.')
    return { faculty, aps, fpsMaximum, complete: false, notes }
  }

  let fps: number | undefined
  if (aps.complete) {
    if (faculty === 'health-sciences') {
      const nbt = options.nbt
      if (
        nbt &&
        validPercentage(nbt.academicLiteracy) &&
        validPercentage(nbt.quantitativeLiteracy) &&
        validPercentage(nbt.mathematics)
      ) {
        fps = aps.total + nbt.academicLiteracy + nbt.quantitativeLiteracy + nbt.mathematics
      } else {
        notes.push('Health Sciences FPS needs all three NBT component percentages: Academic Literacy, Quantitative Literacy and Mathematics.')
      }
    } else if (faculty === 'science') {
      const marks = profile.subjects.filter(
        (subject) => typeof subject.mark === 'number' && Number.isFinite(subject.mark),
      )
      const maths = marks.find((subject) => subject.subject === 'maths')
      const physicalSciences = marks.find((subject) => subject.subject === 'physical-sciences')
      if (
        maths && typeof maths.mark === 'number' && validPercentage(maths.mark) &&
        physicalSciences && typeof physicalSciences.mark === 'number' && validPercentage(physicalSciences.mark)
      ) {
        fps = aps.total + maths.mark + physicalSciences.mark
      } else {
        notes.push('Science FPS needs Mathematics and Physical Sciences marks. Approved subject alternatives are not yet modelled.')
      }
    } else {
      // Commerce, EBE, Humanities and Law use the base APS as FPS.
      fps = aps.total
    }
  }

  const maxFactor = faculty === 'health-sciences' ? 20 : 10
  const factor = options.disadvantageFactor
  let wps: number | undefined
  if (factor !== undefined) {
    if (!validPercentage(factor) || factor > maxFactor) {
      notes.push(`The supplied disadvantage factor must be between 0% and ${maxFactor}% for this faculty.`)
    } else if (fps !== undefined) {
      wps = Math.round(fps * (1 + factor / 100))
    }
  }

  if (fps !== undefined) {
    notes.push(`UCT ${faculty.replaceAll('-', ' ')} FPS calculated using the 2027 NSC prospectus method.`)
  }
  if (wps === undefined) {
    notes.push('WPS is not calculated unless an official UCT disadvantage factor is supplied; BOKAMOSO does not estimate this factor.')
  }
  notes.push('A calculated FPS/WPS is not an admission decision. Programme-specific bands, subject minimums, NBT proficiency and other selection criteria remain separate.')

  const complete = aps.complete && fps !== undefined
  return {
    faculty,
    aps,
    ...(fps !== undefined ? { fps } : {}),
    fpsMaximum,
    ...(wps !== undefined ? { wps, disadvantageFactor: factor } : {}),
    complete,
    notes,
  }
}
