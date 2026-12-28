import type { ApsResult, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { computeAps, getProfileInputIssue } from '@/lib/aps'

// Exact note patterns emitted by computeAps ONLY when scoring slots or compulsory inputs are missing.
const MISSING_INPUT_NOTE = new RegExp([
  '^Only \\d+',
  'UCT requires English in the six-subject calculation',
  'Wits requires English Home Language or First Additional Language',
  'add your LO mark',
  'UWC requires English Home Language or First Additional Language',
  'UWC counts an additional language as a core subject',
  'Add Mathematics or Mathematical Literacy to complete the UWC APS components',
  'Add Life Orientation to complete the UWC APS components',
  'Add the marks for your three other best subjects to complete',
  'Stellenbosch uses the best English or Afrikaans Home/First Additional Language mark',
  'Rhodes requires English in the six-subject APS calculation',
  'WSU Category 1 requires English as one of the two counted language subjects',
  'WSU Category 1 requires one other language subject alongside English',
  'Enter Life Orientation to include CUT',
  'Enter Life Orientation to calculate the possible additional UFS AP point',
  'NMU requires a Home Language as one of the three compulsory',
  'NMU requires a First Additional Language as one of the three compulsory',
  'NMU requires Mathematics, Mathematical Literacy or Technical Mathematics as one of the three compulsory',
  'NWU requires two different official language subjects among the three compulsory',
  'NWU requires Mathematics or Mathematical Literacy among the three compulsory',
  'When more than seven subjects are taken, UKZN requires English',
  'When more than seven subjects are taken, UKZN requires Mathematics',
  'programme-required subjects (?:have not been entered|are missing)',
  'course-required subjects have not been entered',
  'Category 3 subject has not been entered',
  'Add Life Orientation to complete',
  'Add English to complete UMP',
  'Add one other recognised language alongside English',
  'Add Mathematics or Mathematical Literacy to complete UMP',
].join('|'), 'i')

export function hasCompleteApsInputs(result: ApsResult): boolean {
  if (result.max <= 0) return false
  return !result.notes.some((note) => MISSING_INPUT_NOTE.test(note))
}

export function computeInstitutionAps(uniId: string, rawProfile: unknown) {
  const uni: University | undefined = UNIVERSITY_MAP[uniId]
  if (!uni) return { status: 'unsupported', error: 'Unknown university identifier. No score or eligibility decision is produced.' }
  if (!rawProfile || typeof rawProfile !== 'object' || !Array.isArray((rawProfile as LearnerProfile).subjects)) {
    return { status: 'invalid', error: 'Profile subjects must be an array.', uni: uni.short }
  }
  const profile = rawProfile as LearnerProfile
  const inputIssue = getProfileInputIssue(profile)
  if (inputIssue) return { status: 'invalid', error: inputIssue, uni: uni.short }
  const result = computeAps(uni, profile)
  if (uni.method === 'pending') {
    return { status: 'pending-unverified', uni: uni.short, methodNote: uni.methodNote, website: uni.website, result }
  }
  if (result.max === 0) return { status: 'unsupported', error: result.notes[0] || 'Method unavailable.', uni: uni.short }
  if (!hasCompleteApsInputs(result)) {
    return { status: 'incomplete', uni: uni.short, scaleLabel: uni.scaleLabel, method: uni.method, methodNote: 'Essential scoring inputs are missing. This partial total is not a complete institutional APS and never determines eligibility.', result }
  }
  if (uni.method === 'cput') {
    return { status: 'review-required', uni: uni.short, scaleLabel: uni.scaleLabel, method: uni.method, methodNote: 'CPUT uses programme-specific APS formulas. Select a specific CPUT qualification on the website to calculate with its matching formula.', result }
  }
  if (result.reviewNotes?.length) {
    return { status: 'review-required', uni: uni.short, scaleLabel: uni.scaleLabel, method: uni.method, methodNote: 'Published source or subject-selection ambiguity requires manual confirmation — score is review-only.', result }
  }
  return { status: 'estimated', uni: uni.short, scaleLabel: uni.scaleLabel, method: uni.method, result }
}
