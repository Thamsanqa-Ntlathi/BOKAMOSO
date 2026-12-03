import type { ApsResult, LearnerProfile, SubjectMark, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] =>
  profile.subjects
    .filter(
      (s): s is SubjectMark & { mark: number } =>
        typeof s.mark === 'number' && Number.isFinite(s.mark) && s.mark >= 0 && s.mark <= 100,
    )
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

function baseResult(uni: University): ApsResult {
  return { uni, total: 0, max: uni.max, complete: false, counted: [], excluded: [], notes: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(uni: University, profile: LearnerProfile): ApsResult {
  const marks = validMarks(profile)
  const res = baseResult(uni)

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
      // Wits uses the best seven subjects, including English and Life Orientation.
      const english = sortedByMark.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const lo = sortedByMark.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      if (lo && !chosen.includes(lo)) chosen.push(lo)
      for (const m of sortedByMark) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = witsScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && lo && chosen.length === 7)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; Wits requires English.')
      if (!lo) res.notes.push('Add your Life Orientation mark; Wits includes it in the seven-subject score.')
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more subject mark(s) to calculate the full Wits score.`)
      res.notes.push('Wits scores the best seven subjects, including English and Life Orientation. English and Mathematics receive the enhanced points scale; faculty-specific requirements still apply.')
      return res
    }

    case 'uwc': {
      // The published weighted system has seven components: English, Maths/Maths Lit,
      // Life Orientation and the four other best subjects.
      const english = sortedByMark.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const maths = sortedByMark.filter((m) => MATHS_ANY.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const lo = sortedByMark.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      for (const must of [english, maths, lo]) {
        if (must && !chosen.includes(must)) chosen.push(must)
      }
      for (const m of sortedByMark) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || MATHS_ANY.includes(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = uwcScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && maths && lo && chosen.length === 7)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; it is a weighted component at UWC.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy; it is a weighted component at UWC.')
      if (!lo) res.notes.push('Add Life Orientation; it is included in UWC’s weighted points system.')
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more subject mark(s) to calculate the full UWC score.`)
      res.notes.push('UWC weights English and Mathematics/Mathematical Literacy, includes Life Orientation, and counts four other subjects.')
      return res
    }

    case 'maties': {
      // Best language + five other 20-credit subjects, excluding LO.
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
      const sum = chosen.reduce((s, item) => s + item.mark, 0)
      res.total = chosen.length ? Math.round((sum / chosen.length) * 10) / 10 : 0
      res.complete = Boolean(language && chosen.length === 6)
      if (!language) res.notes.push('Add a language mark; Stellenbosch requires a language component in the calculation.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full Stellenbosch score.`)
      res.notes.push('This is a provisional average of the best language plus five other eligible subjects; programme-specific rules and subject credit exclusions must be checked.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the selected six' })
      }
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
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && mathsAny && chosen.length === 6)
      if (!english) res.notes.push(`${uni.short} requires English (HL or FAL) in the six-subject calculation — add it.`)
      if (!mathsAny) res.notes.push(`${uni.short} requires Mathematics or Mathematical Literacy in the six-subject calculation — add it.`)
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full ${uni.short} score.`)
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the best 6' })
      }
      if (uni.method === 'standard8') res.notes.push(`${uni.short} awards an 8th point for 90%+ — an A+ is worth more than an A.`)
      return res
    }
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
export function matricPassType(profile: LearnerProfile): { type: string; aps: number; qualifies: boolean } {
  const marks = validMarks(profile)
  const pool = marks.filter((m) => !isLO(m.subject))
  const english = bestIn(profile, ENGLISH)
  const maths = bestIn(profile, MATHS_ANY)
  const aps6 = pool
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((s, m) => s + band7(m.mark), 0)
  const engOk = (english?.mark ?? 0) >= 40
  const mathsOk = (maths?.mark ?? 0) >= 30
  let type = 'Below Higher Certificate'
  if (aps6 >= 15 && engOk && mathsOk) type = 'Higher Certificate'
  if (aps6 >= 18 && engOk && (maths?.mark ?? 0) >= 40) type = 'Diploma'
  if (aps6 >= 23 && engOk && (maths?.mark ?? 0) >= 40) type = "Bachelor's Degree"
  return { type, aps: aps6, qualifies: type !== 'Below Higher Certificate' }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
