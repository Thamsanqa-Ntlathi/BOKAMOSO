import type { ApsResult, CourseApsMethod, CputApsMethod, LearnerProfile, SubjectMark, University } from '@/types'
import { SUBJECTS, ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] =>
  profile.subjects
    .filter((s): s is SubjectMark & { mark: number } =>
      typeof s.mark === 'number' && Number.isFinite(s.mark) && s.mark >= 0 && s.mark <= 100,
    )
    .map((s) => ({ subject: s.subject, mark: s.mark }))

/**
 * Return a learner-facing reason when the entered profile cannot be scored.
 * Blank fields are allowed; zero is a valid mark. Duplicate entered subjects
 * and out-of-range/non-numeric values fail closed instead of inflating an APS.
 */
export function getProfileInputIssue(profile: LearnerProfile): string | null {
  if (!profile || !Array.isArray(profile.subjects)) {
    return 'Your subject list could not be read. Reset or re-enter your subjects before calculating an APS.'
  }

  const validKeys = new Set([...SUBJECTS.map((subject) => subject.key), 'ap-maths'])
  const seenAllRows = new Set<string>()
  for (const rawItem of profile.subjects as unknown[]) {
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      return 'One of your subject rows is incomplete or malformed. Remove it or re-enter the subject before calculating an APS.'
    }
    const item = rawItem as { subject?: unknown; mark?: unknown }
    if (typeof item.subject !== 'string' || !validKeys.has(item.subject)) {
      return `“${String(item.subject ?? '')}” is not a recognised Bokamoso subject. Choose a subject from the list before calculating an APS.`
    }
    if (seenAllRows.has(item.subject)) {
      return `${subjectLabel(item.subject)} appears more than once. Keep one row per subject before calculating an APS.`
    }
    seenAllRows.add(item.subject)
  }

  for (const item of profile.subjects) {
    if (item.mark === '') continue
    if (
      typeof item.mark !== 'number' ||
      !Number.isFinite(item.mark) ||
      item.mark < 0 ||
      item.mark > 100
    ) {
      return `${subjectLabel(item.subject)} must be entered as a percentage from 0 to 100. Correct this mark before calculating an APS.`
    }
  }
  return null
}

/**
 * Describe the APS card's scale/status without implying that invalid marks
 * can unlock an institution whose scoring method is still unverified.
 */
export function getApsScaleDisplayLabel(
  uni: University,
  max: number,
  profileInputIssue: string | null,
): string {
  if (uni.method === 'pending') return 'method pending'
  if (profileInputIssue) return 'score paused'
  return uni.method === 'uwc' || max !== uni.max ? `out of ${max}` : uni.scaleLabel
}

/** Standard NSC 7-point band. A mark of 0–29 receives 1 point. */
export const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** TUT's 2027 APS: NSC level 1 (0–29%) is excluded and earns zero points. */
export const bandTut = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

/** UKZN's enhanced scale: 90%+ receives 8 points; all lower bands follow the 7-point scale. */
export const band8 = (pct: number): number => (pct >= 90 ? 8 : band7(pct))

/** UL's 2027 NSC APS band. The prospectus table stops at 99%; 100% is flagged separately for review. */
export const bandUl = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** CUT's current 2026 NSC sources begin at 30%; older official guides show 0–29% = 0. Keep 0 provisional and require review because current sources omit that band. */
export const bandCut = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

/** UFS's 2027 AP scale: 0–29% earns zero; 90–100% earns eight points. */
export const bandUfs = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

/** UFH General Prospectus 2026 Table 1: University APS 0–8 with 0–29% = 0. */
export const bandUfh = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0

/** SPU base points score (identical 2026 and 2027 prospectus table): 1–8 with 90–100% = 8. */
export const bandSpuBase = band8

/** SPU additional points for Mathematics and any official Home Language (HL): +2 from 60%, +1 from 40%. */
export const spuBonus = (pct: number): number => (pct >= 60 ? 2 : pct >= 40 ? 1 : 0)

/** SPU separate Life Orientation column: 4/3/2/1 at 90/80/70/60 bands, 0 below 60%. */
export const spuLoPoints = (pct: number): number =>
  pct >= 90 ? 4 : pct >= 80 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 1 : 0

/** MUT published bands (40–100% = 3–8). Marks below 40% are omitted in MUT's table and provisionally 0 (review-flagged). */
export const bandMut = (pct: number): number =>
  pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : 0

const nonLoOnlyGroups = (groups: string[][]): string[][] =>
  groups.filter((group) => group.some((key) => key !== 'life-orientation' && !key.startsWith('ap-')))

const witsScale = (pct: number, kind: 'core' | 'lo' | 'other'): number => {
  if (kind === 'lo') return pct >= 90 ? 4 : pct >= 80 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 1 : 0
  if (kind === 'other') return pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : 0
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
// Advanced Programme Mathematics is tracked as a separate, non-APS entry.
const isAP = (s: string) => s === 'ap-maths'
const LANGUAGE_OF_INSTRUCTION = ['english-hl', 'english-fal', 'afrikaans-hl', 'afrikaans-fal']
const HOME_LANGUAGES = LANGUAGES.filter((key) => key.endsWith('-hl'))
const FIRST_ADDITIONAL_LANGUAGES = LANGUAGES.filter((key) => key.endsWith('-fal'))

function bestIn(pool: Mark[], keys: string[]): Mark | undefined {
  return pool.filter((m) => keys.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
}

function chooseSubjects(pool: Mark[], limit: number, requiredGroups: string[][] = []): Mark[] {
  const sorted = [...pool].sort((a, b) => b.mark - a.mark)
  const chosen: Mark[] = []
  for (const group of requiredGroups) {
    // Repeated groups represent requirements for multiple distinct subjects.
    const available = pool.filter((mark) => !chosen.some((item) => item.subject === mark.subject))
    const best = bestIn(available, group)
    if (best && chosen.length < limit) chosen.push(best)
  }
  for (const mark of sorted) {
    if (chosen.length >= limit) break
    if (!chosen.some((m) => m.subject === mark.subject)) chosen.push(mark)
  }
  return chosen
}

/**
 * Select an institution's best subject basket using the points each subject
 * actually contributes, not only its raw percentage. This matters where a
 * university grants bonus points to selected subjects (for example Wits Maths
 * and SPU Mathematics/Home Languages). Required subject groups are reserved
 * first, then the remaining places are filled by highest awarded points.
 */
function chooseSubjectsByScore(
  pool: Mark[],
  limit: number,
  requiredGroups: string[][],
  score: (mark: Mark) => number,
): Mark[] {
  const ranked = [...pool].sort((a, b) =>
    score(b) - score(a) || b.mark - a.mark,
  )
  const chosen: Mark[] = []
  for (const group of requiredGroups) {
    const best = ranked.find((mark) =>
      group.includes(mark.subject) &&
      !chosen.some((item) => item.subject === mark.subject),
    )
    if (best && chosen.length < limit) chosen.push(best)
  }
  for (const mark of ranked) {
    if (chosen.length >= limit) break
    if (!chosen.some((item) => item.subject === mark.subject)) chosen.push(mark)
  }
  return chosen
}

/**
 * NWU's Council-approved APS reserves three compulsory NSC subjects:
 * two different official languages, and Mathematics or Mathematical Literacy.
 * The next three highest eligible subjects complete the six-subject score.
 */
function chooseNwuSubjects(pool: Mark[], limit: number): Mark[] {
  const sorted = [...pool].sort((a, b) => b.mark - a.mark)
  const selected: Mark[] = []
  const languageKey = (subject: string): string => subject.replace(/-(hl|fal)$/, '')
  const languageMarks = sorted.filter((mark) => LANGUAGES.includes(mark.subject))
  const firstLanguage = languageMarks[0]
  const firstLanguageKey = firstLanguage ? languageKey(firstLanguage.subject) : undefined
  const secondLanguage = languageMarks.find(
    (mark) => languageKey(mark.subject) !== firstLanguageKey,
  )
  const mathematics = bestIn(pool, MATHS_ANY)

  for (const core of [firstLanguage, secondLanguage, mathematics]) {
    if (core && selected.length < limit && !selected.some((mark) => mark.subject === core.subject)) {
      selected.push(core)
    }
  }

  for (const mark of sorted) {
    if (selected.length >= limit) break
    if (!selected.some((item) => item.subject === mark.subject)) selected.push(mark)
  }
  return selected
}

function baseResult(uni: University): ApsResult {
  return { uni, total: 0, max: uni.max, counted: [], excluded: [], notes: [] }
}

/**
 * Compute a university's general APS, or a course-specific APS when verified
 * programme subjects must be included in the institution's counted subjects.
 * The programme matcher supplies subject groups only where the institution's
 * published method requires them to be counted.
 */
export function computeAps(
  uni: University,
  profile: LearnerProfile,
  requiredSubjectGroups: string[][] = [],
  bonusSubjects: string[] = [],
  courseMethod: CourseApsMethod = 'method1',
): ApsResult {
  const marks = validMarks(profile)
  const res = baseResult(uni)

  // Pending institutional methods take priority over profile validation:
  // no amount of learner input can enable an unverified calculator.
  if (uni.method !== 'pending') {
    const inputIssue = getProfileInputIssue(profile)
    if (inputIssue) {
      res.max = 0
      res.notes.push(inputIssue)
      return res
    }
  }

  // A pending method must reach its dedicated switch branch even when
  // there are no marks; otherwise the empty-profile prompt would imply that
  // entering marks can unlock an unverified institutional formula.
  if (marks.length === 0 && uni.method !== 'pending') {
    res.notes.push('Add your subject marks to see a score.')
    return res
  }

  const sortedByMark = [...marks].sort((a, b) => b.mark - a.mark)

  switch (uni.method) {
    case 'pending': {
      res.notes.push('The official APS method for this institution has not yet been verified. No score is displayed to avoid misleading you. Open the official prospectus for the current selection rules.')
      return res
    }

    case 'unisa': {
      // UNISA's official 2027 general admission guidance uses the NSC 1–7
      // achievement scale for the six highest recognised 20-credit subjects.
      // Life Orientation is a 10-credit subject and is excluded.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6, requiredSubjectGroups)
      for (const mark of chosen) {
        res.counted.push({ subject: mark.subject, mark: mark.mark, points: band7(mark.mark) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) {
        res.notes.push(`Only ${chosen.length} of the six UNISA recognised 20-credit subjects are entered. Add the remaining eligible subject marks for a complete APS estimate.`)
      }
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this qualification-specific UNISA APS may be incomplete.')
      }
      res.notes.push('UNISA 2027 APS: six highest recognised 20-credit subjects, using NSC achievement levels 1–7; Life Orientation is excluded because it is a 10-credit subject. Qualification-specific subject and APS requirements are checked separately.')
      for (const mark of marks.filter((item) => !chosen.some((selected) => selected.subject === item.subject)).slice(0, 5)) {
        res.excluded.push({
          subject: mark.subject,
          mark: mark.mark,
          reason: isLO(mark.subject)
            ? 'Life Orientation is a 10-credit subject and is excluded from UNISA APS'
            : isAP(mark.subject)
              ? 'Advanced Programme subjects are not included in this UNISA six-subject estimate'
              : 'Outside the six highest recognised 20-credit subjects',
        })
      }
      return res
    }

    case 'uct': {
      // UCT counts six subjects, excluding LO and AP; English and required
      // programme subjects must be represented in the six-subject calculation.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = bestIn(pool, ENGLISH)
      const chosen = chooseSubjects(pool, 6, [ENGLISH, ...requiredSubjectGroups])
      for (const m of chosen) {
        const points = m.mark >= 40 ? m.mark : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points })
        if (m.mark < 40) res.notes.push(`${subjectLabel(m.subject)} is below 40% and scores 0 at UCT.`)
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six UCT subjects are entered. Add all six eligible subject marks for a complete estimate.`)
      if (!english) res.notes.push('UCT requires English in the six-subject calculation — add your English mark.')
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) res.notes.push('One or more programme-required subjects have not been entered; this course-specific APS may be incomplete.')
      res.notes.push('UCT programme-specific selection can use additional subject weighting and NBT results. This APS is not a faculty selection score.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded at UCT' : isAP(m.subject) ? 'Advanced Programme subjects are excluded' : 'Outside the six counted subjects',
        })
      }
      return res
    }

    case 'wits': {
      // Wits selects the best seven and assigns different values to English,
      // pure Mathematics, Life Orientation and other subjects. Rank by the
      // actual Wits points contribution so a lower raw Mathematics mark is
      // not displaced by an ordinary subject that contributes fewer points.
      const witsPoints = (mark: Mark) =>
        witsScale(mark.mark, isEnglish(mark.subject) || isMaths(mark.subject) ? 'core' : isLO(mark.subject) ? 'lo' : 'other')
      const chosen = chooseSubjectsByScore(
        sortedByMark,
        7,
        [ENGLISH, ['life-orientation'], ...requiredSubjectGroups],
        witsPoints,
      )
      res.max = marks.some((mark) => mark.subject === 'maths') ? 56 : 54
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: witsPoints(m) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 7) res.notes.push(`Only ${chosen.length} of the seven Wits subjects are entered. Add your remaining subjects, including Life Orientation, for a complete estimate.`)
      if (!bestIn(marks, ENGLISH)) res.notes.push('Wits requires English Home Language or First Additional Language.')
      if (!bestIn(marks, ['life-orientation'])) res.notes.push('Wits includes Life Orientation among the best seven subjects; add your LO mark.')
      if (requiredSubjectGroups.some((group) => !bestIn(marks, group))) res.notes.push('One or more programme-required subjects have not been entered; this course-specific APS may be incomplete.')
      res.notes.push('Wits counts the best seven subjects including Life Orientation; faculty-specific subjects must be included. Further Studies subjects may also count.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the best seven counted subjects' })
      }
      return res
    }

    case 'uwc': {
      // UWC's calculator specifies English, an additional language, Maths/Maths
      // Literacy, Life Orientation and the best three other subjects.
      const english = bestIn(marks, ENGLISH)
      const additionalLanguage = bestIn(marks.filter((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject)), LANGUAGES)
      // Prefer pure Mathematics as the dedicated UWC core component when both are entered; Maths Literacy is still scored in the other-subject column.
      const maths = bestIn(marks, ['maths']) ?? bestIn(marks, ['maths-lit'])
      const lo = bestIn(marks, ['life-orientation'])
      const chosen: Mark[] = []
      for (const core of [english, additionalLanguage, maths, lo]) {
        if (core && !chosen.some((m) => m.subject === core.subject)) chosen.push(core)
      }
      // UWC requires exactly three additional subjects after the four fixed
      // components. If a fixed component is missing, do not replace it with a
      // fourth or fifth "other" subject and accidentally inflate the score.
      const otherSubjects = sortedByMark.filter(
        (mark) =>
          !chosen.some((core) => core.subject === mark.subject) &&
          !isEnglish(mark.subject) &&
          !isMaths(mark.subject) &&
          !isLO(mark.subject),
      )
      chosen.push(...otherSubjects.slice(0, 3))
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: uwcScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (maths?.subject === 'maths-lit') {
        res.max = 58
        res.notes.push('UWC scores Mathematical Literacy in the All Other Subjects column (maximum 8), not the dedicated Mathematics column. The theoretical maximum for this route is 58; the pure Mathematics route can reach 65.')
      }
      if (!english) res.notes.push('UWC requires English Home Language or First Additional Language.')
      if (!additionalLanguage) res.notes.push('UWC counts an additional language as a core subject in its South African APS calculator.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy to complete the UWC APS components.')
      if (!lo) res.notes.push('Add Life Orientation to complete the UWC APS components.')
      if (otherSubjects.length < 3) res.notes.push('Add the marks for your three other best subjects to complete the UWC APS components.')
      res.notes.push('UWC counts English, an additional language, Mathematics or Mathematical Literacy, Life Orientation and the best three other subjects. Maths Literacy earns points in the “other subjects” column.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside UWC\'s seven specified APS subjects' })
      }
      return res
    }

    case 'maties': {
      // General NSC average: best language of instruction plus five best
      // other eligible subjects, excluding LO and AP subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const language = bestIn(pool, LANGUAGE_OF_INSTRUCTION)
      const chosen = chooseSubjects(pool, 6, [LANGUAGE_OF_INSTRUCTION])
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const sum = chosen.reduce((total, item) => total + item.mark, 0)
      res.total = chosen.length ? Math.round((sum / chosen.length) * 10) / 10 : 0
      if (!language) res.notes.push('Stellenbosch uses the best English or Afrikaans Home/First Additional Language mark in its general NSC average.')
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six Stellenbosch subjects are entered. Add the remaining eligible subject marks for a complete general average.`)
      res.notes.push('This is a general six-subject average. Some faculties use a different selection mark or additional weighting, so check the programme-specific selection formula.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded' : isAP(m.subject) ? 'Advanced Programme subjects are excluded' : 'Outside the six counted subjects',
        })
      }
      return res
    }

    case 'rhodes': {
      // Rhodes adds six subject percentages divided by ten. LO is not
      // counted, but its 50% admission minimum is checked by the matcher.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6, [ENGLISH, ...requiredSubjectGroups])
      for (const m of chosen) {
        const points = m.mark / 10
        res.counted.push({ subject: m.subject, mark: m.mark, points })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      const belowForty = chosen.filter((mark) => mark.mark < 40)
      if (belowForty.length > 0) {
        const warning = 'Rhodes’ official 2026 Undergraduate Information Booklet says results below 40% do not attract APS points, while the 2027 Undergraduate Prospectus only states that each of the six subject percentages is divided by 10 and does not restate the below-40 rule. Bokamoso provisionally applies the 2027 percentage ÷ 10 formula; confirm this score with Rhodes because the current 2027 source does not resolve the boundary.'
        res.reviewNotes ??= []
        res.reviewNotes.push(warning)
        res.notes.push(warning)
      }
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six Rhodes subjects are entered. Add all six for a complete APS estimate.`)
      if (!bestIn(marks, ENGLISH)) res.notes.push('Rhodes requires English in the six-subject APS calculation.')
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) res.notes.push('One or more course-required subjects have not been entered; the course-specific Rhodes APS may be incomplete.')
      res.notes.push('Life Orientation is excluded from Rhodes APS, but Rhodes requires at least 50% in LO and a valid NSC bachelor\'s pass.')
      for (const m of marks.filter((mark) => !chosen.some((item) => item.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from Rhodes APS' : isAP(m.subject) ? 'Advanced Programme subject is not counted in this estimate' : 'Outside the six counted subjects' })
      }
      return res
    }

    case 'wsu': {
      // WSU Category 1 is English plus one other language subject. Category 2
      // is the best four remaining subjects, excluding LO and Category 1, and
      // must include programme-specific subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = bestIn(pool, ENGLISH)
      const complementaryLanguages = english
        ? english.subject.endsWith('-hl')
          ? FIRST_ADDITIONAL_LANGUAGES.filter((key) => !ENGLISH.includes(key))
          : HOME_LANGUAGES.filter((key) => !ENGLISH.includes(key))
        : []
      const secondLanguage = english ? bestIn(pool, complementaryLanguages) : undefined
      const languageSubjects = [english, secondLanguage].filter((item): item is Mark => Boolean(item))
      const languageKeys = languageSubjects.map((item) => item.subject)
      const categoryTwoPool = pool.filter((item) => !languageKeys.includes(item.subject))
      const categoryTwoRequirements = requiredSubjectGroups
        .map((group) => group.filter((key) =>
          !languageKeys.includes(key) && !ENGLISH.includes(key) && !bonusSubjects.includes(key),
        ))
        .filter((group) => group.length > 0)
      const categoryTwo = chooseSubjects(categoryTwoPool, 4, categoryTwoRequirements)
      const chosen = [...languageSubjects, ...categoryTwo]
      for (const m of languageSubjects) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark), category: 'category1' })
      for (const m of categoryTwo) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark), category: 'category2' })
      const categoryThree = bonusSubjects
        .map((subject) => bestIn(marks, [subject]))
        .filter((item): item is Mark => Boolean(item))
      for (const m of categoryThree) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark), category: 'category3' })
      if (bonusSubjects.length > 0) res.max = uni.max + (bonusSubjects.length * 8)
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      // The official 2027 WSU conversion table prints overlapping ranges:
      // Level 1 is 00–30 and Level 2 is 30–39. The calculator uses the
      // Level 2 interpretation at 30%, but any counted 30% keeps the result
      // visibly under review until WSU confirms the boundary.
      const boundaryMarks = res.counted.filter((item) => item.mark === 30)
      if (boundaryMarks.length > 0) {
        res.reviewNotes ??= []
        res.reviewNotes.push(
          `WSU's 2027 prospectus overlaps the Level 1 and Level 2 bands at exactly 30%. Bokamoso provisionally assigns 2 points using the Level 2 row, but this result needs WSU confirmation because the counted subject(s) at 30% affect the total.`,
        )
      }
      if (!english) res.notes.push('WSU Category 1 requires English as one of the two counted language subjects.')
      if (!secondLanguage) res.notes.push('WSU Category 1 requires one other language subject alongside English.')
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six WSU Category 1 and 2 subjects are entered. Add the missing language or other subject marks for a complete estimate.`)
      if (categoryTwoRequirements.some((group) => !bestIn(categoryTwoPool, group))) {
        res.notes.push('One or more programme-required subjects are missing from the four Category 2 subjects.')
      }
      if (bonusSubjects.some((subject) => !bestIn(marks, [subject]))) {
        res.notes.push('A programme-specific Category 3 subject has not been entered.')
      }
      res.notes.push('WSU 2027 calculation: English and one other language in Category 1, plus the best four remaining subjects in Category 2. Some teaching programmes add a Category 3 subject such as Life Orientation.')
      for (const m of marks.filter((mark) => !chosen.some((item) => item.subject === mark.subject) && !categoryThree.some((item) => item.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded unless the programme specifies it as a Category 3 subject' : isAP(m.subject) ? 'Advanced Programme subjects are excluded' : 'Outside the six Category 1 and 2 subjects' })
      }
      return res
    }

    case 'univen': {
      // UNIVEN chooses the best seven entered school subjects. Life Orientation
      // is excluded, and any selected subject below 40% contributes no points.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const selected = pool.slice(0, 7)
      const chosen = selected.filter((m) => m.mark >= 40)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: Math.round((m.mark / 10) * 10) / 10 })
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      if (pool.length < 7) res.notes.push(`Only ${pool.length} of seven school-subject marks are entered. Add the remaining subject marks to complete the UNIVEN APS estimate.`)
      res.notes.push('UNIVEN 2027 calculation: best seven subjects, excluding Life Orientation; selected marks below 40% are not scored. Each included percentage is divided by 10. General bachelor entry also requires four recognised 20-credit subjects at 50% or higher.')
      for (const m of selected.filter((mark) => mark.mark < 40)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'UNIVEN excludes subjects below 40% from APS scoring' })
      }
      for (const m of marks.filter((mark) => !selected.some((item) => item.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded at UNIVEN' : isAP(m.subject) ? 'Advanced Programme subjects are not counted in this estimate' : 'Outside the best seven subjects' })
      }
      return res
    }

    case 'ul': {
      // UL requires six recognised 20-credit NSC subjects selected to satisfy
      // the faculty's programme-specific subject requirements. Life Orientation
      // and Advanced Programme subjects are not part of this six-subject APS.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6, requiredSubjectGroups)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: bandUl(m.mark) })
        if (m.mark === 100) {
          res.reviewNotes ??= []
          res.reviewNotes.push('UL’s 2027 NSC table lists 80–99% as APS 7 but does not state how exactly 100% is treated. This estimate provisionally assigns 7 points; confirm the 100% boundary with UL before relying on this score.')
          res.notes.push('A selected 100% mark is provisionally scored as 7 because the published NSC table does not define 100%.')
        }
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push('Only ' + chosen.length + ' of six UL recognised 20-credit subjects are entered. Add the missing eligible marks for a complete APS estimate.')
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; the course-specific UL APS may be incomplete.')
      }
      res.notes.push('UL 2027 NSC APS: add the achievement levels of six recognised 20-credit subjects according to the faculty’s programme requirements. Life Orientation is excluded.')
      for (const m of marks.filter((mark) => !chosen.some((item) => item.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from UL APS' : isAP(m.subject) ? 'Advanced Programme subjects are not included in this estimate' : 'Outside the six programme-counted subjects' })
      }
      return res
    }

    case 'nmu': {
      // NMU's 2027 Applicant Score adds six raw percentages, not NSC band
      // points. The three fundamentals are compulsory, with programme-specific
      // requirements also forced into the six counted subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const nmuMaths = ['maths', 'maths-lit', 'tech-maths']
      const chosen = chooseSubjects(pool, 6, [
        HOME_LANGUAGES,
        FIRST_ADDITIONAL_LANGUAGES,
        nmuMaths,
        ...requiredSubjectGroups,
      ])
      for (const mark of chosen) {
        res.counted.push({ subject: mark.subject, mark: mark.mark, points: mark.mark })
      }
      const baseTotal = res.counted.reduce((sum, item) => sum + item.points, 0)
      const lo = bestIn(marks, ['life-orientation'])
      res.max = 600
      res.total = baseTotal
      if (profile.schoolQuintile === 'q1-q3' && lo && lo.mark >= 50) {
        res.bonusPoints = 7
        res.bonusLabel = 'Quintile 1–3 school + Life Orientation 50% or higher'
        res.max = 607
        res.total += 7
        res.notes.push('NMU adds 7 points to the Applicant Score for public ordinary-school Quintile 1–3 applicants with at least 50% in Life Orientation.')
      } else if (profile.schoolQuintile === 'q1-q3' && (!lo || lo.mark < 50)) {
        res.notes.push('The NMU Quintile 1–3 bonus requires at least 50% in Life Orientation; no bonus has been added.')
      } else if ((profile.schoolQuintile ?? 'unknown') === 'unknown' && lo && lo.mark >= 50) {
        res.notes.push('A +7 NMU bonus may apply if this is a public ordinary Quintile 1–3 school and Life Orientation is at least 50%. Select the correct school quintile to include it; the current score excludes the bonus.')
      }
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of six NMU 20-credit subjects are entered. Add the missing marks for a complete Applicant Score.`)
      if (!bestIn(pool, HOME_LANGUAGES)) res.notes.push('NMU requires a Home Language as one of the three compulsory subjects in the six-subject Applicant Score.')
      if (!bestIn(pool, FIRST_ADDITIONAL_LANGUAGES)) res.notes.push('NMU requires a First Additional Language as one of the three compulsory subjects in the six-subject Applicant Score.')
      if (!bestIn(pool, nmuMaths)) res.notes.push('NMU requires Mathematics, Mathematical Literacy or Technical Mathematics as one of the three compulsory subjects.')
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; the course-specific NMU Applicant Score may be incomplete.')
      }
      res.notes.push('NMU 2027 Applicant Score: add the percentages of six 20-credit subjects, excluding Life Orientation. For eight or more Grade 12 subjects, include the three fundamentals and any subject(s) required by the programme before filling the remaining places with the next-highest eligible marks.')
      for (const mark of marks.filter((item) => !chosen.some((selected) => selected.subject === item.subject)).slice(0, 5)) {
        res.excluded.push({
          subject: mark.subject,
          mark: mark.mark,
          reason: isLO(mark.subject)
            ? 'Life Orientation is excluded from the six NMU subject slots; it only determines the separate Quintile 1–3 bonus'
            : isAP(mark.subject)
              ? 'Advanced Programme subjects are not included in this NMU NSC Applicant Score estimate'
              : 'Outside the six selected 20-credit subjects',
        })
      }
      return res
    }

    case 'cput': {
      // CPUT's 2027 prospectus describes three distinct formulas. The formula
      // belongs to the qualification, so matching supplies its apsMethod.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const formulaLabels = {
        method1: 'Method 1 — six highest eligible subjects',
        method2: 'Method 2 — English, double Mathematics, double Physical Sciences, one other',
        method3: 'Method 3 — English, double Mathematics / Accounting when present, plus other subjects',
      } as const
      const cputFormula: CputApsMethod = courseMethod === 'method2' || courseMethod === 'method3' ? courseMethod : 'method1'
      res.formulaMethod = cputFormula
      res.formulaLabel = formulaLabels[cputFormula]
      res.max = cputFormula === 'method3' ? 80 : 60

      const add = (mark: Mark, weight = 1) => {
        res.counted.push({
          subject: mark.subject,
          mark: mark.mark,
          points: (mark.mark * weight) / 10,
          weight,
        })
      }

      if (cputFormula === 'method1') {
        // Method 1 uses the six highest subject percentages and includes
        // programme-required subjects in those six where the programme names them.
        const chosen = chooseSubjects(pool, 6, requiredSubjectGroups)
        chosen.forEach((mark) => add(mark))
        if (chosen.length < 6) {
          res.notes.push(`Only ${chosen.length} of six CPUT Method 1 subjects are entered; add the remaining eligible subject marks.`)
        }
        if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) {
          res.notes.push('One or more programme-required subjects are missing from the CPUT Method 1 profile.')
        }
      } else if (cputFormula === 'method2') {
        // The published method weights Mathematics and Physical Sciences twice.
        const english = bestIn(pool, ENGLISH)
        const mathematics = bestIn(pool, ['maths'])
        const physicalScience = bestIn(pool, ['physical-sciences'])
        const core = [english, mathematics, physicalScience].filter((item): item is Mark => Boolean(item))
        if (english) add(english)
        if (mathematics) add(mathematics, 2)
        if (physicalScience) add(physicalScience, 2)
        const other = pool.find((mark) => !core.some((item) => item.subject === mark.subject))
        if (other) add(other)
        if (!english) res.notes.push('CPUT Method 2 requires an English mark in the formula.')
        if (!mathematics) res.notes.push('CPUT Method 2 requires pure Mathematics; Mathematical Literacy is not a substitute in the published formula.')
        if (!physicalScience) res.notes.push('CPUT Method 2 requires Physical Sciences; Technical Sciences is not substituted in this NSC estimate.')
        if (res.counted.length < 4) {
          res.notes.push(`Only ${res.counted.length} of four CPUT Method 2 components are entered.`)
        }
      } else {
        // Method 3 reserves English, doubles pure Mathematics and Accounting
        // when those subjects are present, and fills the remaining places with
        // the next highest eligible marks. Mathematical Literacy is never doubled.
        const english = bestIn(pool, ENGLISH)
        const mathematics = bestIn(pool, ['maths'])
        const accounting = bestIn(pool, ['accounting'])
        const core = [english, mathematics, accounting].filter((item): item is Mark => Boolean(item))
        if (english) add(english)
        if (mathematics) add(mathematics, 2)
        if (accounting) add(accounting, 2)
        const remainingSlots = 5 - Number(Boolean(mathematics)) - Number(Boolean(accounting))
        const others = pool
          .filter((mark) => !core.some((item) => item.subject === mark.subject))
          .slice(0, remainingSlots)
        others.forEach((mark) => add(mark))
        if (!english) res.notes.push('CPUT Method 3 requires English in the formula.')
        if (!mathematics) res.notes.push('Pure Mathematics is not present to receive the Method 3 double weighting; an approved Mathematical Literacy route is checked separately where the programme allows it.')
        if (!accounting) res.notes.push('Accounting is not present to receive the Method 3 double weighting; only programmes that publish an alternative subject route can still meet entry requirements without it.')
        if (others.length < remainingSlots) {
          res.notes.push(`Only ${others.length} of ${remainingSlots} remaining CPUT Method 3 subject places are entered.`)
        }
      }

      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      const countedSubjects = new Set(res.counted.map((item) => item.subject))
      for (const mark of marks.filter((item) => !countedSubjects.has(item.subject))) {
        res.excluded.push({
          subject: mark.subject,
          mark: mark.mark,
          reason: isLO(mark.subject)
            ? 'Life Orientation is excluded from all CPUT APS formulas'
            : isAP(mark.subject)
              ? 'Advanced Programme subjects are excluded from this CPUT estimate'
              : 'Not selected by the qualification-specific CPUT APS formula',
        })
      }
      res.notes.push('CPUT APS results depend on the method printed for the specific qualification. NC and NC(V) entry routes are separate and are not converted by this NSC calculator.')
      return res
    }

    case 'cut': {
      // CUT counts the best six academic subjects and adds one LO point.
      // Life Orientation is outside the six academic subject slots.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: bandCut(m.mark) })
        if (m.mark < 30) {
          res.reviewNotes ??= []
          res.reviewNotes.push(`CUT's published NSC conversion table does not state the points for ${subjectLabel(m.subject)} at ${m.mark}%. Bokamoso provisionally assigns 0; confirm this boundary with CUT.`)
          res.notes.push(`${subjectLabel(m.subject)} is below 30%; 0 points is provisional because the published CUT scale begins at 30%.`)
        }
      }
      const lo = bestIn(marks, ['life-orientation'])
      if (lo) {
        // The current CUT Admission Points page says LO contributes one
        // point regardless of the percentage achieved.
        res.counted.push({ subject: lo.subject, mark: lo.mark, points: 1 })
      } else {
        res.notes.push('Enter Life Orientation to include CUT’s additional one-point component.')
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six CUT academic subjects are entered. Add the remaining subject marks for a complete estimate.`)
      if (lo) res.notes.push('CUT adds one Life Orientation point (maximum 1), regardless of the percentage achieved.')
      if (res.total >= 22 && res.total <= 26) {
        res.notes.push('CUT’s 2026 Calendar (3.11.9.6) says applicants scoring 22–26 must undergo a selection test. The current Admission Points page describes a selection test as potentially required, subject to programme vacancies. Treat this score as selection-review, not an admission outcome.')
      } else if (res.total < 22) {
        res.notes.push('CUT’s 2026 Calendar (3.11.9.7) says applicants below 22 points in the July or later NSC examination will not be admitted unless they improve their results through a further FET/TVET certificate or qualification.')
      }
      res.notes.push('CUT counts the best six academic subjects and adds one Life Orientation point. Programme-specific subject minimums and selection are checked separately.')
      const english = bestIn(marks, ENGLISH)
      if (english && english.mark >= 40 && english.mark < 50 && res.total >= 27) {
        res.reviewNotes ??= []
        res.reviewNotes.push('CUT generally expects 50% in English. Its 2026 Calendar says candidates with at least 27 CUT points and 40–49% English may be considered individually at the relevant Faculty Dean’s discretion; this is not automatic eligibility.')
      }
      for (const m of marks.filter((mark) => !chosen.some((item) => item.subject === mark.subject) && !isLO(mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subject is not counted in this CUT estimate' : 'Outside the best six academic subjects' })
      }
      return res
    }

    case 'ufs': {
      // UFS awards points to the best six academic subjects and adds a
      // separate one-point LO contribution from 60%. LO never occupies one
      // of the six academic subject slots.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: bandUfs(m.mark) })
        if (m.mark < 30) res.notes.push(`${subjectLabel(m.subject)} is below 30% and earns 0 UFS AP points.`)
      }
      const lo = bestIn(marks, ['life-orientation'])
      if (lo) {
        res.counted.push({ subject: lo.subject, mark: lo.mark, points: lo.mark >= 60 ? 1 : 0 })
        if (lo.mark < 60) res.notes.push('UFS awards the Life Orientation bonus point only from 60%.')
      } else {
        res.notes.push('Enter Life Orientation to calculate the possible additional UFS AP point (awarded from 60%).')
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six UFS academic subjects are entered. Add all six for a complete AP calculation.`)
      res.notes.push('UFS 2027 AP = best six academic subjects (0–29% earns zero) plus 1 point for Life Orientation at 60% or higher.')
      for (const m of marks.filter((mark) => !chosen.some((item) => item.subject === mark.subject) && !isLO(mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subject is not counted in the six academic subjects in this estimate' : 'Outside the six best academic subjects' })
      }
      return res
    }

    case 'tut': {
      // TUT's 2027 prospectus excludes Life Orientation and all Level 1
      // subjects (0–29%) from APS. It requires at least six NSC subjects,
      // but the accessible official 2027 text does not explicitly define
      // which six to select when more than six eligible marks are entered.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 30)
      const required = requiredSubjectGroups
      const chosen = chooseSubjects(pool, 6, required)
      if (pool.length > 6) {
        res.reviewNotes ??= []
        res.reviewNotes.push('TUT’s 2027 official guide confirms that Life Orientation and Level 1 subjects are excluded and that at least six NSC subjects are required, but the accessible official text does not explicitly say how the six APS subjects are selected when more than six eligible marks are available. Bokamoso provisionally selects the highest six (including a programme-required subject when supplied); confirm the selected-subject rule with TUT before relying on this score.')
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: bandTut(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} eligible subjects are available for TUT's six-subject APS. Life Orientation and Level 1 (0–29%) marks are excluded; add more eligible subject results if available.`)
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) res.notes.push('One or more programme-required subjects have not been entered; this course-specific APS may be incomplete.')
      res.notes.push('TUT 2027 excludes Life Orientation and Level 1 marks (0–29%) from APS. The official guide requires at least six NSC subjects; where more than six eligible subjects are entered, Bokamoso provisionally uses the highest six pending confirmation of TUT’s precise selection rule.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded' : isAP(m.subject) ? 'Advanced Programme subjects are excluded' : m.mark < 30 ? 'NSC Level 1 (0–29%) is excluded from TUT APS' : 'Outside the six counted subjects',
        })
      }
      return res
    }

    case 'standard7':
    case 'standard8':
    case 'nwu': {
      const band = uni.method === 'standard8' || uni.method === 'nwu' ? band8 : band7
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      // UJ requires programme-specific subjects in its APS. DUT's 2027 guide
      // specifies a programme basket only for certain routes (e.g. English plus
      // the next five best for Auditing/Tax); default DUT routes use top six.
      // UKZN requires English + Maths when more than seven subjects were taken.
      // NWU reserves two different official languages and Maths/Maths Literacy.
      const required = uni.id === 'uj' || uni.id === 'dut' ? requiredSubjectGroups : []
      const ukznCore = uni.method === 'standard8' && marks.length > 7 ? [ENGLISH, MATHS_ANY] : []
      const chosen = uni.method === 'nwu'
        ? chooseNwuSubjects(pool, 6)
        : chooseSubjects(pool, 6, [...ukznCore, ...required])
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six APS subjects are entered. Add the remaining eligible subjects for a complete estimate.`)
      if (uni.id === 'up' && pool.length > 6) {
        res.reviewNotes ??= []
        res.reviewNotes.push('UP’s 2026 Faculty of Economic and Management Sciences brochure says the APS is based on “any six” recognised NSC 20-credit subjects, while the 2027 general source confirms six recognised subjects but does not restate how to select them when more than six are available. This does not confirm a highest-six rule. Bokamoso provisionally selects the six highest marks; confirm subject selection with UP before relying on this score.')
      }
      if (requiredSubjectGroups.some((group) => !bestIn(pool, group))) res.notes.push('One or more programme-required subjects have not been entered; this course-specific APS may be incomplete.')
      if (uni.method === 'standard8' && marks.length > 7) {
        if (!bestIn(pool, ENGLISH)) res.notes.push('When more than seven subjects are taken, UKZN requires English in the six-subject calculation.')
        if (!bestIn(pool, MATHS_ANY)) res.notes.push('When more than seven subjects are taken, UKZN requires Mathematics or Mathematical Literacy in the six-subject calculation.')
      }
      if (uni.method === 'nwu') {
        const selectedLanguages = new Set(
          chosen
            .filter((mark) => LANGUAGES.includes(mark.subject))
            .map((mark) => mark.subject.replace(/-(hl|fal)$/, '')),
        )
        if (selectedLanguages.size < 2) {
          res.notes.push('NWU requires two different official language subjects among the three compulsory APS subjects; enter both language results.')
        }
        if (!chosen.some((mark) => MATHS_ANY.includes(mark.subject))) {
          res.notes.push('NWU requires Mathematics or Mathematical Literacy among the three compulsory APS subjects; enter the result.')
        }
        res.notes.push('NWU’s 2025 Council-approved Admissions Policy uses an 8-point NSC scale: two different official languages plus Mathematics or Mathematical Literacy, followed by the next three best eligible 20-credit subjects. Life Orientation is excluded. Maximum 48.')
        res.reviewNotes ??= []
        res.reviewNotes.push('NWU’s general bachelor requirements also require at least 50% in the language of education at Home or First Additional Language level. Bokamoso does not ask which subject was the language of education, so confirm this separate requirement with NWU before treating a potential match as final.')
      } else {
        res.notes.push(uni.method === 'standard8'
          ? 'UKZN uses six subjects and awards 8 points for 90%+; Life Orientation is excluded.'
          : 'Six best subjects are counted, excluding Life Orientation. Check the selected programme for additional subject requirements.')
      }
      if (uni.id === 'ukzn' && chosen.some((mark) => mark.mark >= 90)) {
        res.reviewNotes ??= []
        res.reviewNotes.push('UKZN’s 2027 prospectus says 90–100% earns 8 points, but the printed conversion table still places 80–100% in the 7-point row. Bokamoso follows the explicit 8-point statement; confirm a score using any selected 90%+ mark with UKZN before relying on it.')
      }
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is excluded' : isAP(m.subject) ? 'Advanced Programme subjects are excluded' : 'Outside the six counted subjects',
        })
      }
      return res
    }

    case 'ufh': {
      // UFH General Prospectus 2026 rules 3.5.3–3.5.5: seven subjects total —
      // six 20-credit non-LO subjects plus Life Orientation capped at 4 points —
      // on Table 1's University APS scale (0–29% = 0 through 90–100% = 8).
      // 2027 Study Guide cross-checks confirm minimum sums (for example 26, 28, 32).
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosenNonLo = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
      const lo = bestIn(marks, ['life-orientation'])
      for (const m of chosenNonLo) res.counted.push({ subject: m.subject, mark: m.mark, points: bandUfh(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: Math.min(bandUfh(lo.mark), 4) })
      res.max = 52
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosenNonLo.length < 6) res.notes.push(`Only ${chosenNonLo.length} of six non-Life Orientation subjects are entered for UFH. Add more 20-credit subject marks for a complete APS estimate.`)
      if (!lo) res.notes.push('Add Life Orientation to complete UFH’s seven-subject APS (Life Orientation is capped at 4 points).')
      if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this course-specific UFH APS may be incomplete.')
      }
      if (pool.length > 6) {
        res.notes.push('More than six non-Life Orientation subjects were entered; Bokamoso includes programme-required subjects and then the highest marks among the six 20-credit slots. Confirm final subject selection with UFH.')
      }
      res.notes.push('UFH General Prospectus 2026 (Tables 1 and 2): six 20-credit subjects plus Life Orientation on the 0–8 University APS scale (90–100%=8 … 0–29%=0). Life Orientation is capped at a maximum of 4 points for all undergraduate programmes, giving a maximum of 52.')
      for (const m of pool.filter((mark) => !chosenNonLo.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the six counted non-Life Orientation subjects' })
      }
      for (const m of marks.filter((mark) => isAP(mark.subject))) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Advanced Programme subjects are not included in this UFH APS' })
      }
      return res
    }

    case 'spu': {
      // SPU 2027 Undergraduate Prospectus (and 2026 PDF) p. 4 / printed page 2:
      // SPU base points 8..1, additional points for Mathematics and any HL (+2/+1),
      // and separate Life Orientation points 4..0. Bokamoso sums 6 non-LO + LO (max 56).
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const spuSubjectPoints = (mark: Mark) =>
        bandSpuBase(mark.mark) + (mark.subject === 'maths' || mark.subject.endsWith('-hl') ? spuBonus(mark.mark) : 0)
      // The SPU basket must be selected after its Mathematics/Home Language
      // bonuses are applied; picking the six highest raw percentages can omit
      // a bonus-bearing subject and leave a perfect learner below the maximum.
      const chosenNonLo = chooseSubjectsByScore(
        pool,
        6,
        nonLoOnlyGroups(requiredSubjectGroups),
        spuSubjectPoints,
      )
      const lo = bestIn(marks, ['life-orientation'])
      for (const m of chosenNonLo) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: spuSubjectPoints(m) })
      }
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: spuLoPoints(lo.mark) })
      const maximumBonus = chosenNonLo.reduce(
        (sum, mark) => sum + (mark.subject === 'maths' || mark.subject.endsWith('-hl') ? 2 : 0),
        0,
      )
      res.max = (6 * 8) + maximumBonus + 4
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosenNonLo.length < 6) res.notes.push(`Only ${chosenNonLo.length} of six non-Life Orientation subjects are entered for SPU. Add more subject marks for a complete SPU estimate.`)
      if (!lo) res.notes.push('Add Life Orientation to complete the seven-subject SPU estimate (Life Orientation uses its own 0–4 scale).')
      if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this course-specific SPU APS may be incomplete.')
      }
      const countedHls = res.counted.filter((item) => item.subject.endsWith('-hl'))
      if (countedHls.length > 1) {
        res.reviewNotes ??= []
        res.reviewNotes.push('More than one Home Language subject is included in this SPU estimate and both receive the Language (HL) bonus. SPU’s note says additional points apply to any official language taken as HL but does not explicitly describe multiple-HL stacking; confirm with SPU.')
      }
      res.notes.push('SPU 2027/2026 table: base 8 (90–100%) down to 1 (0–29%); +2 bonus at 60–100% and +1 at 40–59% for Mathematics and Home Languages; Life Orientation scored separately at 4/3/2/1 from 90/80/70/60% and 0 below 60%. Bokamoso sums six non-LO subjects plus Life Orientation (maximum 56); SPU’s table does not explicitly print the subject count, so confirm borderline selections with SPU.')
      for (const m of pool.filter((mark) => !chosenNonLo.some((c) => c.subject === mark.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the six counted non-Life Orientation subjects' })
      }
      return res
    }

    case 'smu': {
      // SMU Prospectus 2026/2027 (for 2027 intake): complete 1–7 conversion
      // (80–100%=7 … 0–29%=1). Most health routes count 7 named subjects incl. LO
      // at full points; S&T BSc/BSc-ECP use 6 named subjects excluding LO.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      if (courseMethod === 'smu-six-excl-lo') {
        const chosen = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
        for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
        res.max = 42
        res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
        if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of the six BSc subjects are entered. Add all six named non-Life Orientation subjects for a complete SMU BSc APS.`)
        if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
          res.notes.push('One or more programme-required subjects have not been entered; this course-specific SMU BSc APS may be incomplete.')
        }
        res.notes.push('SMU 2026/2027 Prospectus Science and Technology BSc/BSc-ECP tables: six named subjects excluding Life Orientation on the 1–7 scale (80–100%=7 … 0–29%=1), maximum 42. BSc minimum APS 25 and BSc-ECP minimum APS 24 apply alongside subject minimums.')
        for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject))) {
          res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from the SMU BSc/BSc-ECP APS' : isAP(m.subject) ? 'Advanced Programme subject is not counted' : 'Outside the six BSc subjects' })
        }
        return res
      }
      const chosenNonLo = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
      const lo = bestIn(marks, ['life-orientation'])
      for (const m of chosenNonLo) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: band7(lo.mark) })
      res.max = 49
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosenNonLo.length < 6) res.notes.push(`Only ${chosenNonLo.length} of the six non-Life Orientation subjects are entered. Add the remaining named subjects for a complete SMU APS.`)
      if (!lo) res.notes.push('Add Life Orientation to complete SMU’s seven named subjects (LO is counted at full 1–7 points on SMU’s seven-subject tables).')
      if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this course-specific SMU APS may be incomplete.')
      }
      res.notes.push('SMU 2026/2027 Prospectus 1–7 scale (80–100%=7 … 0–29%=1): seven named subjects including Life Orientation at full points on most health tables (maximum 49). SMU has no single free-choice basket; each course card applies its published subject basket, and S&T BSc courses use six subjects excluding LO (maximum 42).')
      for (const m of marks.filter((mark) => !res.counted.some((c) => c.subject === mark.subject))) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subjects are not counted' : 'Outside the seven named SMU subjects for this route' })
      }
      return res
    }

    case 'vut': {
      // VUT FMS 2027 Table 1: full 1–8 scale (90–100%=8 … 0–29%=1); LO excluded from
      // all points and bonuses. Six-subject cap excl. LO is verified in 2027 sources.
      // Faculty/programme bonus points are not added to this base estimate.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      res.max = 48
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of six VUT subjects are entered. Add more non-Life Orientation subject marks for a complete six-subject base APS.`)
      if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this course-specific VUT base APS may be incomplete.')
      }
      res.notes.push('VUT 2027 Table 1 base scale: six subjects excluding Life Orientation on 1–8 points (90–100%=8 … 0–29%=1), maximum base APS 48. Faculty and programme bonus points (e.g. named Accounting/Mathematics bonuses or FACS science bonuses) are NOT added here; VUT programme matches stay review-only where bonuses or faculty selection rules apply.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from VUT points and bonus calculations' : isAP(m.subject) ? 'Advanced Programme subject is not counted' : 'Outside the six counted VUT subjects' })
      }
      return res
    }

    case 'uzulu': {
      // FED 2026 Handbook FED.1.20.2–1.20.3 and FCAL handbook: 6 subjects (four
      // designated/prescribed + two recognised), LO excluded, 8-point table.
      // FSAE 2026 Handbook p. 12: six best excl. LO on 1–7 scale (course override).
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      if (courseMethod === 'uzulu-six-band7') {
        const chosen = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
        for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
        res.max = 42
        res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
        if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of six FSAE subjects are entered. Add more non-Life Orientation marks for a complete FSAE estimate.`)
        if (chosen.some((m) => m.mark === 80)) {
          res.reviewNotes ??= []
          res.reviewNotes.push('UNIZULU’s FSAE 2026 handbook table writes Level 7 as “>80%” while the national NSC Level 7 band starts at 80%. Bokamoso provisionally awards 7 points at exactly 80%; confirm any 80% subject mark with FSAE before relying on this score.')
        }
        res.notes.push('UNIZULU FSAE 2026 Handbook (Matriculation Points System, p. 12): best six subjects excluding Life Orientation on the NSC 1–7 scale, maximum 42. Programme minimums in FSAE tables are commonly 26, 28 or 30 points depending on the qualification.')
        for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 5)) {
          res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from FSAE APS' : isAP(m.subject) ? 'Advanced Programme subject is not counted' : 'Outside the best six FSAE subjects' })
        }
        return res
      }
      const chosen = chooseSubjects(pool, 6, nonLoOnlyGroups(requiredSubjectGroups))
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      res.max = 48
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < 6) res.notes.push(`Only ${chosen.length} of six UNIZULU subjects are entered. Add more non-Life Orientation marks for a complete APS estimate.`)
      if (requiredSubjectGroups.some((group) => nonLoOnlyGroups([group]).length > 0 && !bestIn(pool, group))) {
        res.notes.push('One or more programme-required subjects have not been entered; this course-specific UNIZULU APS may be incomplete.')
      }
      res.notes.push('UNIZULU Faculty of Education 2026 Handbook (FED.1.20.2–1.20.3) and FCAL handbook: six relevant subjects (four prescribed/designated and two recognised) excluding Life Orientation on the 8-point table (90–100%=8, 80–89%=7 … 0–29%=1), maximum 48. FSAE courses use a separate 1–7 basket and FHSS states five designated subjects with 26-point minimum without a conversion table.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded from UNIZULU APS' : isAP(m.subject) ? 'Advanced Programme subject is not counted' : 'Outside the six counted UNIZULU subjects' })
      }
      return res
    }

    case 'mut': {
      // MUT official admission page & 2026 prospectus: best five subjects on the
      // published table (40–49%=3 … 90–100%=8). Table omits 0–39%; general LO
      // treatment unstated, so LO is excluded consistently with CAO MUT rows.
      const limit = courseMethod === 'mut-best-six' ? 6 : 5
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = chooseSubjects(pool, limit, nonLoOnlyGroups(requiredSubjectGroups))
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: bandMut(m.mark) })
      res.max = limit === 6 ? 48 : 40
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (chosen.length < limit) res.notes.push(`Only ${chosen.length} of ${limit === 5 ? 'five' : 'six'} eligible subjects are entered for MUT. Add more subject marks for a complete MUT estimate.`)
      const belowForty = chosen.filter((m) => m.mark < 40)
      if (belowForty.length > 0) {
        res.reviewNotes ??= []
        res.reviewNotes.push(`MUT’s published points table omits marks below 40%. Counted subject(s) below 40% (${belowForty.map((m) => `${subjectLabel(m.subject)} ${m.mark}%`).join(', ')}) are provisionally assigned 0 points here; confirm MUT’s treatment of below-40% marks before relying on this score.`)
      }
      res.notes.push('MUT’s official admission page describes points aggregates from the best five subjects on the published 8-point scale (40–49%=3 through 90–100%=8). Bokamoso excludes Life Orientation (consistent with CAO 2027 MUT conditions stating points excluding LO) and provisionally assigns 0 below 40% with a review flag. Specific routes (e.g. ICT best six excl. LO) can use a different basket.')
      for (const m of marks.filter((mark) => !chosen.some((c) => c.subject === mark.subject)).slice(0, 5)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded in this best-five estimate consistent with CAO MUT excluding-LO conditions' : isAP(m.subject) ? 'Advanced Programme subject is not counted' : 'Outside MUT’s best-five subjects' })
      }
      return res
    }

    case 'ump': {
      // UMP's 2026 Almanac confirms the seven-subject basket (four compulsories
      // plus three electives). The half-LO weighting is explicitly published on
      // the Foundation Phase BEd page only; other routes remain review-only until
      // UMP confirms whether that weighting applies across programmes.
      const english = bestIn(marks, ENGLISH)
      const otherLanguage = bestIn(marks.filter((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject)), LANGUAGES)
      const maths = bestIn(marks, MATHS_ANY)
      const lo = bestIn(marks, ['life-orientation'])
      const compulsoryNonLo: Mark[] = []
      for (const core of [english, otherLanguage, maths]) {
        if (core && !compulsoryNonLo.some((item) => item.subject === core.subject)) compulsoryNonLo.push(core)
      }
      const compulsoryIds = new Set([...compulsoryNonLo.map((m) => m.subject), ...(lo ? [lo.subject] : [])])
      const electivesPool = marks.filter((m) => !compulsoryIds.has(m.subject) && !isLO(m.subject) && !isAP(m.subject))
      const compulsoryMatchedGroups = nonLoOnlyGroups(requiredSubjectGroups)
        .filter((group) => !compulsoryNonLo.some((core) => group.includes(core.subject)))
      const electives = chooseSubjects(electivesPool, 3, compulsoryMatchedGroups)
      for (const m of compulsoryNonLo) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      for (const m of electives) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: band7(lo.mark) / 2 })
      res.max = 45.5
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      if (!english) res.notes.push('Add English to complete UMP’s four compulsory subjects.')
      if (!otherLanguage) res.notes.push('Add one other recognised language alongside English to complete UMP’s two-language compulsory requirement.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy to complete UMP’s compulsory subjects.')
      if (!lo) res.notes.push('Add Life Orientation to complete UMP’s prescribed seven subjects (LO is scored at half its achievement rating).')
      if (electives.length < 3) res.notes.push(`Only ${electives.length} of the three elective subjects for UMP are entered. Add more elective subject marks for a complete UMP APS estimate.`)
      res.notes.push('UMP’s 2026 Almanac confirms the prescribed seven-subject basket: English, another recognised language, Mathematics or Mathematical Literacy, Life Orientation, and three electives. The Foundation Phase BEd page explicitly divides the Life Orientation achievement rating by two (maximum 45.5 overall). Other UMP programme pages do not restate that weighting.')
      if (courseMethod !== 'ump-foundation-phase-half-lo') {
        res.reviewNotes ??= []
        res.reviewNotes.push('UMP’s general seven-subject basket is confirmed in its 2026 Almanac, but the half-Life Orientation weighting is explicitly published on the Foundation Phase BEd page only. Bokamoso displays this seven-subject score as an estimate for this other programme; keep the match under review until UMP confirms the correct Life Orientation weighting and programme-specific APS method.')
      }
      for (const m of marks.filter((mark) => !res.counted.some((c) => c.subject === mark.subject))) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subject is not counted' : isLO(m.subject) ? 'Duplicate Life Orientation row is not counted twice' : 'Outside UMP’s four compulsories plus three best electives' })
      }
      return res
    }

    default: {
      // Fail closed if a future directory entry introduces a method that this
      // calculator build does not implement. Never return the configured
      // university maximum alongside an uncalculated zero total.
      res.total = 0
      res.max = 0
      res.counted = []
      res.excluded = []
      res.notes.push(`The ${uni.name} scoring method is not implemented in this version. No APS is displayed until the method is supported and verified.`)
      return res
    }
  }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
