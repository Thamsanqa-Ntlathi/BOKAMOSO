import type { ApsResult, LearnerProfile, University } from '@/types'
import { ENGLISH, LANGUAGES, MATHS_ANY, SUBJECTS, subjectLabel } from '../data/subjects.ts'
import { band7, band8, ufsScale, witsScale, uwcScale } from './aps-scales.ts'
import { selectBestOtherSubjects, selectDistinctLanguageSubjects } from './aps-baskets.ts'

type Mark = { subject: string; mark: number }

const validMarks = (profile: LearnerProfile): Mark[] => {
  // A stale or malformed profile must never count one subject more than once.
  // Keep the last finite value for a subject key (the latest learner edit).
  const latestBySubject = new Map<string, Mark>()
  for (const item of profile.subjects) {
    if (typeof item.mark !== 'number' || !Number.isFinite(item.mark) || item.mark < 0) continue
    latestBySubject.set(item.subject, {
      subject: item.subject,
      mark: Math.min(100, Math.max(0, item.mark)),
    })
  }
  return [...latestBySubject.values()]
}

const isEnglish = (s: string) => ENGLISH.includes(s)
const isMaths = (s: string) => s === 'maths'
const isLO = (s: string) => s === 'life-orientation'
const isAP = (s: string) => s.startsWith('ap-')

function baseResult(uni: University): ApsResult {
  return { uni, total: 0, max: uni.max, calculated: false, counted: [], excluded: [], notes: [] }
}

/**
 * Compute the APS for one university from the learner's marks,
 * following that university's published method.
 */
export function computeAps(uni: University, profile: LearnerProfile, requiredSubjectKeys: string[] = []): ApsResult {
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
    case 'unisa': {
      // UNISA defines six recognised 20-credit subjects, excludes 10-credit LO,
      // and publishes the NSC 1–7 bands. Use only supported NSC subject keys;
      // do not infer how to select when more than six are entered.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key));
      const eligible = sortedByMark.filter((m) => recognised.has(m.subject) && !isLO(m.subject));

      for (const m of marks.filter((m) => isLO(m.subject) || !recognised.has(m.subject))) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject)
            ? 'Life Orientation is a 10-credit subject and is excluded by UNISA'
            : 'This subject is not in Bokamoso’s currently supported NSC subject catalogue',
        });
      }

      if (eligible.length !== 6) {
        res.notes.push(
          eligible.length < 6
            ? `UNISA’s general APS requires six recognised 20-credit subjects. You have entered ${eligible.length}; add the remaining recognised subject result(s) to calculate it.`
            : 'More than six eligible 20-credit results were entered. UNISA’s published general APS explanation does not state how to select among extra subjects, so Bokamoso will not guess which six to count.',
        );
        return res;
      }

      for (const m of eligible) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) });
      }
      res.total = res.counted.reduce((sum, subject) => sum + subject.points, 0);
      res.calculated = true
      res.notes.push('The general APS is separate from each qualification’s required subjects and minimum marks. Check the exact qualification rules before applying.');
      res.notes.push('This is the academic APS only. UNISA also applies qualification-specific admission requirements and a minimum points score; offers depend on available spaces, so meeting a minimum does not guarantee an offer.');
      return res;
    }
    case 'uct': {
      // UCT requires English plus six subjects; programme-required subjects
      // must be forced into the six, not merely checked as a separate hurdle.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && !isAP(m.subject) && recognised.has(m.subject))
      const english = pool.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const chosen: Mark[] = []
      if (english) chosen.push(english)
      const required = [...new Set(requiredSubjectKeys)]
        .map((key) => pool.find((m) => m.subject === key))
        .filter((m): m is Mark => Boolean(m))
      const additionalRequired = required.filter((m) => m.subject !== english?.subject)
      if (additionalRequired.length > 5) {
        res.notes.push('More than five additional programme-required subjects were passed to the UCT APS calculation. Check the faculty rules manually; Bokamoso will not exceed the six-subject basket.')
        return res
      }
      for (const m of required) {
        if (!chosen.some((item) => item.subject === m.subject)) chosen.push(m)
      }
      for (const m of pool) {
        if (chosen.length >= 6) break
        if (chosen.some((item) => item.subject === m.subject)) continue
        chosen.push(m)
      }
      if (!english || chosen.length !== 6) {
        if (!english) res.notes.push('UCT requires an English Home Language or First Additional Language mark in the six-subject calculation.')
        if (chosen.length !== 6) res.notes.push(`UCT requires six eligible subjects. You currently have ${chosen.length} available for the calculation.`)
        return res
      }
      for (const m of chosen) {
        const pts = m.mark >= 40 ? m.mark : 0
        res.counted.push({ subject: m.subject, mark: m.mark, points: pts })
        if (m.mark < 40) res.notes.push(`${subjectLabel(m.subject)} is below 40% and scores 0 at UCT.`)
      }
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded at UCT' : 'Outside the selected six subjects' })
      }
      res.total = res.counted.reduce((s, c) => s + c.points, 0)
      res.calculated = true
      res.notes.push('Some faculties may apply additional subject weighting or NBT selection criteria; check the exact programme.')
      return res
    }

    case 'wits': {
      // Wits: best seven subjects including LO. Faculty-required subjects must be
      // included; the course matcher passes those subject keys when known.
      // Further Studies subjects are included among the candidates as stated by Wits.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const lifeOrientation = marks.find((m) => isLO(m.subject))
      const candidates = marks.filter((m) => !isLO(m.subject) && (recognised.has(m.subject) || isAP(m.subject)))
      if (!lifeOrientation) {
        res.notes.push('Life Orientation is part of Wits’ seven-subject APS calculation. Add its result before calculating.')
        return res
      }
      if (candidates.length < 6) {
        res.notes.push(`Wits uses seven subjects including Life Orientation. You have ${candidates.length} other eligible subject result(s); six are needed alongside Life Orientation.`)
        return res
      }

      const score = (m: Mark) => witsScale(m.mark, isEnglish(m.subject) || isMaths(m.subject) ? 'core' : 'other')
      const required = [...new Set(requiredSubjectKeys)]
        .map((key) => candidates.find((m) => m.subject === key))
        .filter((m): m is Mark => Boolean(m))
      if (required.length > 6) {
        res.notes.push('More than six course-required subjects were passed to the Wits APS calculation. Check the programme rules manually; Bokamoso will not exceed the seven-subject basket.')
        return res
      }
      const ranked = [...candidates].sort((a, b) => score(b) - score(a) || b.mark - a.mark)
      const chosen: Mark[] = [...required]
      for (const m of ranked) {
        if (chosen.length >= 6) break
        if (!chosen.some((item) => item.subject === m.subject)) chosen.push(m)
      }
      if (chosen.length !== 6) return res

      res.counted.push({
        subject: lifeOrientation.subject,
        mark: lifeOrientation.mark,
        points: witsScale(lifeOrientation.mark, 'lo'),
      })
      for (const m of chosen) {
        const kind = isEnglish(m.subject) || isMaths(m.subject) ? 'core' : 'other'
        res.counted.push({ subject: m.subject, mark: m.mark, points: witsScale(m.mark, kind) })
      }
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true
      for (const m of marks.filter((m) => !res.counted.some((item) => item.subject === m.subject)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: 'Outside the best seven subjects (including Life Orientation)' })
      }
      res.notes.push('Wits uses the best seven subjects including Life Orientation; faculty-required subjects are forced into the six other slots where the course data identifies them.')
      res.notes.push('Further Studies subjects are considered in the candidate pool. English and Mathematics receive the bonus column; Mathematical Literacy is scored as an other subject.')
      return res
    }

    case 'uwc': {
      // UWC calculator specifies English, another language, Mathematics or
      // Mathematical Literacy, Life Orientation and the three best other subjects.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const eligible = sortedByMark.filter((m) => recognised.has(m.subject))
      const english = eligible.filter((m) => isEnglish(m.subject)).sort((a, b) => b.mark - a.mark)[0]
      const additionalLanguage = eligible
        .filter((m) => LANGUAGES.includes(m.subject) && !isEnglish(m.subject))
        .sort((a, b) => b.mark - a.mark)[0]
      const lo = eligible.find((m) => isLO(m.subject))
      const mathsOptions = eligible
        .filter((m) => MATHS_ANY.includes(m.subject))
        .sort((a, b) => uwcScale(b.mark, b.subject === 'maths' ? 'core' : 'other') - uwcScale(a.mark, a.subject === 'maths' ? 'core' : 'other') || b.mark - a.mark)
      const maths = mathsOptions[0]
      if (!english) res.notes.push('UWC requires English Home Language or First Additional Language in its seven-subject calculation.')
      if (!additionalLanguage) res.notes.push('UWC requires a second language result in addition to English.')
      if (!maths) res.notes.push('Add Mathematics or Mathematical Literacy for UWC’s seven-subject calculation.')
      if (!lo) res.notes.push('Life Orientation is one of the seven UWC subjects; add its result.')
      const mainKeys = new Set([english?.subject, additionalLanguage?.subject, maths?.subject, lo?.subject].filter((key): key is string => Boolean(key)))
      const otherSubjects = eligible
        .filter((m) => !mainKeys.has(m.subject) && !isEnglish(m.subject) && !isLO(m.subject) && !MATHS_ANY.includes(m.subject))
        .sort((a, b) => uwcScale(b.mark, 'other') - uwcScale(a.mark, 'other') || b.mark - a.mark)
        .slice(0, 3)
      if (otherSubjects.length !== 3) res.notes.push(`UWC requires three additional subjects. You have ${otherSubjects.length} eligible other result(s) after the required categories are selected.`)
      if (!english || !additionalLanguage || !maths || !lo || otherSubjects.length !== 3) return res

      res.counted.push({ subject: english.subject, mark: english.mark, points: uwcScale(english.mark, 'core') })
      res.counted.push({ subject: additionalLanguage.subject, mark: additionalLanguage.mark, points: uwcScale(additionalLanguage.mark, 'other') })
      res.counted.push({ subject: maths.subject, mark: maths.mark, points: uwcScale(maths.mark, maths.subject === 'maths' ? 'core' : 'other') })
      res.counted.push({ subject: lo.subject, mark: lo.mark, points: uwcScale(lo.mark, 'lo') })
      for (const m of otherSubjects) res.counted.push({ subject: m.subject, mark: m.mark, points: uwcScale(m.mark, 'other') })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true
      res.notes.push('UWC’s calculator uses English, one additional language, Mathematics or Mathematical Literacy, Life Orientation and the three best other subjects. Mathematical Literacy receives the other-subject points column.')
      res.notes.push('Programme-specific subject and admission requirements remain separate; meeting the point score is not a guarantee of selection.')
      return res
    }

    case 'maties': {
      // SU's general NSC average uses the six best recognised subjects and
      // excludes Life Orientation. Language and Maths thresholds are programme-specific.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && recognised.has(m.subject))
      const chosen = pool.slice(0, 6)
      if (chosen.length !== 6) {
        res.notes.push(`Stellenbosch requires six recognised subjects for the NSC average. You currently have ${chosen.length} eligible subject result(s).`)
        return res
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: m.mark })
      const sum = chosen.reduce((s, c) => s + c.mark, 0)
      res.total = Math.round((sum / chosen.length) * 10) / 10
      res.calculated = true
      res.notes.push('Stellenbosch’s general NSC average uses the six best subjects and excludes Life Orientation.')
      res.notes.push('This is not a universal selection score. Some programmes add weighted subject scores or apply additional subject minimums; check the exact programme.')
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded at Stellenbosch' : 'Outside the selected six subjects' })
      }
      return res
    }

    case 'ufs': {
      // UFS 2027: six academic subjects, plus one LO point from 60%.
      // The 2027 NAS rulebook confirms the best six are used when more
      // than the required subjects are supplied.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const academic = sortedByMark.filter((m) => !isLO(m.subject) && recognised.has(m.subject))
      const lifeOrientation = marks.find((m) => isLO(m.subject))

      for (const m of marks.filter((item) => !isLO(item.subject) && !recognised.has(item.subject))) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: 'This subject is not in Bokamoso’s currently supported NSC subject catalogue',
        })
      }

      if (!lifeOrientation) {
        res.notes.push('UFS adds one AP point when Life Orientation is at 60% or higher. Add your Life Orientation result to calculate the AP score.')
        return res
      }
      if (academic.length < 6) {
        res.notes.push(`UFS requires six recognised academic subjects plus Life Orientation. You currently have ${academic.length} eligible academic result(s).`)
        return res
      }

      const chosen = academic.slice(0, 6)
      for (const m of chosen) {
        res.counted.push({ subject: m.subject, mark: m.mark, points: ufsScale(m.mark) })
      }
      const loPoints = lifeOrientation.mark >= 60 ? 1 : 0
      res.counted.push({ subject: lifeOrientation.subject, mark: lifeOrientation.mark, points: loPoints })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true

      for (const m of academic.filter((item) => !chosen.includes(item)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: 'Outside the six best academic subjects',
        })
      }
      res.notes.push('UFS 2027 counts the six best academic subjects. Marks below 30% receive zero AP points.')
      res.notes.push('Life Orientation adds one AP point at 60% or higher; it does not replace an academic subject.')
      res.notes.push('UFS selection ranks applicants by AP score and available programme spaces. Meeting a minimum does not guarantee admission.')
      return res
    }

    case 'standard7': {
      // University of Pretoria: any six recognised 20-credit subjects count;
      // English/Mathematics requirements are checked separately per programme.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && recognised.has(m.subject))
      const chosen = pool.slice(0, 6)
      if (chosen.length !== 6) {
        res.notes.push(` ${uni.short} requires six recognised 20-credit subjects for its general APS. You currently have ${chosen.length} eligible result(s).`.trim())
        return res
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is a 10-credit subject and is excluded' : 'Outside the six selected recognised subjects' })
      }
      res.notes.push('Programme-specific English, Mathematics and other subject requirements are assessed separately from this general APS.')
      return res
    }

    case 'uj': {
      // UJ's calculator uses two language results, Maths/Maths Literacy and
      // three other subjects. Marks at or below 10% are not included.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && recognised.has(m.subject) && m.mark > 10)
      const languages = selectDistinctLanguageSubjects(pool, LANGUAGES, 2)
      const maths = pool.find((m) => MATHS_ANY.includes(m.subject))
      const fixed = [...languages, ...(maths ? [maths] : [])]
      const other = selectBestOtherSubjects(pool, fixed, 3)
      if (languages.length !== 2) res.notes.push('UJ’s calculator requires two language results. Add two different languages with marks above 10%.')
      if (!maths) res.notes.push('UJ’s calculator requires Mathematics or Mathematical Literacy with a mark above 10%.')
      if (other.length !== 3) res.notes.push(`UJ requires three other eligible subjects; you currently have ${other.length}.`)
      if (languages.length !== 2 || !maths || other.length !== 3) return res
      const chosen = [...fixed, ...other]
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band7(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({
          subject: m.subject,
          mark: m.mark,
          reason: isLO(m.subject) ? 'Life Orientation is not one of UJ’s six calculator components' : m.mark <= 10 ? 'UJ’s calculator excludes marks of 10% or lower' : 'Outside the required six calculator components',
        })
      }
      res.notes.push('This reproduces UJ’s six calculator fields: first language, second language, Mathematics/Mathematical Literacy, and three other subjects. Course-specific conditions still apply.')
      return res
    }

    case 'standard8': {
      // Reusable 8-point template for institutions whose own current prospectus
      // explicitly confirms this six-subject, Life-Orientation-excluded method.
      const recognised = new Set(SUBJECTS.map((subject) => subject.key))
      const pool = sortedByMark.filter((m) => !isLO(m.subject) && recognised.has(m.subject))
      const chosen = pool.slice(0, 6)
      if (chosen.length !== 6) {
        res.notes.push(`${uni.short} requires six recognised subjects for its 8-point APS. You currently have ${chosen.length} eligible result(s).`)
        return res
      }
      for (const m of chosen) res.counted.push({ subject: m.subject, mark: m.mark, points: band8(m.mark) })
      res.total = res.counted.reduce((sum, item) => sum + item.points, 0)
      res.calculated = true
      for (const m of marks.filter((m) => !chosen.includes(m)).slice(0, 4)) {
        res.excluded.push({ subject: m.subject, mark: m.mark, reason: isLO(m.subject) ? 'Life Orientation is excluded' : 'Outside the six selected subjects' })
      }
      res.notes.push('This reusable method is appropriate only where the institution’s current prospectus confirms the 8-point conversion and six-best-subject rule.')
      return res
    }
  }
}

/** Best mark the learner has in any of the given subject keys */
export const bestIn = (profile: LearnerProfile, keys: string[]): Mark | undefined =>
  validMarks(profile)
    .filter((m) => keys.includes(m.subject))
    .sort((a, b) => b.mark - a.mark)[0]

/**
 * Estimate NSC certificate / higher-education access patterns from the seven
 * entered NSC subjects. Home Language and the intended HEI's LOLT are selected
 * explicitly; the app must not assume that either language is English.
 */
export function matricPassType(profile: LearnerProfile): { type: string; aps: number; qualifies: boolean; detail: string } {
  const enteredMarks = validMarks(profile)
  const marks = enteredMarks.slice(0, 7)
  const pool = marks.filter((m) => !isLO(m.subject))
  const aps6 = pool
    .sort((a, b) => b.mark - a.mark)
    .slice(0, 6)
    .reduce((sum, mark) => sum + band7(mark.mark), 0)
  const extraSubjectsNote = enteredMarks.length > 7
    ? ' Only the first seven entered subject rows are used for this estimate; make sure these are the seven subjects on your NSC record.'
    : ''

  if (marks.length < 7) {
    return {
      type: '7 subjects needed',
      aps: aps6,
      qualifies: false,
      detail: `Enter all 7 NSC subject results to estimate your access level. You have entered ${marks.length} of 7. A zero is a valid mark; leave a field blank only when you have not entered that result.`,
    }
  }

  const homeLanguageKey = profile.homeLanguageSubject
  const homeLanguage = homeLanguageKey
    ? marks.find((mark) => mark.subject === homeLanguageKey)
    : undefined
  if (!homeLanguageKey || !homeLanguageKey.endsWith('-hl') || !homeLanguage) {
    return {
      type: 'Choose Home Language',
      aps: aps6,
      qualifies: false,
      detail: 'Select the exact subject you took at Home Language level (HL) and make sure its result is entered. Bokamoso will not guess this from the first language in your list.' + extraSubjectsNote,
    }
  }

  const otherSubjects = marks.filter((mark) => !isLO(mark.subject) && mark.subject !== homeLanguage.subject)
  const atLeastSix = marks.filter((mark) => mark.mark >= 30).length >= 6
  const otherAt40 = otherSubjects.filter((mark) => mark.mark >= 40).length
  const otherAt50 = otherSubjects.filter((mark) => mark.mark >= 50).length
  const otherAt30 = otherSubjects.filter((mark) => mark.mark >= 30).length
  const homeLanguageOk = homeLanguage.mark >= 40
  const nscCertificatePattern = homeLanguageOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix

  if (!nscCertificatePattern) {
    let detail = 'The entered results do not currently meet the NSC certificate pass pattern. Check the seven subject results and the official rules.'
    if (!homeLanguageOk) detail += ' Your selected Home Language result is below 40%.'
    if (!atLeastSix) detail += ' At least six of the seven subjects need marks of 30% or higher.'
    if (otherAt40 < 2) detail += ' At least two other subjects need marks of 40% or higher.'
    if (otherAt30 < 3) detail += ' At least three other subjects need marks of 30% or higher.'
    return { type: 'Not yet meeting NSC pass criteria', aps: aps6, qualifies: false, detail: detail + extraSubjectsNote }
  }

  const languageOfLearningKey = profile.languageOfLearning
  const languageOfLearning = languageOfLearningKey
    ? marks.find((mark) => mark.subject === languageOfLearningKey)
    : undefined

  if (!languageOfLearning) {
    return {
      type: 'National Senior Certificate',
      aps: aps6,
      qualifies: true,
      detail: 'Your entered results meet the NSC certificate pass pattern. To estimate Higher Certificate, Diploma or Bachelor’s degree access, select the intended institution’s language of learning and teaching from the language subjects you entered.' + extraSubjectsNote,
    }
  }

  if (languageOfLearning.mark < 30) {
    return {
      type: 'National Senior Certificate',
      aps: aps6,
      qualifies: true,
      detail: `Your entered results meet the NSC certificate pass pattern, but ${subjectLabel(languageOfLearning.subject)} is below the 30% language-of-learning minimum used for higher-education access. Check the institution’s exact rules.` + extraSubjectsNote,
    }
  }

  let type = 'National Senior Certificate'
  let detail = 'Your results meet the NSC certificate pass pattern. The selected language-of-learning result also meets 30%, but the higher education access thresholds below are not yet met.'
  const qualifies = true

  if (homeLanguageOk && otherAt40 >= 2 && otherAt30 >= 3 && atLeastSix) {
    type = 'Higher Certificate access'
    detail = 'Estimated Higher Certificate access pattern: at least 40% in Home Language, 40% in two other subjects, 30% in three other subjects, at least 30% in the selected language of learning and teaching, and at least 6 of 7 subjects passed.'
  }
  if (homeLanguageOk && otherAt40 >= 3 && otherAt30 >= 4 && atLeastSix) {
    type = 'Diploma access'
    detail = 'Estimated Diploma access pattern: at least 40% in Home Language, 40% in three other subjects, 30% in one additional subject, at least 30% in the selected language of learning and teaching, and at least 6 of 7 subjects passed.'
  }
  if (homeLanguageOk && otherAt50 >= 4 && otherAt30 >= 5 && atLeastSix) {
    type = "Bachelor's Degree access"
    detail = 'Estimated Bachelor’s degree access pattern: at least 40% in Home Language, 50% in four other subjects excluding Life Orientation, 30% in one additional subject, at least 30% in the selected language of learning and teaching, and at least 6 of 7 subjects passed.'
  }

  return { type, aps: aps6, qualifies, detail: detail + extraSubjectsNote }
}

export const hasAnyMarks = (profile: LearnerProfile): boolean => validMarks(profile).length > 0
