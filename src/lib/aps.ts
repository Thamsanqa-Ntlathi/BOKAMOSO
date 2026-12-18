import type { ApsResult, LearnerProfile, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, MATHS_PURE, subjectLabel } from '@/data/subjects'

/** Number of decimal places needed to display an institution's official score. */
export function apsDisplayDecimals(method: University['method']): number {
  return method === 'maties' || method === 'rhodes' || method === 'univen' || method === 'cput' ? 1 : 0
}

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] => {
  const bestBySubject = new Map<string, Mark>()
  for (const item of profile.subjects) {
    if (item.mark === '') continue
    const mark = Number(item.mark)
    if (!Number.isFinite(mark) || mark < 0) continue
    const candidate = { subject: item.subject, mark: Math.min(100, mark) }
    const previous = bestBySubject.get(item.subject)
    if (!previous || candidate.mark > previous.mark) bestBySubject.set(item.subject, candidate)
  }
  return [...bestBySubject.values()]
}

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
  return { uni, complete: false, total: 0, max: uni.max, counted: [], excluded: [], notes: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
function chooseSubjects(
  pool: Mark[],
  requiredGroups: string[][] = [],
  limit = 6,
): { chosen: Mark[]; missingGroups: number[] } {
  const chosen: Mark[] = []
  const missingGroups: number[] = []
  // Programme-required subjects are kept in the institution's published basket.
  for (const [index, group] of requiredGroups.entries()) {
    // One subject can satisfy multiple rules, but must only be counted once.
    if (chosen.some((m) => group.includes(m.subject))) continue
    const required = pool
      .filter((m) => group.includes(m.subject) && !chosen.includes(m))
      .sort((a, b) => b.mark - a.mark)[0]
    if (required && chosen.length < limit) {
      chosen.push(required)
    } else {
      missingGroups.push(index)
    }
  }
  for (const mark of pool) {
    if (chosen.length >= limit) break
    if (!chosen.includes(mark)) chosen.push(mark)
  }
  return { chosen, missingGroups }
}

export function computeAps(
  uni: University,
  profile: LearnerProfile,
  requiredSubjectGroups: string[][] = [],
  includeLifeOrientation = false,
  cputApsMethod: 'method1' | 'method2' | 'method3' = 'method1',
): ApsResult {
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
    case 'cput': {
      // CPUT 2027 uses three programme-specific formulas. LO is excluded
      // from all three. The course record selects the published method.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const method = cputApsMethod
      const requiredGroups = method === 'method2'
        ? [MATHS_PURE, ['physical-sciences'], ENGLISH]
        : method === 'method3'
          ? [MATHS_PURE, ['accounting'], ENGLISH]
          : requiredSubjectGroups
      const { chosen: six, missingGroups } = chooseSubjects(pool, requiredGroups)
      const subjectCount = method === 'method1' ? 6 : method === 'method2' ? 4 : 6
      const chosen = six.slice(0, subjectCount)
      const weights = method === 'method2'
        ? new Map([['maths', 2], ['physical-sciences', 2]])
        : method === 'method3'
          ? new Map([['maths', 2], ['accounting', 2]])
          : new Map<string, number>()
      let weightedTotal = 0
      for (const m of chosen) {
        const weight = weights.get(m.subject) ?? 1
        const contribution = m.mark * weight
        weightedTotal += contribution
        res.counted.push({ subject: m.subject, mark: m.mark, points: contribution / 10 })
      }
      res.max = method === 'method3' ? 80 : 60
      res.total = Math.round((weightedTotal / 10) * 10) / 10
      res.complete = chosen.length === subjectCount && missingGroups.length === 0
      if (missingGroups.length > 0 || chosen.length < subjectCount) {
        res.notes.push(method === 'method1'
          ? 'CPUT Method 1 needs six eligible NSC subjects, with programme-required subjects included in the six.'
          : method === 'method2'
            ? 'CPUT Method 2 needs Mathematics, Physical Sciences, English and one further eligible subject.'
            : 'CPUT Method 3 needs Mathematics, Accounting, English and three further eligible subjects.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded from every CPUT APS method' : 'Outside the subject basket for this CPUT programme method',
        })
      }
      res.notes.push(method === 'method1'
        ? 'CPUT 2027 Method 1: add the six highest eligible subject percentages, including required subjects, then divide by 10. Maximum 60.'
        : method === 'method2'
          ? 'CPUT 2027 Method 2: double Mathematics and Physical Sciences, add English and the next-highest eligible subject, then divide by 10. Maximum 60.'
          : 'CPUT 2027 Method 3: double Mathematics and Accounting, add English and the next three highest eligible subjects, then divide by 10. Maximum 80.')
      res.notes.push('Life Orientation is excluded. Programme subject minimums and selection requirements are checked separately; meeting minimums does not guarantee admission.')
      return res
    }
    case 'nmu': {
      // NMU 2027 Applicant Score: six actual percentages, not banded APS points.
      // Home Language, First Additional Language and one maths route are compulsory.
      const homeGroup = marks.filter((m) => m.subject.endsWith('-hl')).map((m) => m.subject)
      const additionalGroup = marks.filter((m) => m.subject.endsWith('-fal')).map((m) => m.subject)
      const mathsGroup = [...MATHS_ANY, 'tech-maths']
      const fundamentalGroups = [homeGroup, additionalGroup, mathsGroup]
      const academicPool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const totalNscSubjects = marks.filter((m) => !isAP(m.subject)).length
      const isEightOrMore = totalNscSubjects >= 8
      const requiredGroups = isEightOrMore
        ? [...fundamentalGroups, ...requiredSubjectGroups]
        : fundamentalGroups
      const { chosen, missingGroups } = chooseSubjects(academicPool, requiredGroups)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const baseScore = res.counted.reduce((sum, item) => sum + item.points, 0)
      const lo = marks.find((m) => isLO(m.subject))
      const quintileKnown = Boolean(profile.schoolQuintile)
      const bonusEligible = ['1', '2', '3'].includes(profile.schoolQuintile ?? '') && Boolean(lo && lo.mark >= 50)
      res.total = baseScore + (bonusEligible ? 7 : 0)
      res.complete = chosen.length === 6 && missingGroups.length === 0 && totalNscSubjects >= 7 && quintileKnown && Boolean(lo)
      if (chosen.length < 6 || totalNscSubjects < 7) {
        res.notes.push('NMU needs six 20-credit subject results, including Home Language, First Additional Language and Mathematics, Mathematical Literacy or Technical Mathematics.')
      }
      if (missingGroups.length > 0) {
        res.notes.push('A required fundamental or programme-specific subject is missing from the six-subject Applicant Score basket.')
      }
      if (!lo) {
        res.notes.push('Enter Life Orientation. It is excluded from the six-subject score, but its presence is needed to confirm whether you have seven or eight-or-more NSC subjects and whether a quintile bonus applies.')
      }
      if (!quintileKnown) {
        res.notes.push('Select your public-school quintile to confirm whether the NMU 7-point bonus applies. The displayed score is the base score until this is known.')
      } else if (['1', '2', '3'].includes(profile.schoolQuintile ?? '') && lo && lo.mark < 50) {
        res.notes.push('The NMU quintile bonus does not apply because Life Orientation is below 50%.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject)
            ? 'Life Orientation is excluded from the six subjects; it can qualify for a quintile bonus'
            : 'Outside the six-subject NMU Applicant Score basket',
        })
      }
      res.notes.push(isEightOrMore
        ? 'Eight or more NSC subjects entered: the score basket prioritises the three fundamental subjects and programme-required subjects, then the next-highest eligible results.'
        : 'Seven NSC subjects or fewer entered: the six eligible 20-credit subjects are used, with the fundamental subjects required in the basket.')
      res.notes.push('NMU calls this an Applicant Score (AS), not a conventional APS. Meeting the minimum does not guarantee admission.')
      return res
    }
    case 'unisa':
    case 'ul': {
      // UNISA and UL both use six recognised 20-credit NSC subjects and
      // exclude LO. UL faculty rules can require particular subjects in that six.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const { chosen, missingGroups } = chooseSubjects(pool, requiredSubjectGroups)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && missingGroups.length === 0
      if (missingGroups.length > 0) res.notes.push('One or more faculty-required subjects for this programme have not been entered; the displayed subject basket is provisional.')
      for (const m of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the six recognised 20-credit subjects' })
      }
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} eligible subject(s) are entered; add all six recognised 20-credit subjects for a complete score.`)
      if (uni.method === 'ul') {
        res.notes.push('UL faculty rules specify the subjects that must be included in the six. Programme subject minimums and Life Orientation minimums are checked separately.')
      } else {
        res.notes.push('UNISA excludes Life Orientation from its six recognised 20-credit subjects. Meeting the APS alone does not guarantee a place for 2027.')
      }
      return res
    }

    case 'univen': {
      // UNIVEN 2027: seven highest eligible subjects; LO and marks below 40%
      // are excluded. Each eligible percentage contributes percentage / 10,
      // preserving one decimal place (e.g. 65% = 6.5 points).
      const academicResults = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const pool = academicResults.filter((m) => m.mark >= 40)
      const chosen = pool.slice(0, 7)
      for (const m of chosen) {
        const points = Math.round((m.mark / 10) * 10) / 10
        res.counted.push({ subject: m.subject, mark: m.mark, points })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      res.complete = academicResults.length >= 7
      if (academicResults.length < 7) {
        res.notes.push(`Only ${academicResults.length} NSC subject result(s) are entered; UNIVEN needs seven NSC results to complete the APS estimate. Results below 40% are entered but contribute no points.`)
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        const reason = isLO(m.subject)
          ? 'Life Orientation is excluded from UNIVEN APS'
          : m.mark < 40
            ? 'UNIVEN excludes subjects below 40%'
            : 'Outside the seven highest eligible subjects'
        res.excluded.push({ subject: m.subject, mark: m.mark, reason })
      }
      res.notes.push('UNIVEN 2027 uses the seven highest eligible NSC subjects, excludes Life Orientation and marks below 40%, and converts each counted percentage to points by dividing by 10.')
      res.notes.push('The general bachelor minimum is 26 points plus four recognised subjects at 50% or higher; programme-specific subject rules and selection still apply.')
      return res
    }

    case 'rhodes': {
      // Rhodes: the six best eligible NSC subjects, including English and
      // programme-prescribed subjects. A percentage is converted to points
      // by dividing by ten; a subject below 40% contributes zero.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const englishGroupKey = [...ENGLISH].sort().join('|')
      const additionalGroups = requiredSubjectGroups.filter(
        (group) => [...group].sort().join('|') !== englishGroupKey,
      )
      const { chosen, missingGroups } = chooseSubjects(pool, [ENGLISH, ...additionalGroups])
      for (const m of chosen) {
        const points = m.mark >= 40 ? Math.round((m.mark / 10) * 10) / 10 : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      res.complete = chosen.length === 6 && missingGroups.length === 0
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of six eligible Rhodes subjects are entered; add six results for a complete APS.`)
      if (missingGroups.length > 0) res.notes.push('English or a programme-required subject is missing from the six-subject APS basket.')
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded from Rhodes APS' : 'Outside the six-subject APS basket',
        })
      }
      res.notes.push('Rhodes converts each counted subject percentage to points by dividing by 10; results below 40% contribute zero. Life Orientation is excluded.')
      return res
    }

    case 'wsu': {
      // WSU 2027 Category 1: the best Home Language and the best First Additional Language.
      // Category 2: the best four other subjects, excluding LO and the two languages,
      // with programme-required subjects forced into this group.
      const homeLanguage = sortedByMark
        .filter((m) => m.subject.endsWith('-hl') && !isAP(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const firstAdditionalLanguage = sortedByMark
        .filter((m) => m.subject.endsWith('-fal') && !isAP(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      const missingGroups: number[] = []
      if (homeLanguage) chosen.push(homeLanguage)
      if (firstAdditionalLanguage) chosen.push(firstAdditionalLanguage)

      const categoryTwoPool = sortedByMark.filter(
        (m) => !isLO(m.subject) && !isAP(m.subject) && !chosen.includes(m),
      )
      const occurrences = new Map<string, number>()
      for (const [index, group] of requiredSubjectGroups.entries()) {
        const groupKey = [...group].sort().join('|')
        const occurrence = (occurrences.get(groupKey) ?? 0) + 1
        occurrences.set(groupKey, occurrence)
        // A subject already in Category 1 can satisfy the first matching
        // programme group. Repeated broad groups require distinct subjects.
        const alreadyCounted = chosen.filter((m) => group.includes(m.subject)).length
        if (alreadyCounted >= occurrence) continue
        const required = categoryTwoPool
          .filter((m) => group.includes(m.subject) && !chosen.includes(m))
          .sort((a, b) => b.mark - a.mark)[0]
        if (required && chosen.length < 6) {
          chosen.push(required)
        } else {
          missingGroups.push(index)
        }
      }
      for (const mark of categoryTwoPool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(mark)) chosen.push(mark)
      }

      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      }
      if (includeLifeOrientation) {
        const lo = marks.find((m) => isLO(m.subject))
        if (lo) {
          res.counted.push({ subject: lo.subject, mark: lo.mark, points: band8(lo.mark) })
        } else {
          res.notes.push('This WSU Education qualification includes Life Orientation in the additional APS category; enter the LO mark.')
        }
        res.max = uni.max + 8
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete =
        chosen.length === 6 &&
        Boolean(homeLanguage) &&
        Boolean(firstAdditionalLanguage) &&
        missingGroups.length === 0 &&
        (!includeLifeOrientation || marks.some((m) => isLO(m.subject)))
      if (!homeLanguage) res.notes.push('WSU requires a Home Language result in Category 1.')
      if (!firstAdditionalLanguage) res.notes.push('WSU requires a First Additional Language result in Category 1.')
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six WSU APS subjects are entered; add both languages and four additional eligible subjects.`)
      if (missingGroups.length > 0) res.notes.push('One or more qualification-required subjects have not been entered for WSU Category 2; the subject basket is provisional.')
      if (includeLifeOrientation) res.notes.push('This Education route adds Life Orientation as a separate seventh APS subject.')
      for (const m of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside WSU Category 1 and the four Category 2 subjects' })
      }
      return res
    }

    case 'ufs': {
      // UFS 2027: best six academic subjects; sub-30 results score zero.
      // LO is an additional +1 from 60%, not one of the six academic subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      for (const m of chosen) {
        const pts = m.mark >= 30 ? band8(m.mark) : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
      }
      const lo = marks.find((m) => isLO(m.subject))
      if (lo) {
        res.counted.push({ subject: lo.subject, mark: lo.mark, points: lo.mark >= 60 ? 1 : 0 })
      } else {
        res.notes.push('Add Life Orientation to see whether the additional 1 AP point applies (60% or higher).')
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && Boolean(lo)
      for (const m of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the best six academic subjects' })
      }
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} academic subject(s) are entered; add all six for a complete AP score.`)
      res.notes.push('UFS awards no AP points for an academic subject below 30%; Life Orientation is handled separately.')
      return res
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
      res.complete = chosen.length === 6 && Boolean(english)
      if (!res.complete) res.notes.push('A complete UCT score needs six eligible subjects, including English.')
      if (!english) res.notes.push('UCT requires English — add your English mark.')
      res.notes.push('At UCT every percentage point counts; some faculties double-count Maths & Physical Sciences or add NBTs.')
      return res
    }

    case 'wits': {
      // Wits uses the best seven subjects, including Life Orientation. The
      // current entry rules also include Further Studies subjects and require
      // English; programme-specific required subjects must stay in the basket.
      const { chosen, missingGroups } = chooseSubjects(
        sortedByMark,
        [ENGLISH, ['life-orientation'], ...requiredSubjectGroups],
        7,
      )
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: witsScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 7 && missingGroups.length === 0
      if (!res.complete) {
        res.notes.push('A complete Wits estimate needs seven counted subjects, including English and Life Orientation.')
      }
      if (missingGroups.length > 0) {
        res.notes.push('One or more programme-required subjects is missing from the seven-subject Wits APS basket.')
      }
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the best seven Wits subjects' })
      }
      res.notes.push('English and Mathematics get bonus points from 60% up at Wits; Mathematical Literacy is scored in the other-subject column.')
      res.notes.push('Life Orientation is included in the seven-subject score, and Further Studies subjects may also be counted.')
      return res
    }

    case 'uwc': {
      // UWC's published basket is English + one additional language +
      // Mathematics/Mathematical Literacy + LO + the three best other subjects.
      const english = sortedByMark.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const additionalLanguage = sortedByMark
        .filter((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const maths = sortedByMark
        .filter((m) => MATHS_ANY.includes(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const lifeOrientation = sortedByMark.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      for (const required of [english, additionalLanguage, maths, lifeOrientation]) {
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      const otherSubjects = sortedByMark.filter((m) =>
        !isAP(m.subject) &&
        !isEnglish(m.subject) &&
        !isLO(m.subject) &&
        !MATHS_ANY.includes(m.subject) &&
        !chosen.includes(m),
      )
      for (const m of otherSubjects.slice(0, 3)) chosen.push(m)
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: uwcScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 7 && Boolean(english) && Boolean(additionalLanguage) && Boolean(maths) && Boolean(lifeOrientation)
      if (!english) res.notes.push('UWC requires English Home Language or First Additional Language in the seven-subject score.')
      if (!additionalLanguage) res.notes.push('UWC requires an additional (non-English) language in the seven-subject score.')
      if (!maths) res.notes.push('UWC requires Mathematics or Mathematical Literacy in the seven-subject score.')
      if (!lifeOrientation) res.notes.push('Life Orientation must be included in the UWC seven-subject score.')
      if (chosen.length < 7) res.notes.push('A complete UWC estimate also needs the three best other recognised subjects.')
      res.notes.push('English and Mathematics receive the weighted columns. Mathematical Literacy is scored as an other subject.')
      return res
    }

    case 'maties': {
      // SU calculates the highest English/Afrikaans language-of-learning mark
      // plus the five best other 20-credit NSC subjects; LO and non-NSC/AP
      // subjects are excluded from the average.
      const eligible = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const languageOfTeaching = eligible
        .filter((m) => [...ENGLISH, 'afrikaans-hl', 'afrikaans-fal'].includes(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (languageOfTeaching) chosen.push(languageOfTeaching)
      for (const m of eligible) {
        if (chosen.length >= 6) break
        if (chosen.includes(m)) continue
        chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const sum = chosen.reduce((total, item) => total + item.mark, 0)
      res.total = chosen.length ? Math.round((sum / chosen.length) * 10) / 10 : 0
      res.complete = chosen.length === 6 && Boolean(languageOfTeaching)
      if (!res.complete) res.notes.push('A complete Stellenbosch estimate needs the English/Afrikaans language-of-learning result plus five other eligible 20-credit subjects.')
      if (!languageOfTeaching) res.notes.push('Stellenbosch uses the highest English or Afrikaans language-of-learning result; other home languages are not substitutes for this requirement.')
      res.notes.push('Stellenbosch uses the average percentage — not a banded points table — and excludes Life Orientation and non-NSC subjects.')
      for (const m of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject)
            ? 'Life Orientation is excluded from the Stellenbosch average'
            : isAP(m.subject)
              ? 'Advanced Programme / non-NSC subject is excluded'
              : 'Outside the five best other subjects plus Language of Learning and Teaching',
        })
      }
      return res
    }

    case 'ufh': {
      // UFH General Prospectus 2026 describes seven NSC subject results,
      // with Life Orientation capped at four APS points. The current 2027
      // admission page confirms the 26-point Bachelor baseline and the 2027
      // Study Guide supplies the current faculty/programme subject gates.
      const nscResults = marks.filter((m) => !isAP(m.subject))
      const lifeOrientation = nscResults.find((m) => isLO(m.subject))
      const academicPool = nscResults.filter((m) => !isLO(m.subject))

      // UFH describes a seven-subject calculation but does not specify how
      // additional subjects beyond the normal six academic subjects + LO are
      // selected. Do not invent a best-six rule when a learner enters extras.
      if (academicPool.length > 6 || nscResults.length > 7) {
        res.notes.push('UFH publishes a seven-subject APS (six academic subjects plus Life Orientation), but the available official rule does not state how additional NSC subjects beyond that set are selected. No score is displayed until the seven-subject basket is unambiguous.')
        return res
      }

      const { chosen, missingGroups } = chooseSubjects(academicPool, requiredSubjectGroups)
      const ufhPoints = (pct: number): number =>
        pct >= 90 ? 8 :
        pct >= 80 ? 7 :
        pct >= 70 ? 6 :
        pct >= 60 ? 5 :
        pct >= 50 ? 4 :
        pct >= 40 ? 3 :
        pct >= 30 ? 2 : 0

      for (const subject of chosen) {
        res.counted.push({ subject: subject.subject, mark: subject.mark, points: ufhPoints(subject.mark) })
      }
      if (lifeOrientation) {
        const loPoints = Math.min(4, ufhPoints(lifeOrientation.mark))
        res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: loPoints })
        if (lifeOrientation.mark >= 50 && loPoints !== 4) {
          res.notes.push('UFH caps Life Orientation at four APS points.')
        }
      } else {
        res.notes.push('Life Orientation is part of UFH’s seven-subject APS; add the LO mark to complete the estimate.')
      }

      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && Boolean(lifeOrientation) && nscResults.length === 7 && missingGroups.length === 0
      if (chosen.length < 6) {
        res.notes.push(`Only ${chosen.length} of six academic NSC subjects are entered; UFH APS uses six academic results plus Life Orientation.`)
      }
      if (missingGroups.length > 0) {
        res.notes.push('One or more programme-required subjects are not present in the six academic subjects used for the UFH APS.')
      }
      for (const subject of marks.filter((item) => !chosen.includes(item) && !isLO(item.subject)).slice(0, 5)) {
        res.excluded.push({
          subject: subject.subject,
          mark: subject.mark,
          reason: isAP(subject.subject) ? 'Advanced Programme subject is not an NSC subject' : 'Outside the six academic subjects used with Life Orientation',
        })
      }
      res.notes.push('UFH APS points: 90–100%=8, 80–89%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 0–29%=0. Life Orientation is worth up to four points.')
      res.notes.push('The 2027 general Bachelor baseline is 26 points, with English level 4, four other 20-credit subjects level 4, one other 20-credit subject level 2 and Life Orientation level 4. Faculty and programme requirements may be higher.')
      return res
    }

    case 'dut': {
      // DUT 2027 Study Opportunities, printed page 1 / PDF page 7:
      // sum the NSC achievement levels for the six highest 20-credit subjects.
      // Life Orientation is excluded; course prerequisites are evaluated separately.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6
      if (!res.complete) res.notes.push(`A complete DUT estimate needs six eligible 20-credit NSC subjects; ${chosen.length} entered.`)
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from the DUT APS' : 'Outside the six highest eligible NSC subjects' })
      }
      res.notes.push('DUT 2027 general NSC score: add the achievement levels of the six highest 20-credit NSC subjects. Life Orientation is excluded. Programme-specific subject minimums, language limits, tests and selection rules must be checked separately; meeting minimums does not guarantee admission.')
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
      res.complete = chosen.length === 6 && Boolean(english) && Boolean(mathsAny)
      if (!res.complete) res.notes.push(`A complete ${uni.short} estimate needs six subjects, including English and Mathematics or Mathematical Literacy.`)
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
  const enteredMarks = validMarks(profile)
  if (profile.grade === '11') {
    return {
      type: 'Provisional Grade 11 estimate',
      aps: 0,
      qualifies: false,
      detail: 'Grade 11 marks can help you plan, but they cannot confirm a National Senior Certificate pass level. Complete Grade 12 results are needed to estimate certificate endorsement.',
    }
  }
  // IEB Further Studies / Advanced Programme results can contribute to Wits
  // APS, but they are not NSC subjects and cannot replace one of the seven
  // results used to estimate an NSC certificate endorsement.
  const nscResults = enteredMarks.filter((m) => !isAP(m.subject))
  let marks = nscResults
  if (nscResults.length > 7) {
    const selectedIds = new Set(profile.nscCertificateSubjects ?? [])
    const selectedMarks = nscResults.filter((m) => selectedIds.has(m.subject))
    if (selectedIds.size !== 7 || selectedMarks.length !== 7) {
      const furtherStudiesNote = enteredMarks.some((m) => isAP(m.subject))
        ? ' Further Studies / Advanced Programme results are separate and are not NSC subjects.'
        : ''
      return {
        type: 'Confirm NSC subject set',
        aps: 0,
        qualifies: false,
        detail: `You have entered ${nscResults.length} NSC subjects. Select the seven subjects that form your certified NSC package before using a certificate-pass estimate. Extra subjects remain available for university scoring where an institution permits them.${furtherStudiesNote}`,
      }
    }
    marks = selectedMarks
  }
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

  // The DBE's 2025 NSC results table distinguishes the basic NSC pass
  // pattern from each higher-education endorsement. LO is part of the
  // seven-subject pass count, but is excluded from the 20-credit subject
  // counts used for Diploma and Bachelor's entry.
  const otherSubjects = marks.filter((m) => m !== homeLanguage)
  const academicSubjects = marks.filter((m) => !isLO(m.subject))
  const homeLanguageOk = (homeLanguage?.mark ?? 0) >= 40
  const loltOk = (english?.mark ?? 0) >= 30
  const atLeastSix = marks.filter((m) => m.mark >= 30).length >= 6
  const otherAt40 = otherSubjects.filter((m) => m.mark >= 40).length
  const otherAt30 = otherSubjects.filter((m) => m.mark >= 30).length
  const academicAt40 = academicSubjects.filter((m) => m.mark >= 40).length
  const academicAt50 = academicSubjects.filter((m) => m.mark >= 50).length
  const academicAt30 = academicSubjects.filter((m) => m.mark >= 30).length

  const nscPass = homeLanguageOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix

  let type = 'Not yet meeting NSC pass criteria'
  let detail = 'The entered marks do not currently meet the minimum NSC certificate pass pattern. Check every subject result and the official rules.'
  let qualifies = false

  if (nscPass) {
    type = 'National Senior Certificate'
    detail = 'Estimated NSC pass pattern: 40% in three subjects, including a Home Language, 30% in three other subjects, and at least 6 of 7 subjects at 30% or higher.'
    qualifies = true
  }

  if (nscPass && loltOk) {
    type = 'Higher Certificate access'
    detail = 'Estimated minimum pattern: an NSC pass plus at least 30% in the intended institution’s language of learning and teaching. English is used as a proxy here; confirm the actual programme language.'
    qualifies = true
  }

  if (nscPass && loltOk && academicAt40 >= 4 && academicAt30 === 6) {
    type = 'Diploma access'
    detail = 'Estimated minimum pattern: at least 40% in four academic subjects (including Home Language), at least 30% in the other academic subjects including the language of learning and teaching, plus the NSC six-of-seven pass requirement.'
    qualifies = true
  }

  if (nscPass && loltOk && academicAt50 >= 4) {
    type = "Bachelor's Degree access"
    detail = 'Estimated minimum pattern: at least 50% in four academic 20-credit subjects (excluding Life Orientation), at least 40% in Home Language, at least 30% in the intended institution’s language of learning and teaching, and an NSC pass. English is used as a proxy for the programme language.'
    qualifies = true
  }

  if (!homeLanguage) detail += ' Add/identify the subject you took at Home Language level; the app cannot infer it from an FAL result.'
  else if (!homeLanguageOk) detail += ' Your Home Language mark is below 40%.'
  if (!english || !loltOk) detail += ' The English mark used as the language-of-learning proxy is below 30% or missing.'
  if (enteredMarks.some((m) => isAP(m.subject))) detail += ' Further Studies / Advanced Programme results are excluded from the NSC certificate-pass estimate.'

  return { type, aps: aps6, qualifies, detail }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
