import type { ApsResult, LearnerProfile, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] => {
  // A subject can contribute only once. Keep the strongest recorded mark if
  // a legacy profile or an edited saved profile contains duplicate subject rows.
  const bestBySubject = new Map<string, Mark>()
  for (const subject of profile.subjects) {
    if (typeof subject.mark !== 'number' || subject.mark < 0) continue
    const mark = Math.min(100, Math.max(0, subject.mark))
    const previous = bestBySubject.get(subject.subject)
    if (!previous || mark > previous.mark) bestBySubject.set(subject.subject, { subject: subject.subject, mark })
  }
  return [...bestBySubject.values()]
}

/** Standard NSC 7-point band */
export const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** Extended 8-point band used by UKZN & NWU (A+ for 90%+) */
export const band8 = (pct: number): number => (pct >= 90 ? 8 : band7(pct))

/** CUT's published NSC scale: 2 points starts at 30%, then 3–8 through 90%+. */
const cutBand = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

/** UFH's scale gives zero below 30%, then 2–8 points from 30% to 100%. */
const ufhBand = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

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
const isLanguage = (s: string) => LANGUAGES.includes(s)

function chooseRequiredFirst(pool: Mark[], requiredSubjects: string[], limit: number): Mark[] {
  const chosen: Mark[] = []
  for (const subject of requiredSubjects) {
    const mark = pool.find((item) => item.subject === subject)
    if (mark && !chosen.includes(mark) && chosen.length < limit) chosen.push(mark)
  }
  for (const mark of pool) {
    if (chosen.length >= limit) break
    if (!chosen.includes(mark)) chosen.push(mark)
  }
  return chosen
}

function baseResult(uni: University, max = uni.max): ApsResult {
  return { uni, total: 0, max, counted: [], excluded: [], notes: [] }
}

function apsMaximum(method: University['method']): number {
  if (method === 'cputMathAccounting') return 80
  if (method === 'cputBest6' || method === 'cputMathScience') return 60
  return 0
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(uni: University, profile: LearnerProfile, requiredSubjects: string[] = [], methodOverride?: University['method']): ApsResult {
  const method = methodOverride ?? uni.method
  const marks = validMarks(profile)
  const res = baseResult(uni, method.startsWith('cput') ? apsMaximum(method) : uni.max)

  if (marks.length === 0) {
    res.notes.push('Add your subject marks to see a score.')
    return res
  }

  const sortedByMark = [...marks].sort((a, b) => b.mark - a.mark)

  switch (method) {
    case 'cputBest6': {
      // CPUT Method 1: six highest raw percentages, including required subjects, excluding LO; divide by 10.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseRequiredFirst(pool, requiredSubjects, 6)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark / 10 })
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (chosen.length < 6) res.notes.push(`APS estimate incomplete: CPUT Method 1 needs six subjects; only ${chosen.length} are entered.`)
      res.notes.push('CPUT Method 1 adds the six highest raw subject percentages, including programme-required subjects, and divides by 10. Life Orientation is excluded.')
      return res
    }

    case 'cputMathScience': {
      // CPUT Method 2: English + Mathematics x2 + Physical Sciences x2 + next-best subject, divided by 10.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const mathematics = pool.find((m) => m.subject === 'maths')
      const physicalSciences = pool.find((m) => m.subject === 'physical-sciences')
      const core = [english, mathematics, physicalSciences].filter((m): m is Mark => Boolean(m))
      const remainder = pool.filter((m) => !core.includes(m)).sort((a, b) => b.mark - a.mark)
      const requiredRemainder = requiredSubjects.filter((subject) => !core.some((m) => m.subject === subject))
      const selectedRemainder = chooseRequiredFirst(remainder, requiredRemainder, 1)
      const nextBest = selectedRemainder[0]
      const chosen = [...core, ...(nextBest ? [nextBest] : [])]
      for (const m of chosen) {
        const weight = m === mathematics || m === physicalSciences ? 2 : 1
        res.counted.push({ subject: m.subject, mark: m.mark, points: (m.mark * weight) / 10 })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (!english || !mathematics || !physicalSciences || !nextBest) res.notes.push(`APS estimate incomplete: CPUT Method 2 requires English, Mathematics, Physical Sciences and one other subject; ${chosen.length} of 4 components are entered.`)
      res.notes.push('CPUT Method 2 weights Mathematics and Physical Sciences twice, then adds English and the next-highest eligible subject; the total is divided by 10. Life Orientation is excluded.')
      return res
    }

    case 'cputMathAccounting': {
      // CPUT Method 3: English + Mathematics x2 + Accounting x2 + next three subjects, divided by 10.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const mathematics = pool.find((m) => m.subject === 'maths')
      const accounting = pool.find((m) => m.subject === 'accounting')
      const core = [english, mathematics, accounting].filter((m): m is Mark => Boolean(m))
      const remainder = pool.filter((m) => !core.includes(m)).sort((a, b) => b.mark - a.mark)
      const requiredRemainder = requiredSubjects.filter((subject) => !core.some((m) => m.subject === subject))
      const nextThree = chooseRequiredFirst(remainder, requiredRemainder, 3)
      const chosen = [...core, ...nextThree]
      for (const m of chosen) {
        const weight = m === mathematics || m === accounting ? 2 : 1
        res.counted.push({ subject: m.subject, mark: m.mark, points: (m.mark * weight) / 10 })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (!english || !mathematics || !accounting || nextThree.length < 3) res.notes.push(`APS estimate incomplete: CPUT Method 3 requires English, Mathematics, Accounting and three other subjects; ${chosen.length} of 6 components are entered.`)
      res.notes.push('CPUT Method 3 weights Mathematics and Accounting twice, then adds English and the three next-highest eligible subjects; the total is divided by 10. Life Orientation is excluded.')
      return res
    }

    case 'ufs': {
      // UFS 2027: six academic subjects + one LO point at 60% or higher.
      // The prospectus awards no points for an academic subject below 30%.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseRequiredFirst(pool, requiredSubjects, 6)
      for (const m of chosen) {
        const points = m.mark >= 30 ? band8(m.mark) : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points })
      }
      const lifeOrientation = marks.find((m) => isLO(m.subject))
      if (lifeOrientation && lifeOrientation.mark >= 60) {
        res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: 1 })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Your UFS AP currently uses ${chosen.length} of the 6 academic subjects required for a complete estimate.`)
      if (lifeOrientation && lifeOrientation.mark < 60) res.notes.push('Life Orientation adds 1 point only from 60% (UFS Level 5) upwards.')
      res.notes.push('UFS awards points for six academic subjects; a mark below 30% earns 0 points. Life Orientation adds one point from 60% onwards.')
      return res
    }

    case 'tut': {
      // TUT 2027 excludes Life Orientation and NSC Level 1 (0–29%).
      // The six highest remaining subjects score from 2 to 7 points.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 30)
      const chosen = chooseRequiredFirst(pool, requiredSubjects, 6)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`TUT requires six recognised subjects; the current estimate includes ${chosen.length} subjects at NSC Level 2 or higher.`)
      res.notes.push('Life Orientation and subjects below 30% (NSC Level 1) are excluded. The six highest remaining subjects are scored on the TUT APS conversion table.')
      return res
    }

    case 'univen': {
      // UNIVEN 2027: seven highest subjects, excluding LO and every result below 40%.
      // The prospectus converts percentages continuously to points (e.g. 65% = 6.5).
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 40)
      const chosen = pool.slice(0, 7)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark / 10 })
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (chosen.length < 7) res.notes.push(`UNIVEN needs seven eligible subjects at 40% or higher; the current estimate includes ${chosen.length}.`)
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded at UNIVEN' : m.mark < 40 ? 'UNIVEN excludes subjects below 40%' : 'Outside the seven highest eligible subjects',
        })
      }
      res.notes.push('UNIVEN 2027 scores each of the seven highest subjects continuously (for example, 65% = 6.5 points). Life Orientation and results below 40% are excluded. If more than seven eligible subjects are entered, only the seven highest are used.')
      return res
    }

    case 'rhodes': {
      // Rhodes 2027: six counted subjects; percentages are divided by 10.
      // English and programme-required subjects are included; LO and marks <40 are excluded.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 40)
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      const requiredRemainder = requiredSubjects.filter((subject) => !chosen.some((m) => m.subject === subject))
      const remainingPool = pool.filter((m) => !chosen.includes(m))
      chosen.push(...chooseRequiredFirst(remainingPool, requiredRemainder, 6 - chosen.length))
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark / 10 })
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (chosen.length < 6) res.notes.push(`Rhodes needs six eligible subjects for a complete APS; this estimate includes ${chosen.length}.`)
      if (!english) res.notes.push('Rhodes requires English as one of the counted subjects; enter English Home Language or First Additional Language.')
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded from Rhodes points (but 50% is required for acceptance)' : m.mark < 40 ? 'Rhodes does not award points below 40%' : 'Outside the six counted subjects',
        })
      }
      res.notes.push('Rhodes scores each of six subjects as its percentage divided by 10. English and programme-required subjects are included; Life Orientation does not score, and results below 40% receive no points. Life Orientation must still be at least 50% for acceptance.')
      return res
    }

    case 'ump': {
      // UMP: four compulsory subjects (English, another language, Mathematics/Maths Literacy, LO)
      // plus the three best electives. Life Orientation contributes half its normal points.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const best = (items: Mark[]) => items.sort((a, b) => b.mark - a.mark)[0]
      const english = best(pool.filter((m) => isEnglish(m.subject) && (!requiredSubjects.some((s) => isEnglish(s)) || requiredSubjects.includes(m.subject))))
      const otherLanguage = best(pool.filter((m) => isLanguage(m.subject) && !isEnglish(m.subject) && (!requiredSubjects.some((s) => isLanguage(s) && !isEnglish(s)) || requiredSubjects.includes(m.subject))))
      const maths = best(pool.filter((m) => ['maths', 'maths-lit'].includes(m.subject) && (!requiredSubjects.some((s) => ['maths', 'maths-lit'].includes(s)) || requiredSubjects.includes(m.subject))))
      const core = [english, otherLanguage, maths].filter((m): m is Mark => Boolean(m))
      const coreSubjects = new Set(core.map((m) => m.subject))
      const requiredElectives = requiredSubjects.filter((subject) => !isLO(subject) && !coreSubjects.has(subject))
      const electivePool = pool.filter((m) => !coreSubjects.has(m.subject))
      const electives = chooseRequiredFirst(electivePool, requiredElectives, 3)
      const chosen = [...core, ...electives]
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      const lifeOrientation = marks.find((m) => isLO(m.subject))
      if (lifeOrientation) {
        res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: band7(lifeOrientation.mark) / 2 })
      } else {
        res.notes.push('UMP includes Life Orientation as one of the prescribed seven subjects; enter its mark to complete the APS.')
      }
      if (!english) res.notes.push('UMP requires English as the language of learning and teaching; add an English Home Language or First Additional Language mark.')
      if (!otherLanguage) res.notes.push('UMP requires a second recognised language as one of the prescribed subjects; add another language mark.')
      if (!maths) res.notes.push('UMP requires Mathematics or Mathematical Literacy as one of the prescribed subjects.')
      if (electives.length < 3) res.notes.push(`UMP needs three recognised elective subjects; the current estimate includes ${electives.length}.`)
      if (requiredElectives.some((subject) => !electives.some((m) => m.subject === subject))) {
        res.notes.push('One or more programme-prescribed elective subjects are missing from the counted UMP subjects.')
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      res.notes.push('UMP uses four compulsory subjects (two languages, Mathematics or Mathematical Literacy, and Life Orientation) plus the three best electives. Life Orientation is scored at half its normal 1–7 NSC points. This formula is enabled only for UMP programmes whose prescribed subject pattern is verified in Bokamoso.')
      return res
    }
    case 'pending': {
      res.notes.push('The official APS method for this institution has not yet been verified. No score is displayed to avoid misleading you. Open the official prospectus for the current selection rules.');
      return res;
    }
    case 'nmu': {
      // NMU 2027 Applicant Score: six subjects as raw percentages, LO excluded.
      // The compulsory subjects are Home Language, First Additional Language,
      // and Mathematics / Mathematical Literacy / Technical Mathematics.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const homeLanguage = pool
        .filter((m) => m.subject.endsWith('-hl'))
        .sort((a, b) => b.mark - a.mark)[0]
      const firstAdditional = pool
        .filter((m) => m.subject.endsWith('-fal'))
        .sort((a, b) => b.mark - a.mark)[0]
      const mathematics = pool
        .filter((m) => MATHS_ANY.includes(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const compulsory = [homeLanguage, firstAdditional, mathematics]
        .filter((m): m is Mark => Boolean(m))
      const required = requiredSubjects.filter((subject) => !isLO(subject))
      const chosen = chooseRequiredFirst(pool, [...compulsory.map((m) => m.subject), ...required], 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (!homeLanguage) res.notes.push('NMU requires a Home Language among the six subjects; enter a Home Language result.')
      if (!firstAdditional) res.notes.push('NMU requires a First Additional Language among the six subjects; enter a First Additional Language result.')
      if (!mathematics) res.notes.push('NMU requires Mathematics, Mathematical Literacy or Technical Mathematics among the six subjects.')
      if (chosen.length < 6) res.notes.push('NMU requires six 20-credit subjects; the current Applicant Score includes ' + chosen.length + '.')
      if (required.some((subject) => !chosen.some((m) => m.subject === subject))) {
        res.notes.push('One or more programme-required subjects could not be included in the NMU Applicant Score.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded from the six-subject Applicant Score' : isAP(m.subject) ? 'Advanced Programme subjects are not NSC 20-credit subjects' : 'Outside the six required/counting subjects',
        })
      }
      res.notes.push('NMU adds the actual percentages for six NSC 20-credit subjects (maximum 600). The six include Home Language, First Additional Language and Mathematics/Mathematical Literacy/Technical Mathematics. With eight or more subjects, programme-required subjects are included before the next-highest subjects. Life Orientation is excluded.')
      res.notes.push('NMU may add 7 points for applicants from quintile 1–3 schools who have at least 50% in Life Orientation. This optional bonus is not included because Bokamoso does not collect school quintile information.')
      return res
    }

    case 'ufh': {
      // UFH counts the seven NSC subjects. There are six academic subjects
      // and Life Orientation, which is capped at four APS points.
      const academic = marks.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = academic.slice(0, 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: ufhBand(m.mark) })
      }
      const lifeOrientation = marks.find((m) => isLO(m.subject))
      if (lifeOrientation) {
        res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: Math.min(4, ufhBand(lifeOrientation.mark)) })
      } else {
        res.notes.push('UFH includes Life Orientation as one of the seven NSC subjects; enter its mark to complete the APS.')
      }
      if (chosen.length < 6) res.notes.push(`UFH needs six academic NSC subjects; the current estimate includes ${chosen.length}.`)
      if (academic.length > 6) res.notes.push('More than six academic subjects were entered. UFH scores the seven subjects on the NSC certificate; confirm which six academic subjects form the learner’s seven results before relying on this estimate.')
      if (academic.length > 6) {
        // A best-six assumption is not documented for UFH; preserve the entry order and gate eligibility.
        res.notes.push('APS estimate incomplete: confirm the exact seven NSC subjects to be scored.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme results are not NSC subjects' : 'UFH counts the six academic subjects on the NSC certificate' })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.notes.push('UFH allocates points to each of the seven NSC subjects. Its conversion is 0 points below 30%, then 2–8 points from 30–39% to 90–100%. Life Orientation is capped at 4 points, even when the mark is above 60%.')
      return res
    }

    case 'cut': {
      // CUT's 2026 calendar states six best NSC subjects plus one Life Orientation point.
      // Its current admission-points page confirms the 8-point scale and LO cap of one point.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: cutBand(m.mark) })
      }
      const lifeOrientation = marks.find((m) => isLO(m.subject))
      if (lifeOrientation) {
        res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: 1 })
      } else {
        res.notes.push('CUT includes Life Orientation in the final score; enter its mark to complete the calculation.')
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`CUT needs six academic subjects; the current estimate includes ${chosen.length}.`)
      const english = marks.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      if (!english || english.mark < 50) res.notes.push('CUT generally requires at least 50% in English (Home Language or First Additional Language), separately from the APS.')
      for (const m of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isAP(m.subject) ? 'Advanced Programme subjects are not included in the six NSC subjects' : 'Outside the six best academic subjects',
        })
      }
      res.notes.push('CUT adds the six best academic subject scores on its 8-point scale and one Life Orientation point (maximum one, regardless of percentage). The live CUT guidance also states a general minimum of 27 points and English at 50%; individual programmes may require more or add selection tests.')
      return res
    }

    case 'uct': {
      // 6 best excluding LO and AP subjects; <40% counts as 0; English must be included
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      const remainingRequired = requiredSubjects.filter((subject) => !chosen.some((m) => m.subject === subject))
      const remainingPool = pool.filter((m) => !chosen.includes(m))
      chosen.push(...chooseRequiredFirst(remainingPool, remainingRequired, 6 - chosen.length))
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
      res.notes.push('UCT counts English and any programme-required subjects among the six APS subjects. Some faculties also apply faculty points, weighting or NBT requirements.')
      return res
    }

    case 'wits': {
      // Wits applies its weighted scale to the seven NSC certificate subjects.
      // AP subjects are not NSC subjects; the app will not assume which seven
      // to use if more than seven recognised NSC marks have been entered.
      const nsCSubjects = marks.filter((m) => !isAP(m.subject))
      const chosen = nsCSubjects.slice(0, 7)
      let total = 0
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = witsScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        total += pts
      }
      res.total = total
      if (nsCSubjects.length !== 7) {
        res.notes.push(`APS estimate incomplete: Wits counts the seven subjects on the NSC certificate; ${nsCSubjects.length} recognised NSC subject marks are currently entered. Keep the actual seven certificate subjects in the profile.`)
      }
      for (const m of marks.filter((m) => isAP(m.subject))) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Advanced Programme results are not part of the seven NSC subjects used in this APS' })
      }
      res.notes.push('English and Mathematics get bonus points from 60% up at Wits — a 59%→60% jump is worth 3 points.')
      res.notes.push('Life Orientation counts for up to 4 points at Wits (unlike most universities).')
      return res
    }

    case 'uwc': {
      const nsCSubjects = marks.filter((m) => !isAP(m.subject))
      const chosen = nsCSubjects.slice(0, 7)
      let total = 0
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        const pts = uwcScale(m.mark, kind)
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        total += pts
      }
      res.total = total
      if (nsCSubjects.length !== 7) {
        res.notes.push(`APS estimate incomplete: UWC counts the seven subjects on the NSC certificate; ${nsCSubjects.length} recognised NSC subject marks are currently entered. Keep the actual seven certificate subjects in the profile.`)
      }
      for (const m of marks.filter((m) => isAP(m.subject))) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Advanced Programme results are not part of the seven NSC subjects used in this APS' })
      }
      res.notes.push('English and Mathematics are weighted up to 15 points each at UWC.')
      return res
    }

    case 'maties': {
      // Best language + 5 best other 20-credit subjects, excluding LO. Result = average %.
      const noLO = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const language = noLO
        .filter((m) => isEnglish(m.subject) || m.subject === 'afrikaans-hl' || m.subject === 'afrikaans-fal')
        .sort((a, b) => b.mark - a.mark)[0]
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
      if (!language) res.notes.push('Stellenbosch requires the better of English or Afrikaans (Home or First Additional Language) as its language-of-learning mark.')
      res.notes.push('Stellenbosch uses your average percentage — there are no band boundaries, so steady improvement everywhere pays.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation never counts at Stellenbosch' : 'Outside the best 6' })
      }
      return res
    }


    case 'top6Standard7':
    case 'top6Standard8': {
      // Used only where the institution documents a six-subject formula without
      // a universal English/Maths requirement. Programme-required subjects are
      // pulled into the six when the official rules say they form part of APS.
      const band = method === 'top6Standard8' ? band8 : band7
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseRequiredFirst(pool, requiredSubjects, 6)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded' : 'Outside the six recognised subjects',
        })
      }
      if (chosen.length < 6) res.notes.push(`Your score currently uses ${chosen.length} of the 6 subjects required for a complete APS estimate.`)
      if (method === 'top6Standard7') {
        res.notes.push('The standard NSC 1–7 bands are used; programme-specific subject minimums are checked separately.')
      } else {
        res.notes.push('The institution uses an 8-point band: 90%+ earns 8 points. Programme-specific subject minimums are checked separately.')
      }
      return res
    }

    case 'wsu': {
      // WSU Category 1 is English plus one other language. Category 2 is the
      // four highest remaining subjects, excluding Life Orientation and both
      // Category 1 languages; programme-required subjects must be in Category 2.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const otherLanguage = pool
        .filter((m) => isLanguage(m.subject) && !isEnglish(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const languages = [english, otherLanguage].filter((m): m is Mark => Boolean(m))
      const category1Subjects = new Set(languages.map((m) => m.subject))
      const category2Pool = pool.filter((m) => !category1Subjects.has(m.subject))
      const category2 = chooseRequiredFirst(category2Pool, requiredSubjects, 4)
      const chosen = [...languages, ...category2]
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (!english) res.notes.push('WSU Category 1 requires English; add an English Home Language or First Additional Language mark.')
      if (!otherLanguage) res.notes.push('WSU Category 1 also requires a second language subject; the current total is incomplete until it is entered.')
      if (category2.length < 4) res.notes.push(`Your WSU Category 2 currently contains ${category2.length} of 4 subjects.`)
      if (requiredSubjects.some((subject) => !category1Subjects.has(subject) && !category2.some((m) => m.subject === subject))) {
        res.notes.push('A programme-required subject is missing from your entered marks and could not be included in Category 2.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded' : category1Subjects.has(m.subject) ? 'Counted in Category 1' : 'Outside the four Category 2 subjects',
        })
      }
      res.notes.push('WSU uses English plus one other language, then the four highest remaining subjects; required programme subjects must be among those four.')
      return res
    }

    case 'standard7':
    case 'standard8': {
      const band = uni.method === 'standard8' ? band8 : band7
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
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
      if (method === 'standard8') res.notes.push(`${uni.short} awards an 8th point for 90%+ — an A+ is worth more than an A.`)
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
  const enteredMarks = validMarks(profile).filter((m) => !isAP(m.subject))
  const marks = enteredMarks
  const pool = marks.filter((m) => !isLO(m.subject))
  const english = marks.filter((m) => ENGLISH.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
  const homeLanguage = marks
    .filter((m) => m.subject.endsWith('-hl') && !isLO(m.subject))
    .sort((a, b) => b.mark - a.mark)[0]
  const aps6 = pool
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((s, m) => s + band7(m.mark), 0)

  if (marks.length !== 7) {
    const tooMany = marks.length > 7
    return {
      type: tooMany ? 'Select your 7 NSC subjects' : '7 subjects needed',
      aps: aps6,
      qualifies: false,
      detail: tooMany
        ? `You have entered ${marks.length} recognised NSC subjects. Enter only the seven subjects recorded on your NSC certificate so the national pass estimate uses the correct results; Bokamoso will not guess which seven count. Advanced Programme results are excluded.`
        : `Enter all 7 subject results to estimate your NSC pass level. You have entered ${marks.length} of 7. A zero is a valid mark; leave a field blank only when you have not entered that result.`,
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
    detail = 'Estimated minimum pattern: 40% in a Home Language, 50% in four other subjects excluding Life Orientation, at least 30% in the language of learning and teaching, at least 30% in one further subject, and at least 6 of 7 subjects passed. English is used as a proxy for the institution’s language of learning and teaching.'
    qualifies = true
  }

  if (!homeLanguage) detail += ' Add/identify the subject you took at Home Language level; the app cannot infer it from an FAL result.'
  else if (!homeLanguageOk) detail += ' Your Home Language mark is below 40%.'
  if (!english || !loltOk) detail += ' The English mark used as the language-of-learning proxy is below 30% or missing.'


  return { type, aps: aps6, qualifies, detail }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
