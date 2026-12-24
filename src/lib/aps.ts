import type { ApsResult, LearnerProfile, SubjectMark, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] =>
  profile.subjects
    .filter((s): s is SubjectMark & { mark: number } => typeof s.mark === 'number' && s.mark >= 0)
    .map((s) => ({ subject: s.subject, mark: Math.min(100, Math.max(0, s.mark)) }))

/** Standard NSC 7-point band */
export const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/** Eight-point admissions band used by NWU and WSU (90%+ earns 8 points). */
export const band8 = (pct: number): number => (pct >= 90 ? 8 : band7(pct))

/** TUT excludes NSC Level 1 (0–29%) from its APS calculation. */
const bandTut = (pct: number): number => (pct >= 30 ? band7(pct) : 0)

/** UNIVEN 2027 score: eligible marks at 40%+ convert to a tenth-scale score. */
const univenScale = (pct: number): number => (pct >= 40 ? Math.round(pct) / 10 : 0)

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
  return { uni, complete: false, total: 0, max: uni.max, counted: [], excluded: [], notes: [], eligibilityIssues: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(
  uni: University,
  profile: LearnerProfile,
  requiredSubjectGroups: string[][] = [],
): ApsResult {
  const marks = validMarks(profile)
  const res = baseResult(uni)

  if (uni.method === 'pending') {
    res.notes.push('This institution or qualification-specific calculation is not enabled yet. The app will not guess an APS; check the current official prospectus.')
    return res
  }

  if (marks.length === 0) {
    res.notes.push('Add your subject marks to see a score.')
    return res
  }

  const sortedByMark = [...marks].sort((a, b) => b.mark - a.mark)
  const bestInGroup = (group: string[]) => sortedByMark.find((m) => group.includes(m.subject))
  const addRequiredGroups = (
    chosen: Mark[],
    limit: number,
    pickFromGroup: (group: string[]) => Mark | undefined = bestInGroup,
  ): boolean => {
    let complete = true
    for (const group of requiredSubjectGroups) {
      const required = pickFromGroup(group)
      if (!required) {
        complete = false
        res.notes.push(`Required subject not entered: ${group.map(subjectLabel).join(' or ')}.`)
      } else if (!chosen.includes(required)) {
        if (chosen.length < limit) chosen.push(required)
        else {
          complete = false
          res.notes.push(`${subjectLabel(required.subject)} is required for this programme but the APS subject limit is already full. Check the institution's programme rules.`)
        }
      }
    }
    return complete
  }
  const fillFromBest = (chosen: Mark[], pool: Mark[], limit: number) => {
    for (const mark of pool) {
      if (chosen.length >= limit) break
      if (!chosen.includes(mark)) chosen.push(mark)
    }
  }
  const record = (chosen: Mark[], pointsFor: (mark: Mark) => number) => {
    for (const mark of chosen) {
      res.counted.push({ subject: mark.subject, mark: mark.mark, points: pointsFor(mark) })
    }
    res.total = Math.round(res.counted.reduce((sum, item) => sum + item.points, 0) * 10) / 10
    for (const mark of marks.filter((item) => !chosen.includes(item)).slice(0, 5)) {
      res.excluded.push({
        subject: mark.subject,
        mark: mark.mark,
        reason: isLO(mark.subject)
          ? 'Life Orientation is excluded from this institution’s APS'
          : isAP(mark.subject) && uni.method !== 'wits'
            ? 'Advanced Programme / Further Studies subjects are not counted in this institution’s APS'
            : uni.method === 'univen' && mark.mark < 40
              ? 'UNIVEN excludes subjects below 40% from its APS'
              : uni.method === 'tut' && mark.mark < 30
                ? 'TUT excludes NSC achievement Level 1 (0–29%) subjects from its APS'
                : 'Not selected in the institution’s APS subject set',
      })
    }
  }

  switch (uni.method) {
    case 'uct': {
      // UCT uses six subjects. English and the programme's required subjects
      // must be included; Life Orientation and Advanced Programme subjects are excluded.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      else res.notes.push('UCT requires English in the APS subject set. Add English HL or FAL for a complete calculation.')
      const requiredComplete = addRequiredGroups(chosen, 6)
      fillFromBest(chosen, pool, 6)
      record(chosen, (m) => (m.mark >= 40 ? m.mark : 0))
      res.complete = Boolean(english) && requiredComplete && chosen.length === 6
      if (chosen.some((m) => m.mark < 40)) {
        res.notes.push('At UCT, a subject below 40% contributes 0 to the APS.')
      }
      res.notes.push(
        requiredSubjectGroups.length > 0
          ? 'This course estimate includes the recorded programme subject requirements in the six-subject APS set. Confirm any additional faculty rules and NBT requirements.'
          : 'This is a general six-subject estimate. A course-specific UCT APS may differ when the programme requires particular subjects to be included.',
      )
      return res
    }

    case 'wits': {
      // Wits uses the best seven, including English and Life Orientation.
      // Faculty-specific required subjects must also be included where applicable.
      // Wits explicitly counts Further Studies (formerly AP) subjects in its best seven.
      const pool = sortedByMark
      const english = pool.find((m) => isEnglish(m.subject))
      const lifeOrientation = pool.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      else res.notes.push('Wits requires English HL or FAL. Add the English mark for a complete APS calculation.')
      if (lifeOrientation) chosen.push(lifeOrientation)
      else res.notes.push('Life Orientation is one of Wits’s seven APS subjects. Add its mark for a complete calculation.')
      const targetCount = 7 - (english ? 0 : 1) - (lifeOrientation ? 0 : 1)
      const witsPoints = (mark: Mark) => {
        const kind = isEnglish(mark.subject) || isMaths(mark.subject)
          ? 'core'
          : isLO(mark.subject)
            ? 'lo'
            : 'other'
        return witsScale(mark.mark, kind)
      }
      const requiredComplete = addRequiredGroups(chosen, targetCount, (group) =>
        pool
          .filter((mark) => group.includes(mark.subject))
          .sort((a, b) => witsPoints(b) - witsPoints(a) || Number(isMaths(b.subject)) - Number(isMaths(a.subject)))[0],
      )
      const bestRemainingByWitsPoints = pool
        .filter((mark) => !chosen.includes(mark))
        .sort((a, b) => witsPoints(b) - witsPoints(a) || b.mark - a.mark)
      fillFromBest(chosen, bestRemainingByWitsPoints, targetCount)
      record(chosen, witsPoints)
      res.complete = Boolean(english && lifeOrientation) && requiredComplete && chosen.length === 7
      res.notes.push('Wits uses the best seven subjects, including Life Orientation. English and pure Mathematics use the weighted column; Mathematical Literacy uses the other-subject column.')
      res.notes.push(
        requiredSubjectGroups.length > 0
          ? 'Recorded programme subject requirements are included in this course-specific seven-subject estimate. Check the current faculty entry rules for any further compulsory subjects.'
          : 'This is a general seven-subject estimate. Faculty-specific required subjects can change which seven marks must be counted.',
      )
      return res
    }

    case 'uwc': {
      // UWC specifies a fixed seven-subject structure, not the seven highest marks:
      // English + another language + Maths/Maths Lit + LO + the best three other subjects.
      const pool = sortedByMark.filter((m) => !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const otherLanguage = pool.find((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
      const maths = pool
        .filter((m) => MATHS_ANY.includes(m.subject))
        .sort((a, b) =>
          uwcScale(b.mark, isMaths(b.subject) ? 'core' : 'other') -
          uwcScale(a.mark, isMaths(a.subject) ? 'core' : 'other') ||
          Number(isMaths(b.subject)) - Number(isMaths(a.subject)),
        )[0]
      const lifeOrientation = pool.find((m) => isLO(m.subject))
      const chosen: Mark[] = []
      for (const required of [english, otherLanguage, maths, lifeOrientation]) {
        if (required && !chosen.includes(required)) chosen.push(required)
      }
      if (!english) res.notes.push('UWC requires an English mark in the fixed APS subject set.')
      if (!otherLanguage) res.notes.push('UWC requires an additional-language mark in the fixed APS subject set.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy for UWC’s fixed APS subject set.')
      if (!lifeOrientation) res.notes.push('Add Life Orientation for UWC’s fixed APS subject set.')
      fillFromBest(chosen, pool.filter((m) => !chosen.includes(m)), chosen.length + 3)
      record(chosen, (m) => {
        const kind = isEnglish(m.subject) || isMaths(m.subject)
          ? 'core'
          : isLO(m.subject)
            ? 'lo'
            : 'other'
        return uwcScale(m.mark, kind)
      })
      res.complete = Boolean(english && otherLanguage && maths && lifeOrientation) && chosen.length === 7
      res.notes.push('UWC uses seven specified subject slots: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation and the best three other subjects. Mathematical Literacy is scored in the other-subject column.')
      return res
    }

    case 'uj': {
      // UJ's 2027 prospectus says the APS is the sum of six school subjects.
      // Life Orientation is excluded; programme prerequisites are checked separately.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      record(chosen, (m) => band7(m.mark))
      res.complete = chosen.length === 6
      if (!res.complete) {
        res.notes.push(`Enter six school subjects for a complete UJ APS. ${chosen.length} of 6 are currently available.`)
      }
      res.notes.push('UJ’s 2027 prospectus uses the six school-subject achievement ratings on the NSC 1–7 scale and excludes Life Orientation. English, Mathematics, Mathematical Literacy and other subject minima are checked separately for each programme; they are not universal compulsory slots in the general APS calculation.')
      return res
    }

    case 'nwu': {
      // Council-approved Admissions Policy (13 March 2025), Appendix 2:
      // two official language subjects (one the school's LoLT at HL/FAL) plus
      // Mathematics/Maths Literacy, followed by the next best three 20-credit subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const languageBase = (subject: string) => subject.replace(/-(hl|fal)$/, '')
      const lotlGroup = profile.languageOfLearning
        ? [`${profile.languageOfLearning}-hl`, `${profile.languageOfLearning}-fal`]
        : []
      const languageOfLearning = lotlGroup.length ? bestInGroup(lotlGroup) : undefined
      const LANGUAGE_GROUP_A = ['isindebele', 'siswati', 'isixhosa', 'isizulu']
      const LANGUAGE_GROUP_B = ['sepedi', 'sesotho', 'setswana']
      const languageGroup = (subject: string) => {
        const base = languageBase(subject)
        if (LANGUAGE_GROUP_A.includes(base)) return 'A'
        if (LANGUAGE_GROUP_B.includes(base)) return 'B'
        return ''
      }
      const lotlGroupName = languageOfLearning ? languageGroup(languageOfLearning.subject) : ''
      const additionalLanguage = pool.find((m) =>
        LANGUAGES.includes(m.subject) &&
        (!languageOfLearning || languageBase(m.subject) !== languageBase(languageOfLearning.subject)) &&
        (!lotlGroupName || languageGroup(m.subject) !== lotlGroupName),
      )
      const maths = pool.find((m) => MATHS_ANY.includes(m.subject))
      const chosen: Mark[] = []
      if (languageOfLearning) chosen.push(languageOfLearning)
      else res.notes.push('Select your school’s language of learning and teaching, then enter its Home Language or First Additional Language mark for the NWU compulsory language slot.')
      if (additionalLanguage) chosen.push(additionalLanguage)
      else res.notes.push('NWU requires a second, different official language subject. Add the mark for that language.')
      if (maths) chosen.push(maths)
      else res.notes.push('NWU requires Mathematics or Mathematical Literacy in its three compulsory NSC slots.')
      if (languageOfLearning && languageOfLearning.mark < 50) {
        res.eligibilityIssues.push('NWU requires at least 50% (Level 4) in the language of education at Home Language or First Additional Language level.')
      }
      // Count the general four-subject minimum across all entered NSC subjects,
      // while respecting NWU's language-group restrictions (not just the six APS slots).
      const admissionLanguageBases = new Set<string>()
      const admissionLanguageGroups = new Set<string>()
      const admissionSubjects: Mark[] = []
      for (const mark of [languageOfLearning, additionalLanguage]) {
        if (!mark) continue
        admissionSubjects.push(mark)
        admissionLanguageBases.add(languageBase(mark.subject))
        const group = languageGroup(mark.subject)
        if (group) admissionLanguageGroups.add(group)
      }
      for (const mark of pool) {
        if (admissionSubjects.includes(mark)) continue
        if (LANGUAGES.includes(mark.subject)) {
          const base = languageBase(mark.subject)
          const group = languageGroup(mark.subject)
          if (admissionLanguageBases.has(base) || (group && admissionLanguageGroups.has(group))) continue
          admissionLanguageBases.add(base)
          if (group) admissionLanguageGroups.add(group)
        }
        admissionSubjects.push(mark)
      }
      const levelFourCount = admissionSubjects.filter((mark) => mark.mark >= 50).length
      if (levelFourCount < 4) {
        res.eligibilityIssues.push(`NWU's general bachelor's admission requirement is at least four NSC 20-credit subjects at 50% or higher. The entered eligible subject set has ${levelFourCount}.`)
      }
      if (languageOfLearning && !additionalLanguage && ['A', 'B'].includes(lotlGroupName)) {
        res.notes.push('NWU policy allows only one language from each of its grouped official-language sets. Add a different official language from another group as the second language.')
      }
      // Enforce NWU's language grouping rule across the whole six-subject
      // set, not only the two compulsory language slots.
      const usedLanguageBases = new Set(chosen.filter((m) => LANGUAGES.includes(m.subject)).map((m) => languageBase(m.subject)))
      const usedLanguageGroups = new Set(chosen.map((m) => languageGroup(m.subject)).filter(Boolean))
      for (const mark of pool) {
        if (chosen.length >= 6) break
        if (chosen.includes(mark)) continue
        if (LANGUAGES.includes(mark.subject)) {
          const base = languageBase(mark.subject)
          const group = languageGroup(mark.subject)
          if (usedLanguageBases.has(base) || (group && usedLanguageGroups.has(group))) continue
          usedLanguageBases.add(base)
          if (group) usedLanguageGroups.add(group)
        }
        chosen.push(mark)
      }
      record(chosen, (m) => band8(m.mark))
      res.complete = Boolean(languageOfLearning && additionalLanguage && maths) && chosen.length === 6
      res.notes.push('NWU’s Council-approved 2025 Admissions Policy specifies two official languages (one must be the language of education at Home Language or First Additional Language level) and Mathematics or Mathematical Literacy, plus the next best three 20-credit subjects. The eight-level scale awards 8 points at 90–100%; Life Orientation is excluded. The 2027 prospectus also describes the score as six best subjects, so the more specific compulsory-subject rule in the approved policy is applied here. Programme-specific minimums and selection criteria remain separate.')
      return res
    }

    case 'ukzn': {
      // UKZN's official calculator describes English + another language +
      // Mathematics/Maths Literacy + the best three remaining subjects.
      // Keep the institution disabled in universities.ts while the 2027
      // prospectus's prose and adjacent points table remain inconsistent.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && m.subject !== 'maths-paper-3' && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const additionalLanguage = pool.find((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
      const maths = pool.find((m) => MATHS_ANY.includes(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      else res.notes.push('UKZN requires English HL or FAL in the current calculator structure.')
      if (additionalLanguage) chosen.push(additionalLanguage)
      else res.notes.push('UKZN requires a second, distinct language in the current calculator structure.')
      if (maths) chosen.push(maths)
      else res.notes.push('UKZN requires Mathematics or Mathematical Literacy in the calculator structure.')
      fillFromBest(chosen, pool, 6)
      record(chosen, (m) => band8(m.mark))
      res.complete = Boolean(english && additionalLanguage && maths) && chosen.length === 6
      res.notes.push('This is a provisional transcription of UKZN’s official CAES calculator, which itself says it is in a testing phase: English, a second language, Mathematics/Mathematical Literacy and the three highest-scoring other subjects. Life Orientation is excluded. Do not rely on this score: the official 2027 prospectus states that 90–100% earns 8 points, but its adjacent table lists 80–100% as 7 points. UKZN remains disabled in BOKAMOSO until it clarifies the scoring table and confirms the calculator method.')
      return res
    }

    case 'unisa': {
      // UNISA's 2027 general method uses six recognised 20-credit NSC subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      record(chosen, (m) => band7(m.mark))
      res.complete = chosen.length === 6
      if (chosen.length < 6) {
        res.notes.push(`Enter six recognised 20-credit NSC subjects for a complete UNISA APS. ${chosen.length} of 6 are currently available.`)
      }
      res.notes.push('UNISA uses the NSC 1–7 achievement scale for six recognised 20-credit subjects. Life Orientation is excluded; qualification prerequisites are checked separately.')
      return res
    }

    case 'dut': {
      // DUT 2027: six highest NSC achievement levels; Life Orientation is not a 20-credit subject.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      record(chosen, (m) => band7(m.mark))
      res.complete = chosen.length === 6
      if (!res.complete) {
        res.notes.push(`Enter six recognised NSC subject results for a complete DUT APS. ${chosen.length} of 6 are currently available.`)
      }
      res.notes.push('DUT’s 2027 Study Opportunities guide calculates NSC achievement levels for the top six subjects and excludes Life Orientation. The NSC bands are 80–100%=7, 70–79%=6, 60–69%=5, 50–59%=4, 40–49%=3, 30–39%=2 and 0–29%=1. Programme-specific English, subject-level and qualification endorsement requirements are checked separately; meeting minimums does not guarantee a place.')
      return res
    }

    case 'tut': {
      // TUT 2027: Life Orientation and NSC Level 1 (0–29%) do not score.
      // Qualification-required subject groups must be represented in the six slots.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && m.mark >= 30)
      const chosen: Mark[] = []
      const requiredComplete = addRequiredGroups(chosen, 6, (group) =>
        pool.find((mark) => group.includes(mark.subject)),
      )
      fillFromBest(chosen, pool, 6)
      record(chosen, (m) => bandTut(m.mark))
      res.complete = requiredComplete && chosen.length === 6
      if (chosen.length < 6) {
        res.notes.push(`TUT needs six eligible NSC subjects for a complete APS. ${chosen.length} of 6 eligible marks are available; Level 1 marks (0–29%) do not count.`)
      }
      res.notes.push('TUT’s 2027 First Year Course Information excludes Life Orientation and NSC achievement level 1 (0–29%) from APS. It requires at least six NSC subjects including English and the Mathematics / Technical Mathematics / Mathematical Literacy route specified by the programme. Programme-specific compulsory subjects and prior evaluation still apply.')
      return res
    }

    case 'wsu': {
      // WSU 2027: English + one other language, then four best remaining subjects.
      // Qualification-required subjects must be included in those four other slots.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const english = pool.find((m) => isEnglish(m.subject))
      const requiredOtherLanguageGroup = requiredSubjectGroups.find((group) =>
        group.some((subject) => LANGUAGES.includes(subject) && !isEnglish(subject)),
      )
      const otherLanguage = requiredOtherLanguageGroup
        ? pool.find((m) => requiredOtherLanguageGroup.includes(m.subject) && LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
        : pool.find((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
      const otherPool = pool.filter((m) => !LANGUAGES.includes(m.subject))
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      else res.notes.push('WSU requires English in the language section of its six-subject APS. Add English HL or FAL.')
      if (otherLanguage) chosen.push(otherLanguage)
      else res.notes.push('WSU requires a second official language subject. Add another language mark for the six-subject APS.')
      const requiredComplete = addRequiredGroups(chosen, 6, (group) =>
        chosen.find((mark) => group.includes(mark.subject)) ??
        otherPool.find((mark) => group.includes(mark.subject)),
      )
      fillFromBest(chosen, otherPool, 6)
      record(chosen, (m) => band8(m.mark))
      res.complete = Boolean(english && otherLanguage) && requiredComplete && chosen.length === 6
      if (chosen.length < 6) {
        res.notes.push(`Enter enough eligible subjects to fill WSU’s two language and four other-subject slots. ${chosen.length} of 6 are currently available.`)
      }
      res.notes.push('WSU’s 2027 Undergraduate Information Brochure uses English and one other language, plus the four highest-scoring remaining subjects; Life Orientation is excluded from the standard six-subject score. The NSC scale awards 8 points at 90–100%, then 7 to 1 across the standard achievement levels. Programme-required subjects must be included in the four other subjects. The Faculty of Education has a separate Life Orientation teaching-subject exception that is not calculated by this general method.')
      return res
    }

    case 'univen': {
      // UNIVEN 2027: exclude LO and marks below 40%; use at most seven highest eligible subjects.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.filter((m) => m.mark >= 40).slice(0, 7)
      record(chosen, (m) => univenScale(m.mark))
      // A standard seven-subject NSC package normally has six academic subjects plus LO.
      res.complete = pool.length >= 6
      if (pool.length < 6) {
        res.notes.push(`Enter at least six non-Life-Orientation NSC subject results for a complete UNIVEN APS. ${pool.length} of 6 are currently available.`)
      }
      res.notes.push('UNIVEN 2027 excludes Life Orientation and any subject below 40%. Eligible marks score as the percentage divided by 10 (for example, 87% = 8.7 points); use no more than the seven highest-marked eligible subjects. A standard seven-subject NSC package has six academic subjects plus Life Orientation. The published bachelor minimum is a baseline, not an admission guarantee; programme-specific subject rules and selection still apply.')
      return res
    }

    case 'standard7': {
      // UP's published general formula is six recognised 20-credit subjects;
      // Life Orientation is 10 credits and excluded. Programme subject gates are separate.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      record(chosen, (m) => band7(m.mark))
      res.complete = chosen.length === 6
      if (chosen.length < 6) {
        res.notes.push(`Enter six recognised 20-credit NSC subjects for a complete ${uni.short} APS. ${chosen.length} of 6 are currently available.`)
      }
      res.notes.push('This is the general six-subject APS. Check the programme page separately for compulsory subjects, minimum levels and selection criteria.')
      return res
    }

    case 'standard8': {
      // Retained for future verified institutions; do not map NWU here because
      // its three compulsory subjects are qualification-specific.
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject))
      const chosen = pool.slice(0, 6)
      record(chosen, (m) => band8(m.mark))
      res.complete = chosen.length === 6
      res.notes.push('This generic eight-point estimate must not be used for an institution whose compulsory subject set differs by qualification.')
      return res
    }

    case 'maties': {
      res.notes.push('Stellenbosch selection scores are programme/faculty-specific. A single general six-subject average is not a verified universal APS; no score is shown until each qualification formula is modelled.')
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

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
