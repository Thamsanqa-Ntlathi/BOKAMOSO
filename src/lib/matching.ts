import type { ApsResult, Course, CourseMatch, LearnerProfile, MatchStatus, University } from '@/types'
import { coursesFor } from '@/data/active-courses'
import { ENGLISH, LANGUAGES, MATHS_ANY, subjectLabel } from '@/data/subjects'
import { band8, computeAps, getProfileInputIssue } from './aps'

/**
 * Evaluate one course using its university's APS rules and the programme's
 * subject requirements. A "close" result is deliberately narrow: at most
 * two APS points short, or one subject requirement missed by no more than 10%.
 */
const hasEnteredMark = (profile: LearnerProfile, subjects: string[]): boolean =>
  profile.subjects.some(
    (item) =>
      subjects.includes(item.subject) &&
      typeof item.mark === 'number' &&
      Number.isFinite(item.mark) &&
      item.mark >= 0 &&
      item.mark <= 100,
  )

function apsCompletionGaps(uni: University, profile: LearnerProfile, aps: ApsResult, courseMethod?: Course['apsMethod']): string[] {
  if (uni.method === 'pending') return []
  const expected = uni.method === 'cput'
    ? (aps.formulaMethod === 'method2' ? 4 : 6)
    : uni.method === 'mut'
      ? (courseMethod === 'mut-best-six' ? 6 : 5)
      : uni.method === 'smu' && courseMethod === 'smu-six-excl-lo'
        ? 6
        : uni.method === 'wits' || uni.method === 'uwc' || uni.method === 'univen' || uni.method === 'ufh' || uni.method === 'spu' || uni.method === 'ump' || (uni.method === 'smu' && courseMethod !== 'smu-six-excl-lo') ? 7 : 6
  const gaps: string[] = []
  const completedCount = uni.method === 'cut'
    ? aps.counted.filter((item) => item.subject !== 'life-orientation').length
    : uni.method === 'ufs'
      ? aps.counted.filter((item) => item.subject !== 'life-orientation').length
    : uni.method === 'wsu'
      ? aps.counted.filter((item) => item.category !== 'category3').length
      : uni.method === 'univen'
      ? new Set(profile.subjects.filter((item) =>
          item.subject !== 'life-orientation' &&
          !item.subject.startsWith('ap-') &&
          typeof item.mark === 'number' &&
          Number.isFinite(item.mark) &&
          item.mark >= 0 &&
          item.mark <= 100,
        ).map((item) => item.subject)).size
      : uni.method === 'tut'
        ? new Set(profile.subjects.filter((item) =>
            !item.subject.startsWith('ap-') &&
            typeof item.mark === 'number' &&
            Number.isFinite(item.mark) &&
            item.mark >= 0 &&
            item.mark <= 100,
          ).map((item) => item.subject)).size
        : aps.counted.length

  if (completedCount < expected) {
    const subjectLabel = uni.method === 'tut' ? 'NSC subjects' : 'required academic subjects'
    gaps.push(`${uni.method === 'ufs' ? 'UFS AP' : 'APS'} incomplete: ${completedCount} of ${expected} ${subjectLabel} are entered.`)
  }
  if (uni.method === 'ump') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('UMP requires English among its four compulsory subjects.')
    if (!hasEnteredMark(profile, LANGUAGES.filter((key) => !ENGLISH.includes(key)))) gaps.push('UMP requires a second recognised language alongside English.')
    if (!hasEnteredMark(profile, MATHS_ANY)) gaps.push('UMP requires Mathematics or Mathematical Literacy among its compulsory subjects.')
    if (!hasEnteredMark(profile, ['life-orientation'])) gaps.push('UMP’s prescribed seven subjects include Life Orientation.')
  }
  if (uni.method === 'nwu') {
    const languageSubjects = aps.counted
      .filter((item) => LANGUAGES.includes(item.subject))
      .map((item) => item.subject.replace(/-(hl|fal)$/, ''))
    const distinctLanguages = new Set(languageSubjects)
    if (distinctLanguages.size < 2) {
      gaps.push('NWU requires two different official language subjects among the six APS subjects; enter two different official languages.')
    }
    if (!aps.counted.some((item) => MATHS_ANY.includes(item.subject))) {
      gaps.push('NWU requires Mathematics or Mathematical Literacy among the six APS subjects; this compulsory subject is missing.')
    }
    const eligibleMarks = new Map<string, number>()
    for (const item of profile.subjects) {
      if (
        item.subject === 'life-orientation' ||
        item.subject.startsWith('ap-') ||
        typeof item.mark !== 'number' ||
        !Number.isFinite(item.mark) ||
        item.mark < 0 ||
        item.mark > 100
      ) continue
      const previous = eligibleMarks.get(item.subject)
      if (previous === undefined || item.mark > previous) eligibleMarks.set(item.subject, item.mark)
    }
    const subjectsAt50 = [...eligibleMarks.values()].filter((mark) => mark >= 50).length
    if (subjectsAt50 < 4) {
      gaps.push(`NWU bachelor entry requires at least four recognised 20-credit subjects at 50% or higher; ${subjectsAt50} currently meet that baseline.`)
    }
  }
  if (uni.method === 'nmu') {
    const homeLanguages = LANGUAGES.filter((key) => key.endsWith('-hl'))
    const firstAdditionalLanguages = LANGUAGES.filter((key) => key.endsWith('-fal'))
    if (!hasEnteredMark(profile, homeLanguages)) gaps.push('NMU requires a Home Language among the six subjects used for its Applicant Score.')
    if (!hasEnteredMark(profile, firstAdditionalLanguages)) gaps.push('NMU requires a First Additional Language among the six subjects used for its Applicant Score.')
    if (!hasEnteredMark(profile, ['maths', 'maths-lit', 'tech-maths'])) gaps.push('NMU requires Mathematics, Mathematical Literacy or Technical Mathematics among the six Applicant Score subjects.')
    const englishMark = profile.subjects
      .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
    if (englishMark < 30) gaps.push(englishMark < 0
      ? 'NMU’s general NSC entry rule requires at least 30% in English as the language of learning and teaching.'
      : `NMU’s general NSC entry rule requires at least 30% in English as the language of learning and teaching (current mark: ${englishMark}%).`)
  }
  if (uni.method === 'cput' && aps.formulaMethod === 'method2') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('CPUT Method 2 requires English in its four-component formula.')
    if (!hasEnteredMark(profile, ['maths'])) gaps.push('CPUT Method 2 requires pure Mathematics in its formula; Mathematical Literacy is not a substitute.')
    if (!hasEnteredMark(profile, ['physical-sciences'])) gaps.push('CPUT Method 2 requires Physical Sciences in its formula.')
  }
  if (uni.method === 'cput' && aps.formulaMethod === 'method3') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('CPUT Method 3 requires English in its formula.')
    const hasPureMaths = hasEnteredMark(profile, ['maths'])
    const hasAccounting = hasEnteredMark(profile, ['accounting'])
    if (!hasPureMaths || !hasAccounting) {
      aps.reviewNotes ??= []
      aps.reviewNotes.push(
        'The 2027 CPUT prospectus permits one of Mathematics, Mathematical Literacy or Accounting for this programme, and says pure Mathematics and Accounting are doubled when present. It does not separately spell out every possible APS-slot combination when a doubled subject is absent. Bokamoso applies the published double weights to the subjects entered and fills remaining places with the next highest eligible marks; confirm this score with CPUT before relying on it.',
      )
    }
  }
  if (uni.method === 'wsu') {
    const englishEntry = profile.subjects
      .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .sort((a, b) => Number(b.mark) - Number(a.mark))[0]
    if (!englishEntry) {
      gaps.push('WSU Category 1 requires English, and general admission requires at least 30% in English as the language of learning and teaching.')
    } else {
      const complementaryLanguages = englishEntry.subject.endsWith('-hl')
        ? LANGUAGES.filter((key) => key.endsWith('-fal') && !ENGLISH.includes(key))
        : LANGUAGES.filter((key) => key.endsWith('-hl') && !ENGLISH.includes(key))
      if (!hasEnteredMark(profile, complementaryLanguages)) {
        gaps.push('WSU Category 1 requires English plus one other language subject at the opposite NSC level.')
      }
      if (Number(englishEntry.mark) < 30) {
        gaps.push(`WSU general admission requires at least 30% in English as the language of learning and teaching (current mark: ${englishEntry.mark}%).`)
      }
    }
  }
  if (uni.method === 'ufs' && !hasEnteredMark(profile, ['life-orientation'])) {
    gaps.push('UFS adds 1 AP point for Life Orientation at 60% or higher; enter your LO mark to complete the estimate.')
  }
  if (uni.method === 'cut') {
    if (!hasEnteredMark(profile, ['life-orientation'])) {
      gaps.push('CUT includes Life Orientation as an additional one-point APS component; enter your LO mark to complete the estimate.')
    }
    const englishMark = profile.subjects
      .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
    if (englishMark < 40) {
      gaps.push(englishMark < 0
        ? 'CUT generally expects at least 50% in English; its Calendar documents individual discretion only for 40–49% cases with 27 or more CUT points.'
        : `CUT expects 50% in English. The published individual-discretion range begins at 40% (current mark: ${englishMark}%).`)
    }
  }
  if (uni.method === 'ul') {
    const englishMark = profile.subjects
      .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
    const loMark = profile.subjects
      .filter((item) => item.subject === 'life-orientation' && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
    if (englishMark < 40) gaps.push('UL general admission requires at least 40% in English as the language of learning and teaching.')
    if (loMark < 40) gaps.push('UL general admission requires at least 40% in Life Orientation; LO is not included in the APS.')
  }
  if (uni.method === 'uct' && !hasEnteredMark(profile, ENGLISH)) {
    gaps.push('UCT requires English in the six-subject calculation; enter an English mark.')
  }
  if (uni.method === 'rhodes') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('Rhodes requires English in the six-subject APS calculation.')
    const lo = profile.subjects.find((item) => item.subject === 'life-orientation' && typeof item.mark === 'number')
    if (!lo || typeof lo.mark !== 'number' || lo.mark < 50) {
      gaps.push('Rhodes requires at least 50% in Life Orientation for all faculties; enter an LO mark of 50% or higher.')
    }
    const otherLanguageKeys = LANGUAGES.filter((key) => !ENGLISH.includes(key))
    const secondLanguage = profile.subjects.find(
      (item) => otherLanguageKeys.includes(item.subject) && typeof item.mark === 'number' && item.mark >= 50,
    )
    if (!secondLanguage) gaps.push('Rhodes requires a National Senior Certificate bachelor\'s pass, including a second language at 50% or higher.')
    const mathematics = profile.subjects.find(
      (item) => MATHS_ANY.includes(item.subject) && typeof item.mark === 'number' && item.mark >= 50,
    )
    if (!mathematics) gaps.push('Rhodes requires Mathematics or Mathematical Literacy at 50% or higher for a bachelor\'s pass.')
    const enteredSubjects = profile.subjects.filter(
      (item) => typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100,
    )
    if (enteredSubjects.length < 7) gaps.push('Rhodes requires a full seven-subject NSC profile for bachelor\'s admission; enter all seven school subjects.')
  }
  if (uni.method === 'wits') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('Wits requires English Home Language or First Additional Language.')
    if (!hasEnteredMark(profile, ['life-orientation'])) gaps.push('Wits counts Life Orientation among its seven subjects; enter your LO mark.')
  }
  if (uni.method === 'uwc') {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('UWC requires English as one of its fixed APS components.')
    if (!hasEnteredMark(profile, LANGUAGES.filter((key) => !ENGLISH.includes(key)))) {
      gaps.push('UWC requires an additional language as one of its fixed APS components.')
    }
    if (!hasEnteredMark(profile, MATHS_ANY)) gaps.push('UWC requires Mathematics or Mathematical Literacy as a fixed APS component.')
    if (!hasEnteredMark(profile, ['life-orientation'])) gaps.push('UWC requires Life Orientation as a fixed APS component.')
  }
  if (uni.method === 'maties' && !hasEnteredMark(profile, ['english-hl', 'english-fal', 'afrikaans-hl', 'afrikaans-fal'])) {
    gaps.push('Stellenbosch uses the best English or Afrikaans Home/First Additional Language in its general average.')
  }
  const enteredCount = profile.subjects.filter(
    (item) => typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100,
  ).length
  if (uni.method === 'standard8' && enteredCount > 7) {
    if (!hasEnteredMark(profile, ENGLISH)) gaps.push('When more than seven subjects are taken, UKZN requires English in the six-subject calculation.')
    if (!hasEnteredMark(profile, MATHS_ANY)) gaps.push('When more than seven subjects are taken, UKZN requires Mathematics or Mathematical Literacy in the six-subject calculation.')
  }
  return [...new Set(gaps)]
}

/**
 * True only when a programme publishes a numeric APS floor.
 * A value of zero is the catalogue placeholder for "no fixed total stated",
 * not a real admission threshold.
 */
export function hasPublishedApsFloor(course: Course): boolean {
  return course.minAps > 0 ||
    Object.values(course.minApsBySubject ?? {}).some((minimum) => minimum > 0)
}

function requiredApsForCourse(course: Course, profile: LearnerProfile): number {
  if (!course.minApsBySubject) return course.minAps
  const options = Object.entries(course.minApsBySubject).map(([subject, minimumAps]) => {
    const enteredMarks = profile.subjects
      .filter((item) => item.subject === subject && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
      .map((item) => Number(item.mark))
    const mark = enteredMarks.length ? Math.max(...enteredMarks) : undefined
    const requirement = course.requirements.find((item) => item.anyOf.includes(subject))
    const minimumMark = requirement?.minimumBySubject?.[subject] ?? requirement?.min ?? 0
    const markGap = mark === undefined ? Number.POSITIVE_INFINITY : Math.max(0, minimumMark - mark)
    return { minimumAps, mark, minimumMark, markGap, qualifies: mark !== undefined && mark >= minimumMark }
  })
  const qualified = options.filter((option) => option.qualifies).sort((a, b) => a.minimumAps - b.minimumAps)
  if (qualified.length) return qualified[0].minimumAps
  const entered = options.filter((option) => option.mark !== undefined).sort((a, b) => a.markGap - b.markGap || a.minimumAps - b.minimumAps)
  if (entered.length) return entered[0].minimumAps
  // No alternative subject has been entered: use the most demanding route
  // until the learner supplies enough information to determine eligibility.
  return Math.max(...options.map((option) => option.minimumAps), course.minAps)
}

export function evaluateCourse(
  course: Course,
  uni: University,
  profile: LearnerProfile,
  // Legacy compatibility only; see the recomputation note below.
  _aps?: ApsResult,
): CourseMatch {
  // This legacy input is intentionally ignored: ApsResult has no profile fingerprint.
  void _aps
  const bonusSubjects = course.apsBonusSubjects ?? []
  const profileInputIssue = getProfileInputIssue(profile)
  // UNISA publishes a six-recognised-subject score. Its programme subject
  // prerequisites are separate entry conditions and must not displace a
  // higher-scoring subject from the institution-wide APS total.
  const apsSubjectGroups = course.apsSubjectGroups ?? (
    uni.method === 'unisa' || uni.id === 'dut'
      ? []
      : course.requirements
        .filter((req) => !req.anyOf.some((subject) => bonusSubjects.includes(subject)))
        .flatMap((req) => Array.from({ length: Math.max(1, req.minSubjects ?? 1) }, () => req.anyOf))
  )
  // ApsResult does not carry the learner-profile fingerprint or programme
  // subject basket used to calculate it. Reusing even a same-university score
  // can therefore leak a stale learner's marks or omit a compulsory course
  // subject. Keep the optional argument for call-site compatibility, but always
  // derive this match from the current profile and this course's published basket.
  const result = computeAps(
    uni, profile, apsSubjectGroups, bonusSubjects, course.apsMethod ?? 'method1',
  )

  // A pending institution can still have source-backed programme records.
  // Surface them as unscored research leads, never as qualifies/misses based
  // on the placeholder zero returned by the deliberately disabled calculator.
  if (uni.method === 'pending') {
    return {
      course,
      aps: result,
      status: 'review',
      gaps: [`No APS or eligibility decision is calculated because ${uni.short}'s scoring method remains unverified. The published programme requirements below are reference information only.`],
      apsShort: 0,
      requiredAps: course.minAps,
    }
  }

  if (profileInputIssue) {
    return {
      course,
      aps: result,
      status: 'review',
      gaps: [profileInputIssue],
      apsShort: 0,
      requiredAps: 0,
    }
  }

  // Some faculties (notably Wits Health Sciences) do not use an APS at all.
  // Never expose the university-wide score as a course score in this case.
  if (course.scoreType === 'not-calculated') {
    const explanation = course.thresholdDescription ??
      'This programme uses a separate selection method that Bokamoso does not calculate.'
    return {
      course,
      aps: {
        ...result,
        total: 0,
        max: 0,
        counted: [],
        excluded: [],
        notes: [],
        reviewNotes: [explanation],
      },
      status: 'review',
      gaps: [explanation],
      apsShort: 0,
      requiredAps: 0,
    }
  }

  const requiredAps = requiredApsForCourse(course, profile)
  const gaps: string[] = apsCompletionGaps(uni, profile, result, course.apsMethod)
  if (uni.method === 'cut' && course.requirements.some((requirement) => requirement.anyOf.includes('it'))) {
    const mathematicsRoute = profile.subjects.some((item) =>
      (item.subject === 'maths' && typeof item.mark === 'number' && item.mark >= 40) ||
      (item.subject === 'maths-lit' && typeof item.mark === 'number' && item.mark >= 60))
    const informationTechnologyRoute = profile.subjects.some((item) =>
      item.subject === 'it' && typeof item.mark === 'number' && item.mark >= 40)
    if (!mathematicsRoute && informationTechnologyRoute) {
      result.reviewNotes ??= []
      result.reviewNotes.push('The CUT programme page names Computer Science (and its ECP wording names Information Technology) as an alternative. Bokamoso maps the CAPS Information Technology subject to that option; confirm this equivalence with the faculty before relying on it.')
    }
  }
  if (uni.method === 'cut' && course.maxAps !== undefined) {
    const lo = profile.subjects.find((item) => item.subject === 'life-orientation' && typeof item.mark === 'number' && Number.isFinite(item.mark))
    if (!lo || typeof lo.mark !== 'number' || lo.mark < 50) {
      gaps.push('CUT’s 22–26 point selection-test pathway requires at least 50% in Life Orientation.')
    }
  }
  if (course.nscEndorsement) {
    // WSU and UNIVEN both publish general NSC subject-count requirements in
    // addition to their APS and programme-specific minimums.
    const threshold = course.nscEndorsement === 'bachelor' ? 50 : 40
    const eligible = new Map<string, number>()
    for (const item of profile.subjects) {
      if (
        item.subject === 'life-orientation' ||
        item.subject.startsWith('ap-') ||
        typeof item.mark !== 'number' ||
        !Number.isFinite(item.mark) ||
        item.mark < 0 ||
        item.mark > 100
      ) continue
      const previous = eligible.get(item.subject)
      if (previous === undefined || item.mark > previous) eligible.set(item.subject, item.mark)
    }
    const qualifying = [...eligible.values()].filter((mark) => mark >= threshold).length
    if (uni.method === 'wsu' && !hasEnteredMark(profile, ENGLISH)) {
      gaps.push('WSU general admission requires at least 30% in the language of learning and teaching (English).')
    } else if (uni.method === 'wsu') {
      const englishMark = Math.max(...profile.subjects.filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number').map((item) => Number(item.mark)))
      if (englishMark < 30) gaps.push(`WSU general admission requires at least 30% in English; current mark: ${englishMark}%.`)
    }
    if (qualifying < 4) {
      const qualification = course.nscEndorsement === 'bachelor' ? 'bachelor' : 'diploma'
      gaps.push(`${uni.short} ${qualification} entry requires four recognised 20-credit NSC subjects at ${threshold}% or higher (currently ${qualifying} qualify).`)
    }
    if (uni.method === 'cut') {
      const sevenSubjectSet = result.counted.filter((item) => item.subject === 'life-orientation' || !item.subject.startsWith('ap-'))
      if (sevenSubjectSet.length === 7) {
        const passedSubjects = sevenSubjectSet.filter((item) => item.mark >= 30).length
        if (passedSubjects < 6) {
          gaps.push(`CUT NSC endorsement requires passes in at least 6 of the 7 subjects (at least 30%); currently ${passedSubjects} of 7 counted subjects meet that threshold.`)
        }
      }
      const homeLanguageMark = profile.subjects
        .filter((item) => item.subject.endsWith('-hl') && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
        .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
      if (homeLanguageMark < 40) {
        gaps.push(homeLanguageMark < 0
          ? 'CUT’s NSC endorsement requires at least 40% in a Home Language; enter the relevant Home Language mark.'
          : `CUT’s NSC endorsement requires at least 40% in a Home Language (current best: ${homeLanguageMark}%).`)
      }
      const englishMark = profile.subjects
        .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
        .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
      if (englishMark < 30) {
        gaps.push(englishMark < 0
          ? 'CUT’s NSC endorsement requires at least 30% in the English language of learning and teaching.'
          : `CUT’s NSC endorsement requires at least 30% in English as the language of learning and teaching (current mark: ${englishMark}%).`)
      }
    }
  }
  if (course.maxAps !== undefined && result.total > course.maxAps) {
    gaps.push(`${uni.short} extended-curriculum entry is limited to APS ${course.minAps}–${course.maxAps}; the entered score is ${result.total}.`)
  }
  const apsIncomplete = gaps.length > 0
  const apsShort = Math.max(0, Math.ceil(requiredAps - result.total))
  if (apsShort > 0) {
    const scoreLabel = uni.method === 'ufs' ? 'AP' : 'APS'
    gaps.push(`${uni.short} ${scoreLabel} ${result.total} vs ${requiredAps} needed (${apsShort} points short)`)
  }

  let missedSubjects = 0
  let nearSubjectGaps = 0
  const usedRequirementSubjects = new Set<string>()
  const apsCategoryBySubject = new Map(
    result.counted
      .filter((item) => item.category)
      .map((item) => [item.subject, item.category] as const),
  )
  for (const req of course.requirements) {
    const requiredCount = Math.max(1, req.minSubjects ?? 1)
    // Collapse duplicate profile rows so one subject can never fill multiple
    // slots. Some prospectuses also require a subject to be distinct from
    // earlier programme requirements or from a named APS category.
    const bySubject = new Map<string, number>()
    for (const item of profile.subjects) {
      if (!req.anyOf.includes(item.subject) || typeof item.mark !== 'number' || !Number.isFinite(item.mark) || item.mark < 0 || item.mark > 100) continue
      if (req.distinctFromPrevious && usedRequirementSubjects.has(item.subject)) continue
      const apsCategory = apsCategoryBySubject.get(item.subject)
      if (apsCategory && req.excludeApsCategories?.includes(apsCategory)) continue
      const previous = bySubject.get(item.subject)
      if (previous === undefined || item.mark > previous) bySubject.set(item.subject, item.mark)
    }
    const candidates = [...bySubject.entries()]
      .map(([subject, mark]) => ({ subject, mark, minimum: req.minimumBySubject?.[subject] ?? req.min }))
      .sort((a, b) => (b.mark - b.minimum) - (a.mark - a.minimum))
    const passing = candidates.filter((item) => item.mark >= item.minimum)
    const missingCount = Math.max(0, requiredCount - passing.length)
    const selectedForRequirement = (missingCount > 0 ? candidates : passing).slice(0, requiredCount)
    for (const item of selectedForRequirement) usedRequirementSubjects.add(item.subject)
    const label = req.label || req.anyOf.map(subjectLabel).join(' or ')
    if (missingCount > 0) {
      missedSubjects += missingCount
      const nearMisses = candidates
        .filter((item) => item.mark < item.minimum && item.minimum - item.mark <= 10)
        .slice(0, missingCount)
      nearSubjectGaps += nearMisses.length
      if (requiredCount === 1) {
        const best = candidates[0]
        if (!best) {
          gaps.push(`${label}: subject not entered (needs ${req.min}% or the listed alternative)`)
        } else {
          gaps.push(`${label}: ${best.mark}% vs ${best.minimum}% needed`)
        }
      } else {
        gaps.push(`${label}: ${passing.length} of ${requiredCount} required subjects currently meet the minimum.`)
      }
    } else if (req.minTotalPoints !== undefined && uni.method === 'wsu') {
      const totalPoints = selectedForRequirement.reduce((total, item) => total + band8(item.mark), 0)
      if (totalPoints < req.minTotalPoints) {
        missedSubjects += 1
        if (req.minTotalPoints - totalPoints <= 1) nearSubjectGaps += 1
        gaps.push(`${label}: selected subjects total ${totalPoints} WSU APS points; ${req.minTotalPoints} are required.`)
      }
    }
  }

  let status: MatchStatus = 'miss'
  if (!apsIncomplete && apsShort === 0 && missedSubjects === 0) {
    status = 'qualify'
  } else if (
    !apsIncomplete && (
      (apsShort > 0 && apsShort <= 2 && missedSubjects === 0) ||
      (apsShort === 0 && missedSubjects === 1 && nearSubjectGaps === 1)
    )
  ) {
    status = 'close'
  }

  // An incomplete institutional score is not evidence that a learner
  // misses the programme threshold. Keep it in review until the missing marks
  // are entered; otherwise a low partial total would be shown as a definitive
  // rejection even though additional subjects could change the APS.
  const institutionalApsIncomplete = gaps.some((gap) => /^(?:APS|UFS AP) incomplete:/.test(gap))
  // WSU's second-language Category 1 requirement is an explicit admission
  // condition, not simply a missing APS mark. Preserve the definite miss when
  // two English levels have been entered without a different language.
  const wsuSecondLanguageMissing = uni.method === 'wsu' &&
    gaps.some((gap) => gap.includes('WSU Category 1 requires English plus one other language subject'))
  const cputFormulaRequirementMissing = uni.method === 'cput' &&
    gaps.some((gap) => gap.startsWith('CPUT Method ') && gap.includes(' requires '))
  const tutScoreIncomplete = uni.method === 'tut' && result.counted.length < 6
  const cutNscSixOfSevenFailure = uni.method === 'cut' &&
    gaps.some((gap) => gap.includes('CUT NSC endorsement requires passes in at least 6 of the 7 subjects'))
  const cutLoMark = profile.subjects
    .filter((item) => item.subject === 'life-orientation' && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
    .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
  const cutBestHomeLanguage = profile.subjects
    .filter((item) => item.subject.endsWith('-hl') && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
    .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
  const cutBestEnglish = profile.subjects
    .filter((item) => ENGLISH.includes(item.subject) && typeof item.mark === 'number' && Number.isFinite(item.mark) && item.mark >= 0 && item.mark <= 100)
    .reduce((best, item) => Math.max(best, Number(item.mark)), -1)
  const cutKnownNscSubjectFailure = uni.method === 'cut' && course.nscEndorsement !== undefined && (
    cutNscSixOfSevenFailure ||
    (cutBestHomeLanguage >= 0 && cutBestHomeLanguage < 40) ||
    (cutBestEnglish >= 0 && cutBestEnglish < 30)
  )
  const cutSelectionTestRequired = uni.method === 'cut' &&
    result.total >= 22 && result.total <= 26 &&
    !cutKnownNscSubjectFailure &&
    missedSubjects === 0 &&
    (cutLoMark < 0 || cutLoMark >= 50)
  // A short APS subject set is never enough to prove a learner misses a course.
  // WSU's missing second-language category and CPUT's missing formula components
  // become definite failures only after the learner has entered a full seven-
  // subject NSC profile. With fewer marks, the learner may simply not have entered
  // all subjects yet, so keep the result in review rather than showing a final miss.
  const enteredNscSubjectCount = new Set(profile.subjects
    .filter((item) =>
      !item.subject.startsWith('ap-') &&
      typeof item.mark === 'number' &&
      Number.isFinite(item.mark) &&
      item.mark >= 0 &&
      item.mark <= 100,
    )
    .map((item) => item.subject),
  ).size
  const completeNscSubjectSetEntered = enteredNscSubjectCount >= 7
  const knownRequiredSubjectFailure = completeNscSubjectSetEntered &&
    (wsuSecondLanguageMissing || cputFormulaRequirementMissing)
  if (
    (institutionalApsIncomplete && !knownRequiredSubjectFailure) ||
    tutScoreIncomplete ||
    cutSelectionTestRequired
  ) status = 'review'

  // Unresolved official-source conflicts or discretionary rules must never
  // be presented as confirmed eligibility. Most notes do not override a clear
  // miss, but TUT's unresolved subject-selection rule can change the APS total
  // itself, so affected TUT results must be reviewed even below the floor.
  const tutSelectionUncertain = uni.method === 'tut' &&
    result.reviewNotes?.some((note) => note.includes('does not explicitly say how the six APS subjects are selected'))
  const ukznTopBandUncertain = uni.id === 'ukzn' &&
    result.reviewNotes?.some((note) => note.includes('printed conversion table still places 80–100% in the 7-point row'))
  // UKZN's 2027 rule requires English and Mathematics/Maths Literacy in the
  // six-subject basket when more than seven subjects were taken. If either
  // mark is absent, the apparent top-six total is partial, not a firm result.
  const ukznRequiredCoreMissing = uni.method === 'standard8' &&
    result.notes.some((note) => note.startsWith('When more than seven subjects are taken, UKZN requires '))
  const upSubjectSelectionUncertain = uni.id === 'up' &&
    result.reviewNotes?.some((note) => note.includes('does not confirm a highest-six rule'))
  const cutBelowThirtyUncertain = uni.method === 'cut' &&
    !cutKnownNscSubjectFailure &&
    result.reviewNotes?.some((note) => note.includes('published NSC conversion table does not state the points'))
  const cutDeanDiscretion = uni.method === 'cut' &&
    !cutKnownNscSubjectFailure &&
    missedSubjects === 0 &&
    result.reviewNotes?.some((note) => note.includes('Faculty Dean’s discretion'))
  const ulHundredBoundaryUncertain = uni.id === 'ul' &&
    result.reviewNotes?.some((note) => note.includes('does not state how exactly 100% is treated'))
  const wsuThirtyBoundaryUncertain = uni.method === 'wsu' &&
    result.reviewNotes?.some((note) => note.includes('overlaps the Level 1 and Level 2 bands at exactly 30%'))
  // UMP's half-Life Orientation weighting is published for Foundation Phase BEd,
  // but not stated in the general 2026 Almanac rule. Other UMP programmes must
  // remain review-only even when a provisional total is below their published floor.
  const umpGeneralLoWeightingUncertain = uni.method === 'ump' &&
    course.apsMethod !== 'ump-foundation-phase-half-lo'
  if (
    course.admissionReview ||
    (status !== 'miss' && result.reviewNotes?.length) ||
    tutSelectionUncertain ||
    ukznTopBandUncertain ||
    ukznRequiredCoreMissing ||
    upSubjectSelectionUncertain ||
    cutBelowThirtyUncertain ||
    cutDeanDiscretion ||
    ulHundredBoundaryUncertain ||
    wsuThirtyBoundaryUncertain ||
    umpGeneralLoWeightingUncertain
  ) status = 'review'
  if (ukznRequiredCoreMissing && !gaps.some((gap) => gap.includes('UKZN’s required six-subject basket is incomplete'))) {
    gaps.push('UKZN’s 2027 rule requires English and Mathematics or Mathematical Literacy in the six-subject APS basket when more than seven subjects were taken. One or both required marks are missing, so this score is only a partial estimate; enter the missing mark and confirm the result with UKZN.')
  }
  if (umpGeneralLoWeightingUncertain && !gaps.some((gap) => gap.includes('half-Life Orientation weighting is not confirmed'))) {
    gaps.push('UMP has not published the half-Life Orientation weighting in its general admission rule. This seven-subject APS is an estimate only; confirm the programme-specific basket and LO weighting with UMP before relying on the match.')
  }

  // A missing numeric programme floor must never become a zero-point offer. Keep
  // the institutional score visible, but label the course as review-only until
  // the institution publishes an actual points threshold or selection cut-off.
  const hasPublishedApsFloor = course.minAps > 0 ||
    Object.values(course.minApsBySubject ?? {}).some((minimum) => minimum > 0)
  if (!hasPublishedApsFloor && course.thresholdDescription) {
    status = 'review'
    if (!gaps.some((gap) => gap.includes('no numeric APS threshold is published'))) {
      gaps.push('No numeric APS threshold is published for this programme. The institutional score is shown for context only; confirm the programme ranking and cut-off with the institution.')
    }
  }

  return { course, aps: result, status, gaps, apsShort, requiredAps }
}

/**
 * Extract the shared APS-completion warning for the university summary card.
 * Keep programme-specific subject gaps out of this message: this warning only
 * describes whether the institutional scoring inputs are complete.
 */
export function getApsCompletionWarning(matches: CourseMatch[]): string | undefined {
  const institutionalGap = matches
    .flatMap((match) => match.gaps)
    .find((gap) => /^(?:APS|UFS AP) incomplete:/.test(gap))
  if (institutionalGap) return institutionalGap

  // TUT's six-NSC-subject admission baseline is distinct from the APS score:
  // LO and Level 1 marks may count as NSC entries but are excluded from APS.
  // Preserve the baseline check above, while separately disclosing a score
  // that currently has fewer than six eligible scored subjects.
  const tutPartial = matches.find(
    (match) => match.aps.uni.method === 'tut' && match.aps.max > 0 && match.aps.counted.length < 6,
  )
  if (tutPartial) {
    const scored = tutPartial.aps.counted.length
    return `${scored} of 6 eligible subjects currently contribute to the TUT APS. Life Orientation and Level 1 marks (0–29%) are excluded from the score, even though they may still be NSC subject entries.`
  }

  return undefined
}

/** Each course is calculated independently because some institutions count required subjects in the APS. */
export function matchesForUniversity(uni: University, profile: LearnerProfile): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, review: 2, miss: 3 }
  return coursesFor(uni.id)
    .map((course) => evaluateCourse(course, uni, profile))
    .sort((a, b) => order[a.status] - order[b.status] || b.aps.total - a.aps.total)
}

/** All published minimums met or near-met across the selected universities. */
export function allMatches(profile: LearnerProfile, unis: University[]): CourseMatch[] {
  const order: Record<MatchStatus, number> = { qualify: 0, close: 1, review: 2, miss: 3 }
  // APS scales differ between institutions, so never sort cross-university
  // matches by raw score or minimum APS. Keep selected-university order stable.
  return unis
    .flatMap((uni) => matchesForUniversity(uni, profile))
    .filter((match) => match.status !== 'miss')
    .sort((a, b) => order[a.status] - order[b.status])
}

/** Courses in the same career family with lower bars — used for alternatives. */
const FAMILY_KEYWORDS: Record<string, string[]> = {
  engineer: ['engineering', 'eng)', 'beng', 'bsc (eng)'],
  medical: ['mbchb'],
  doctor: ['mbchb'],
  medicine: ['mbchb'],
  nurse: ['nursing'],
  law: ['llb', 'law'],
  account: ['bcom', 'bacc', 'accounting'],
  ca: ['accounting', 'bacc'],
  actuar: ['actuarial'],
  teach: ['bed'],
  computer: ['computer science', 'information technology', 'bsc (computer'],
  software: ['computer science', 'information technology', 'bsc (computer'],
  data: ['bsc', 'computer science', 'bcom'],
  physiotherap: ['physiotherapy'],
}

export function findAlternatives(
  field: string,
  profile: LearnerProfile,
  unis: University[],
  limit = 4,
): CourseMatch[] {
  const keys = FAMILY_KEYWORDS[field.toLowerCase()] ?? []
  return unis
    .flatMap((uni) => matchesForUniversity(uni, profile))
    .filter((match) => keys.some((key) => match.course.name.toLowerCase().includes(key)))
    .filter((match) => match.status === 'qualify' || match.status === 'close')
    .sort((a, b) => a.requiredAps - b.requiredAps)
    .slice(0, limit)
}
