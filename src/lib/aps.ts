import type { ApsReadiness, ApsResult, LearnerProfile, SubjectMark, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'
import { getApsReadiness, validateProfile } from './profileValidation'
import { calculateUpAps } from './upAps'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] =>
  profile.subjects
    .filter((s): s is SubjectMark & { mark: number } => typeof s.mark === 'number')
    .map((s) => ({ subject: s.subject, mark: s.mark }))

/** Standard NSC 7-point band */
export const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** Extended 8-point band used by UKZN & NWU (A+ for 90%+) */
export const band8 = (pct: number): number => (pct >= 90 ? 8 : band7(pct))

const witsScale = (pct: number, kind: 'core' | 'lo' | 'other'): number => {
  if (kind === 'lo') return pct >= 90 ? 4 : pct >= 80 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 1 : 0
  if (kind === 'other') return pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : 0
  // English & Maths: base band +2 bonus from 60% up (Maths Lit does not get the bonus)
  const base = pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : 0
  return pct >= 60 ? base + 2 : base
}

const uwcScale = (pct: number, kind: 'core' | 'lo' | 'other'): number => {
  if (kind === 'lo') return pct >= 90 ? 3 : pct >= 80 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 2 : pct >= 50 ? 2 : pct >= 40 ? 1 : pct >= 30 ? 1 : pct >= 20 ? 1 : 0
  if (kind === 'other') return pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : pct >= 20 ? 1 : 0
  return pct >= 90 ? 15 : pct >= 80 ? 13 : pct >= 70 ? 11 : pct >= 60 ? 9 : pct >= 50 ? 7 : pct >= 40 ? 5 : pct >= 30 ? 3 : pct >= 20 ? 1 : 0
}

const isEnglish = (s: string) => ENGLISH.includes(s)
const isMaths = (s: string) => s === 'maths'
const isLO = (s: string) => s === 'life-orientation'
const isAP = (s: string) => s.startsWith('ap-')

function baseResult(uni: University, readiness: ApsReadiness): ApsResult {
  return { uni, readiness, total: 0, max: uni.max, counted: [], excluded: [], notes: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(uni: University, profile: LearnerProfile): ApsResult {
  const inputState = getApsReadiness(uni, profile)
  const res = baseResult(uni, inputState.status)
  res.notes.push(...inputState.messages)

  // Only fully entered profiles may be calculated. A review-required method may
  // be calculated internally for QA, but the UI and matching layer must not
  // expose its number as an admissions decision.
  if (inputState.status !== 'ready') {
    return res
  }

  const marks = validMarks(profile)
  if (marks.length === 0) {
    res.notes.push('Add your subject marks to see a score.')
    return res
  }

  const sortedByMark = [...marks].sort((a, b) => b.mark - a.mark)

  switch (uni.method) {
    case 'pending': {
      res.notes.push('The official APS method for this institution has not yet been verified. No score is displayed to avoid misleading you. Open the official prospectus for the current selection rules.');
      return res;
    }
    case 'uct': {
      // 6 best excluding LO and AP subjects; <40% counts as 0; English must be included
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (chosen.includes(m)) continue
        chosen.push(m)
      }
      for (const m of chosen) {
        const pts = m.mark >= 40 ? m.mark : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        if (m.mark < 40) res.notes.push(`${subjectLabel(m.subject)} is below 40% and scores 0 at UCT — rescuing it above 40% is your biggest win.`)
      }
      const excludedPool = marks.filter((m) => !chosen.includes(m))
      for (const m of excludedPool.slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation never counts at UCT' : 'Outside your best 6' })
      }
      res.total = res.counted.reduce((s, c) => s + c.points, 0)
      if (!english) res.notes.push('UCT requires English — add your English mark.')
      res.notes.push('At UCT every percentage point counts; some faculties double-count Maths & Physical Sciences or add NBTs.')
      return res
    }

    case 'wits': {
      // All 7 subjects count. English + Maths get the weighted column (Maths Lit = other).
      let total = 0
      for (const m of sortedByMark) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = witsScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        total += pts
      }
      res.total = total
      res.notes.push('English and Mathematics get bonus points from 60% up at Wits — a 59%→60% jump is worth 3 points.')
      res.notes.push('Life Orientation counts for up to 4 points at Wits (unlike most universities).')
      return res
    }

    case 'uwc': {
      let total = 0
      for (const m of sortedByMark) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = uwcScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        total += pts
      }
      res.total = total
      res.notes.push('English and Mathematics are weighted up to 15 points each at UWC.')
      return res
    }

    case 'maties': {
      // Best language + 5 best other 20-credit subjects, excluding LO. Result = average %.
      const noLO = sortedByMark.filter((m) => !isLO(m.subject))
      const language = noLO.filter((m) => LANGUAGES.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (language) chosen.push(language)
      for (const m of noLO) {
        if (chosen.length >= 6) break
        if (chosen.includes(m)) continue
        chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const sum = chosen.reduce((s, c) => s + c.mark, 0)
      res.total = chosen.length ? Math.round((sum / chosen.length) * 10) / 10 : 0
      if (!language) res.notes.push('Stellenbosch requires your best language mark (English or Afrikaans HL).')
      res.notes.push('Stellenbosch uses your average percentage — there are no band boundaries, so steady improvement everywhere pays.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation never counts at Stellenbosch' : 'Outside the best 6' })
      }
      return res
    }

    case 'nwu': {
      // NWU 2027 prospectus: six best subjects; Life Orientation excluded.
      const chosen = sortedByMark
        .filter((mark) => !isLO(mark.subject) && !isAP(mark.subject))
        .slice(0, 6)
      for (const mark of chosen) {
        res.counted.push({ subject: mark.subject, mark: mark.mark, points: band7(mark.mark) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      for (const mark of marks.filter((item) => !chosen.includes(item))) {
        res.excluded.push({
          subject: mark.subject,
          mark: mark.mark,
          reason: isLO(mark.subject) ? 'Life Orientation is excluded from NWU APS' : 'Outside the six highest subjects',
        })
      }
      res.notes.push('NWU 2027 calculates APS from the six best subjects, excluding Life Orientation. Programme-specific subject minimums are checked separately.')
      return res
    }

    case 'up': {
      const result = calculateUpAps(marks)
      res.counted.push(...result.counted)
      res.excluded.push(...result.excluded)
      res.total = result.total
      res.notes.push('UP counts six recognised 20-credit subjects on the NSC 1–7 scale. Life Orientation is excluded. Programme-specific English, Mathematics and science requirements are checked separately.')
      return res
    }

    case 'standard7':
    case 'standard8': {
      const band = uni.method === 'standard8' ? band8 : band7
      const pool = sortedByMark.filter((m) => !isLO(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const mathsAny = pool.filter((m) => MATHS_ANY.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      for (const must of [english, mathsAny]) {
        if (must && !chosen.includes(must)) chosen.push(must)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (chosen.includes(m)) continue
        chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band(m.mark) })
      res.total = res.counted.reduce((s, c) => s + c.points, 0)
      if (!english) res.notes.push(`${uni.short} requires English (HL or FAL) in your APS — add it.`)
      if (!mathsAny) res.notes.push(`${uni.short} requires Mathematics or Mathematical Literacy in your APS — add it.`)
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation does not count here' : 'Outside the best 6' })
      }
      if (uni.method === 'standard8') res.notes.push(`${uni.short} awards an 8th point for 90%+ — an A+ is worth more than an A.`)
      return res
    }
  }
}

/** Best mark the learner has in any of the given subject keys */
export const bestIn = (profile: LearnerProfile, keys: string[]): Mark | undefined =>
  validMarks(profile)
    .filter((m) => keys.includes(m.subject))
    .sort((a, b) => b.mark - a.mark)[0]

/** NSC pass type from the standard-scale APS (English + Maths gates applied) */
export function matricPassType(profile: LearnerProfile): { type: string; aps: number; qualifies: boolean; detail: string } {
  const validation = validateProfile(profile)
  if (!validation.valid) {
    return {
      type: 'Check your marks',
      aps: 0,
      qualifies: false,
      detail: validation.errors.join(' '),
    }
  }

  const enteredMarks = validMarks(profile)
  const homeLanguages = enteredMarks.filter((mark) => mark.subject.endsWith('-hl'))
  if (enteredMarks.length > 7) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'More than seven subject marks are entered. Confirm the official seven-subject NSC package before estimating a pass level; no estimate is shown.',
    }
  }
  if (homeLanguages.length > 1) {
    return {
      type: 'Review required',
      aps: 0,
      qualifies: false,
      detail: 'More than one Home Language subject is entered. Choose the Home Language used for your NSC pass pattern before estimating access.',
    }
  }
  const marks = enteredMarks.slice(0, 7)
  const pool = marks.filter((m) => !isLO(m.subject))
  const english = marks.filter((m) => ENGLISH.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
  const homeLanguage = marks.find((m) => m.subject.endsWith('-hl') && !isLO(m.subject))
  const aps6 = pool
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((s, m) => s + band7(m.mark), 0)

  if (marks.length < 7) {
    return {
      type: '7 subjects needed',
      aps: aps6,
      qualifies: false,
      detail: `Enter all 7 subject results to estimate your NSC pass level. You have entered ${marks.length} of 7. A zero is a valid mark; leave a field blank only when you have not entered that result.`,
    }
  }

  const otherSubjects = marks.filter((m) => !isLO(m.subject) && m !== homeLanguage)
  const homeLanguageOk = (homeLanguage?.mark ?? 0) >= 40
  const loltOk = (english?.mark ?? 0) >= 30
  const atLeastSix = marks.filter((m) => m.mark >= 30).length >= 6
  const otherAt40 = otherSubjects.filter((m) => m.mark >= 40).length
  const otherAt50 = otherSubjects.filter((m) => m.mark >= 50).length
  const otherAt30 = otherSubjects.filter((m) => m.mark >= 30).length

  let type = 'Not yet meeting NSC pass criteria'
  let detail = 'The entered marks do not currently meet the minimum NSC certificate pass pattern. Check every subject result and the official rules.'
  let qualifies = false

  if (homeLanguageOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix) {
    type = 'National Senior Certificate'
    detail = 'Estimated NSC pass pattern: 40% in a Home Language, 40% in two other subjects, 30% in three other subjects, and at least 6 of 7 subjects at 30% or higher.'
    qualifies = true
  }

  if (homeLanguageOk && loltOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix) {
    type = 'Higher Certificate access'
    detail = 'Estimated minimum pattern: NSC pass, 30% in English (used here as the language-of-learning proxy), 40% in two other subjects and 30% in three other subjects.'
    qualifies = true
  }

  if (homeLanguageOk && loltOk && otherAt40 >= 3 && otherAt30 >= 4 && atLeastSix) {
    type = 'Diploma access'
    detail = 'Estimated minimum pattern: 40% in a Home Language, 40% in three other subjects, 30% in the language of learning and teaching (English is used here as a proxy), another subject at 30%, and at least 6 of 7 passed.'
    qualifies = true
  }

  if (homeLanguageOk && loltOk && otherAt50 >= 4 && otherAt30 >= 5 && atLeastSix) {
    type = "Bachelor's Degree access"
    detail = 'Estimated minimum pattern: 40% in a Home Language, 50% in four other subjects, 30% in the language of learning and teaching (English is used here as a proxy), another subject at 30%, and at least 6 of 7 passed.'
    qualifies = true
  }

  if (!homeLanguage) detail += ' Add/identify the subject you took at Home Language level; the app cannot infer it from an FAL result.'
  else if (!homeLanguageOk) detail += ' Your Home Language mark is below 40%.'
  if (!english || !loltOk) detail += ' The English mark used as the language-of-learning proxy is below 30% or missing.'

  if (enteredMarks.length > 7) detail += ' The first 7 entered subject marks are used for this estimate.'
  return { type, aps: aps6, qualifies, detail }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validateProfile(profile).valid && validMarks(profile).length > 0
