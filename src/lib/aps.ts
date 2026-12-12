import type { ApsResult, LearnerProfile, SubjectMark, University } from '@/types'
import { ENGLISH, MATHS_ANY, subjectLabel } from '@/data/subjects'

type Mark = { subject: string; mark: number }

/**
 * Validate entered marks before scoring. A duplicated subject could otherwise
 * be counted more than once, while an out-of-range value could be silently
 * discarded and leave a misleadingly complete score.
 */
const profileMarkIssues = (profile: LearnerProfile): string[] => {
  const subjects = Array.isArray(profile.subjects) ? profile.subjects : []
  const entered = subjects.filter((subject) => subject && subject.mark !== '')
  const issues: string[] = []
  const invalidSubjects = entered
    .filter((subject) => typeof subject.mark !== 'number' || !Number.isFinite(subject.mark) || subject.mark < 0 || subject.mark > 100)
    .map((subject) => subjectLabel(subject.subject))

  if (invalidSubjects.length > 0) {
    issues.push(
      `Check the mark entered for ${invalidSubjects.join(', ')}. Marks must be valid percentages from 0 to 100; no APS score is shown until this is corrected.`,
    )
  }

  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const subject of entered) {
    if (typeof subject.mark !== 'number' || !Number.isFinite(subject.mark) || subject.mark < 0 || subject.mark > 100) continue
    if (seen.has(subject.subject)) duplicates.add(subject.subject)
    seen.add(subject.subject)
  }
  if (duplicates.size > 0) {
    issues.push(
      `More than one mark is entered for ${[...duplicates].map(subjectLabel).join(', ')}. Keep one result per subject before calculating APS.`,
    )
  }

  return issues
}

const validMarks = (profile: LearnerProfile): Mark[] =>
  (Array.isArray(profile.subjects) ? profile.subjects : [])
    .filter(
      (s): s is SubjectMark & { mark: number } =>
        typeof s.mark === 'number' && Number.isFinite(s.mark) && s.mark >= 0 && s.mark <= 100,
    )
    .map((s) => ({ subject: s.subject, mark: s.mark }))

/** Standard NSC 7-point band */
export const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** Extended 8-point band used by UKZN (A+ for 90%+) */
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
const STELLENBOSCH_LANGUAGES = ['english-hl', 'english-fal', 'afrikaans-hl', 'afrikaans-fal']

function baseResult(uni: University): ApsResult {
  return { uni, total: 0, max: uni.max, complete: false, counted: [], excluded: [], notes: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(uni: University, profile: LearnerProfile, requiredSubjects: string[] = []): ApsResult {
  const res = baseResult(uni)
  if (uni.method === 'pending') {
    res.notes.push('The official APS method for this institution has not yet been verified. No score is displayed to avoid misleading you.')
    return res
  }

  const markIssues = profileMarkIssues(profile)
  if (markIssues.length > 0) {
    res.notes.push(...markIssues)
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
      res.notes.push('The official APS method for this institution has not yet been verified. No score is displayed to avoid misleading you.')
      return res
    }






    case 'dut': {
      // DUT's official 2027 Study Opportunities prospectus (p. 1) gives
      // the NSC 1–7 scale and calculates the top six 20-credit subjects,
      // excluding Life Orientation. The separate Senior Certificate table
      // uses a different HG/SG conversion and must not be applied to NSC marks.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const dutBand = (pct: number): number =>
        pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1
      for (const m of chosen.slice(0, 6)) res.counted.push({ subject: m.subject, mark: m.mark, points: dutBand(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length >= 6
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible NSC subject mark(s) for DUT's six-subject score.`)
      res.notes.push('DUT 2027 NSC scoring uses the 1–7 scale. Programme prospectus entries prescribe additional subject levels and selection rules; meeting minimum requirements does not guarantee a place.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : isAP(m.subject) ? 'Advanced Programme subject excluded' : 'Outside the best six subjects' })
      }
      return res
    }

    case 'mut': {
      // MUT's public admissions page confirms a best-five headline and an
      // 8-point matrix, but does not settle the universal subject pool or
      // Life Orientation treatment. Programme pages differ, so do not infer
      // a university-wide formula from one qualification or older rules.
      res.notes.push('MUT’s general APS method is pending verification. Its admissions page publishes a best-five headline and an 8-point matrix, but the universal subject pool and Life Orientation treatment are not sufficiently clear. No score or eligibility result is displayed; check the exact programme requirements.')
      return res
    }

    case 'unizulu': {
      // UNIZULU's official 2027 undergraduate brochure shows a six-subject
      // calculation, excludes LO from the example, and uses an 8-point scale.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const unizuluBand = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : pct >= 10 ? 1 : 0
      for (const m of chosen.slice(0, 6)) res.counted.push({ subject: m.subject, mark: m.mark, points: unizuluBand(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length >= 6
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible academic subject mark(s) for UNIZULU's six-subject score.`)
      res.notes.push('UNIZULU 2027 excludes Life Orientation from its six-subject points example. Faculty and programme-specific subject requirements and selection rules still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : isAP(m.subject) ? 'Advanced Programme subject excluded' : 'Outside the best six subjects' })
      }
      return res
    }

    case 'ufh': {
      // UFH's 2027 online calculator requires English, a second language,
      // Mathematics, Life Orientation and three further subjects.
      // The published UFH points scale gives 8 for 90-100%, down to 2 for
      // 30-39%; below 30 earns zero. LO is capped at four points.
      const english = marks.filter((m) => ENGLISH.includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const secondLanguage = marks
        .filter((m) => m.subject.endsWith('-hl') || m.subject.endsWith('-fal'))
        .filter((m) => !ENGLISH.includes(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const maths = marks.filter((m) => ['maths', 'maths-lit', 'tech-maths'].includes(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const lo = marks.find((m) => isLO(m.subject))
      const academicPool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen: Mark[] = []
      for (const required of [english, secondLanguage, maths]) {
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const key of requiredSubjects) {
        const required = academicPool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of academicPool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const ufhBand = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0
      for (const m of chosen.slice(0, 6)) res.counted.push({ subject: m.subject, mark: m.mark, points: ufhBand(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: Math.min(4, ufhBand(lo.mark)) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && secondLanguage && maths && lo && chosen.length >= 6)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; UFH’s calculator requires a first language.')
      if (!secondLanguage) res.notes.push('Add a second language subject; UFH’s calculator requires it.')
      if (!maths) res.notes.push('Add Mathematics, Mathematical Literacy or Technical Mathematics; UFH’s calculator requires a Mathematics subject.')
      if (!lo) res.notes.push('Add Life Orientation; UFH’s calculator requires it and caps its contribution at 4 points.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible academic subject mark(s) for UFH's six-subject score.`)
      res.notes.push('UFH 2027 programme requirements set additional subject-level minimums and programme-specific APS thresholds. The general calculator score does not guarantee admission.')
      for (const m of marks.filter((m) => !chosen.includes(m) && !isLO(m.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subject excluded' : 'Outside the six required academic subjects' })
      }
      return res
    }

    case 'spu': {
      // SPU 2027: six best eligible subjects, plus additional Mathematics,
      // Home Language and Life Orientation points from the published table.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const spuBase = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1
      const lo = marks.find((m) => isLO(m.subject))
      for (const m of chosen) {
        const languageBonus = m.subject.endsWith('-hl') ? (m.mark >= 50 ? (m.mark >= 60 ? 2 : 1) : 0) : 0
        const mathsBonus = m.subject === 'maths' ? (m.mark >= 50 ? (m.mark >= 60 ? 2 : 1) : 0) : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points: spuBase(m.mark) + languageBonus + mathsBonus })
      }
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: lo.mark >= 90 ? 4 : lo.mark >= 80 ? 3 : lo.mark >= 60 ? 2 : lo.mark >= 50 ? 1 : 0 })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && Boolean(lo)
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible academic subject mark(s) for SPU's six-subject score.`)
      if (!lo) res.notes.push('Add Life Orientation; SPU awards a separate LO contribution.')
      res.notes.push('SPU adds bonus points for Mathematics and an official-language Home Language, and a separate Life Orientation contribution. The 2027 prospectus table is applied; programme-specific requirements and selection remain separate.')
      for (const m of marks.filter((m) => !chosen.includes(m) && !isLO(m.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isAP(m.subject) ? 'Advanced Programme subject excluded' : 'Outside the best 6' })
      }
      return res
    }

    case 'univen': {
      // UNIVEN 2027: best seven subjects; LO excluded; marks below 40% earn no APS.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 40)
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: Math.round(m.mark) / 10 })
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      res.complete = chosen.length === 7
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more eligible subjects at 40% or above to calculate the full UNIVEN score.`)
      res.notes.push('UNIVEN 2027 uses up to seven highest subjects, excludes Life Orientation, and excludes subjects below 40%. The displayed score uses the published percentage ÷ 10 scale; programme-specific minimums still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : m.mark < 40 ? 'Below 40%; excluded from APS' : isAP(m.subject) ? 'Advanced Programme subject excluded' : 'Outside the best 7' })
      }
      return res
    }

    case 'smu': {
      // SMU school admission pages use an NSC points conversion scale.
      // Programme tables identify compulsory subjects and include LO in
      // several school-specific totals; keep the seven-subject base estimate
      // separate from each programme's selection score.
      const pool = sortedByMark.filter((m) => !isAP(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const smuPoints = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: smuPoints(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 56
      res.complete = chosen.length === 7
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more subject mark(s) to calculate the full seven-subject SMU score.`)
      res.notes.push('SMU school admission pages publish an 8-point NSC conversion scale. Several programme tables explicitly include Life Orientation alongside six other subjects. This is a general seven-subject estimate only: compulsory subjects, minimum subject levels, preselection scores and competitive school-specific selection rules must be checked for each programme.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the selected seven subjects' })
      }
      return res
    }

    case 'wsu': {
      // WSU 2027: two language subjects (including English) plus four
      // other subjects; required programme subjects are included in the four.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const otherLanguage = pool.find((m) => m.subject.endsWith('-hl') || m.subject.endsWith('-fal'))
      const chosen: Mark[] = []
      const add = (m: Mark | undefined) => {
        if (m && !chosen.includes(m) && chosen.length < 6) chosen.push(m)
      }
      add(english)
      add(otherLanguage)
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) add(required)
      }
      for (const m of pool) add(m)
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 48
      res.complete = Boolean(english && otherLanguage && chosen.length === 6)
      if (!english) res.notes.push('Add English; WSU includes English in its two-language category.')
      if (!otherLanguage) res.notes.push('Add another language subject; WSU requires two language subjects in its six-subject APS.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full WSU APS.`)
      res.notes.push('WSU 2027 calculates the six-subject APS from two language subjects (including English) and the four highest other subjects. Life Orientation is excluded. Programme-required subjects must be included among the four other subjects. Programme-specific thresholds still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the WSU six-subject selection' })
      }
      return res
    }

    case 'tut': {
      // TUT 2027: best six NSC subjects, excluding LO and level-1 subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 30)
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 42
      res.complete = chosen.length === 6
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subjects at 30% or above to calculate the full TUT APS.`)
      res.notes.push('TUT excludes Life Orientation and subjects at NSC achievement level 1 from its APS. The six-subject score uses the NSC achievement-level points. Programme-specific compulsory subjects, degree/diploma endorsement and selection assessments still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : m.mark < 30 ? 'NSC achievement level 1 excluded' : 'Outside the selected six' })
      }
      return res
    }

    case 'vut': {
      // VUT 2027: up to six subjects, excluding LO; published APS bands
      // start at 40% (level 3) and rise to 8 points for 90%+.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const vutPoints = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : 0
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: vutPoints(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 48
      res.complete = chosen.length === 6
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more academic subject mark(s) to calculate the full VUT APS.`)
      res.notes.push('VUT 2027 programme tables use up to six subjects and exclude Life Orientation. The published point bands award 3–8 points from 40% upwards; marks below 40% receive no points in this implementation. Programme-specific APS thresholds and compulsory subjects vary and must be checked separately.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the selected six' })
      }
      return res
    }

    case 'nmu': {
      // NMU 2027 Applicant Score: six subject percentages (out of 600).
      // Home language, first additional language and one mathematics option
      // are compulsory; programme-required subjects are also forced in.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const homeLanguage = pool.find((m) => m.subject.endsWith('-hl'))
      const additionalLanguage = pool.find((m) => m.subject.endsWith('-fal'))
      const maths = pool.find((m) => ['maths', 'maths-lit', 'tech-maths'].includes(m.subject))
      const chosen: Mark[] = []
      const add = (m: Mark | undefined) => {
        if (m && !chosen.includes(m) && chosen.length < 6) chosen.push(m)
      }
      add(homeLanguage)
      add(additionalLanguage)
      add(maths)
      for (const key of requiredSubjects) add(pool.find((m) => m.subject === key))
      for (const m of pool) {
        if (chosen.length >= 6) break
        add(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 600
      res.complete = Boolean(homeLanguage && additionalLanguage && maths && chosen.length === 6)
      if (!homeLanguage) res.notes.push('Add your Home Language result; NMU requires it in the six-subject Applicant Score.')
      if (!additionalLanguage) res.notes.push('Add your First Additional Language result; NMU requires it in the six-subject Applicant Score.')
      if (!maths) res.notes.push('Add Mathematics, Mathematical Literacy or Technical Mathematics; NMU requires one of these.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full NMU Applicant Score.`)
      res.notes.push('NMU uses six subject percentages for a base Applicant Score out of 600. Life Orientation is excluded. Applicants from quintile 1–3 schools with at least 50% in Life Orientation may receive 7 additional points; this conditional bonus is not included because the learner profile does not yet record school quintile.')
      res.notes.push('For learners with eight or more subjects, programme-required subjects must be included before filling remaining places with the next-highest subjects. Programme-specific subject thresholds and merit selection still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded from the six-subject score' : 'Outside the selected six' })
      }
      return res
    }

    case 'uct': {
      // UCT APS: English plus the five best other eligible subjects.
      // Programme-required subjects must be included; faculty FPS/NBT adjustments are separate.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      // UCT includes programme-required subjects before filling the remaining best-six places.
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        const points = m.mark >= 40 ? m.mark : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points })
        if (m.mark < 40) res.notes.push(`${subjectLabel(m.subject)} is below 40% and scores 0 in the UCT APS.`)
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && chosen.length === 6)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; UCT includes English.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full UCT APS.`)
      res.notes.push('UCT faculty points scores may double-count selected subjects or add NBT scores; this display is the base APS only.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the selected six' })
      }
      return res
    }

    case 'wits': {
      // Wits uses the best seven subjects, including English and Life Orientation.
      const english = sortedByMark.find((m) => isEnglish(m.subject))
      const lo = sortedByMark.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      if (lo && !chosen.includes(lo)) chosen.push(lo)
      for (const key of requiredSubjects) {
        const required = sortedByMark.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of sortedByMark) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: witsScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && lo && chosen.length === 7)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; Wits requires English.')
      if (!lo) res.notes.push('Add Life Orientation; Wits includes it in the seven-subject score.')
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more subject mark(s) to calculate the full Wits score.`)
      res.notes.push('Wits scores the best seven subjects, including Life Orientation. English and Mathematics use the enhanced points column; programme-specific subject requirements still apply.')
      return res
    }

    case 'uwc': {
      // UWC weighted score: English, Maths/Maths Lit, LO and four other subjects.
      const english = sortedByMark.find((m) => isEnglish(m.subject))
      const maths = sortedByMark.find((m) => MATHS_ANY.includes(m.subject))
      const lo = sortedByMark.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      for (const must of [english, maths, lo]) {
        if (must && !chosen.includes(must)) chosen.push(must)
      }
      for (const key of requiredSubjects) {
        const required = sortedByMark.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of sortedByMark) {
        if (chosen.length >= 7) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || MATHS_ANY.includes(m.subject) ? 'core' : isLO(m.subject) ? 'lo' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: uwcScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = Boolean(english && maths && lo && chosen.length === 7)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; it is a weighted component at UWC.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy; it is a weighted component at UWC.')
      if (!lo) res.notes.push('Add Life Orientation; it is included in UWC’s weighted points system.')
      if (chosen.length < 7) res.notes.push(`Add ${7 - chosen.length} more subject mark(s) to calculate the full UWC score.`)
      res.notes.push('UWC weights English and Mathematics/Mathematical Literacy, includes Life Orientation and counts four other subjects.')
      return res
    }

    case 'maties': {
      // Current model is a provisional six-subject average; credit eligibility needs faculty-level verification.
      const noLO = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const language = noLO.find((m) => STELLENBOSCH_LANGUAGES.includes(m.subject))
      const chosen: Mark[] = []
      if (language) chosen.push(language)
      for (const key of requiredSubjects) {
        const required = noLO.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of noLO) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const sum = chosen.reduce((total, item) => total + item.mark, 0)
      res.total = chosen.length ? Math.round((sum / chosen.length) * 10) / 10 : 0
      res.complete = Boolean(language && chosen.length === 6)
      if (!language) res.notes.push('Add an eligible language mark for the Stellenbosch calculation.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full score.`)
      res.notes.push('This is the NSC aggregate estimate. Faculty selection marks can weight subjects differently (for example, Mathematics may count twice), so this is not a programme selection score.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the selected six' })
      }
      return res
    }

    case 'ufs': {
      // UFS 2027: six academic subjects; LO contributes one point from 60%.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const lo = marks.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      const ufsPoints = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: ufsPoints(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: lo.mark >= 60 ? 1 : 0 })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && Boolean(lo)
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more academic subject mark(s) to calculate the full UFS AP score.`)
      if (!lo) res.notes.push('Add Life Orientation; UFS awards one additional point for 60% or higher.')
      res.notes.push('UFS uses six academic subjects, awards no points below 30%, and adds one Life Orientation point from 60%. Programme-specific subject requirements and merit selection still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m) && !isLO(m.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the selected six academic subjects' })
      }
      return res
    }

    case 'cut': {
      // CUT: best six academic subjects on its 0–8 scale, plus one LO point.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const lo = marks.find((m) => isLO(m.subject))
      const chosen = pool.slice(0, 6)
      const cutBand = (pct: number): number =>
        pct >= 90 ? 8 : pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 0
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: cutBand(m.mark) })
      if (lo) res.counted.push({ subject: lo.subject, mark: lo.mark, points: 1 })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.max = 49
      res.complete = chosen.length === 6 && Boolean(lo)
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible academic subject mark(s) to calculate the full CUT score.`)
      if (!lo) res.notes.push('Add Life Orientation; CUT adds up to one point for this subject.')
      res.notes.push('CUT uses the six best academic subjects on its 0–8 scale, excludes Life Orientation from those six and adds one Life Orientation point (maximum 49). The official CUT page generally requires at least 50% in English; programme rules and selection requirements still apply.')
      for (const m of marks.filter((m) => !chosen.includes(m) && !isLO(m.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the best six academic subjects' })
      }
      return res
    }

    case 'cput':
    case 'cput2':
    case 'cput3': {
      // CPUT publishes three distinct APS methods. Programme data must select
      // the correct variant; the institution default is Method 1 only.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const maths = pool.find((m) => m.subject === 'maths')
      const science = pool.find((m) => m.subject === 'physical-sciences')
      const accounting = pool.find((m) => m.subject === 'accounting')
      const chosen: Mark[] = []
      const weighted: { subject: string; mark: number; weight: number }[] = []
      const add = (m: Mark | undefined, weight = 1) => {
        if (!m || weighted.some((item) => item.subject === m.subject)) return
        weighted.push({ subject: m.subject, mark: m.mark, weight })
        chosen.push(m)
      }

      if (uni.method === 'cput2') {
        add(english)
        add(maths, 2)
        add(science, 2)
        for (const key of requiredSubjects) add(pool.find((m) => m.subject === key))
        for (const m of pool) {
          if (weighted.length >= 4) break
          add(m)
        }
        res.max = 60
      } else if (uni.method === 'cput3') {
        add(english)
        add(maths, 2)
        add(accounting, 2)
        for (const key of requiredSubjects) add(pool.find((m) => m.subject === key))
        for (const m of pool) {
          if (weighted.length >= 6) break
          add(m)
        }
        res.max = 80
      } else {
        add(english)
        for (const key of requiredSubjects) add(pool.find((m) => m.subject === key))
        for (const m of pool) {
          if (weighted.length >= 6) break
          add(m)
        }
        res.max = 60
      }

      for (const item of weighted) {
        res.counted.push({ subject: item.subject, mark: item.mark, points: item.mark * item.weight / 10 })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      const requiredPresent = uni.method === 'cput2'
        ? Boolean(english && maths && science && weighted.length === 4)
        : uni.method === 'cput3'
          ? Boolean(english && maths && accounting && weighted.length === 6)
          : Boolean(english && weighted.length === 6)
      res.complete = requiredPresent
      if (!english) res.notes.push('Add English; all three CPUT APS methods include English.')
      if (uni.method === 'cput2' && !maths) res.notes.push('CPUT Method 2 requires Mathematics.')
      if (uni.method === 'cput2' && !science) res.notes.push('CPUT Method 2 requires Physical Sciences.')
      if (uni.method === 'cput3' && !maths) res.notes.push('CPUT Method 3 requires Mathematics.')
      if (uni.method === 'cput3' && !accounting) res.notes.push('CPUT Method 3 requires Accounting.')
      if (weighted.length < (uni.method === 'cput2' ? 4 : 6)) {
        res.notes.push(`Add ${(uni.method === 'cput2' ? 4 : 6) - weighted.length} more eligible subject mark(s) to calculate this CPUT APS method.`)
      }
      res.notes.push(
        uni.method === 'cput2'
          ? 'CPUT Method 2 doubles Mathematics and Physical Sciences, then adds English and the next best subject; Life Orientation is excluded.'
          : uni.method === 'cput3'
            ? 'CPUT Method 3 doubles Mathematics and Accounting, then adds English and the three next best subjects; Life Orientation is excluded.'
            : 'CPUT Method 1 uses the six highest eligible subject percentages, including English and any programme-required subjects, divided by 10; Life Orientation is excluded. Check the qualification prospectus to confirm the correct method.'
      )
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside this CPUT method calculation' })
      }
      return res
    }

    case 'rhodes': {
      // Rhodes 2027: six best NSC subjects, with English and programme-required
      // subjects included; Life Orientation is excluded from points.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: Math.round((m.mark / 10) * 10) / 10 })
      }
      res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
      res.complete = Boolean(english && chosen.length === 6)
      if (!english) res.notes.push('Add English Home Language or First Additional Language; Rhodes includes English in the six-subject APS.')
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full Rhodes APS.`)
      res.notes.push('Rhodes excludes Life Orientation from APS points but requires at least 50% in Life Orientation for acceptance. A bachelor pass and programme-specific subject requirements also apply; NBTs are recommended and may inform discretionary decisions.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded from points' : 'Outside the selected six' })
      }
      return res
    }

    case 'standard7':
    case 'standard8': {
      const band = uni.method === 'standard8' ? band8 : band7
      const pool = sortedByMark.filter((m) => !isLO(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const maths = pool.find((m) => MATHS_ANY.includes(m.subject))
      const chosen: Mark[] = []
      // UKZN's published six-subject formula requires English and Mathematics/Maths Literacy.
      // Other six-subject institutions force only the subjects specified by the programme.
      if (uni.method === 'standard8') {
        for (const must of [english, maths]) {
          if (must && !chosen.includes(must)) chosen.push(must)
        }
      }
      for (const key of requiredSubjects) {
        const required = pool.find((m) => m.subject === key)
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (!chosen.includes(m)) chosen.push(m)
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.complete = chosen.length === 6 && (uni.method !== 'standard8' || Boolean(english && maths))
      if (uni.method === 'standard8' && !english) res.notes.push(`${uni.short} requires English (HL or FAL) in the six-subject calculation.`)
      if (uni.method === 'standard8' && !maths) res.notes.push(`${uni.short} requires Mathematics or Mathematical Literacy in the six-subject calculation.`)
      if (chosen.length < 6) res.notes.push(`Add ${6 - chosen.length} more eligible subject mark(s) to calculate the full ${uni.short} score.`)
      if (uni.method === 'standard8') res.notes.push(`${uni.short} awards an 8th point for 90%+.`)
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation excluded' : 'Outside the best 6' })
      }
      return res
    }
  }

  // Defensive fallback for any future scoring method not yet implemented.
  res.notes.push('The scoring method for this institution is not available yet. No eligibility conclusion can be made.')
  return res
}

/** Best mark the learner has in any of the given subject keys */
export const bestIn = (profile: LearnerProfile, keys: string[]): Mark | undefined => {
  if (profileMarkIssues(profile).length > 0) return undefined
  return validMarks(profile)
    .filter((m) => keys.includes(m.subject))
    .sort((a, b) => b.mark - a.mark)[0]
}

/** NSC pass type from the standard-scale APS (English + Maths gates applied) */
export function matricPassType(profile: LearnerProfile): { type: string; aps: number; qualifies: boolean } {
  if (profileMarkIssues(profile).length > 0) {
    return { type: 'Check subject marks', aps: 0, qualifies: false }
  }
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
