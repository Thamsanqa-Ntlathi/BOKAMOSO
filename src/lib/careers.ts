import type { CareerProfile, Course, LearnerProfile, TvetCollegeOffering } from '@/types'
import { COURSES } from '@/data/active-courses'
import { ALL_TVET_OFFERINGS } from '@/data/tvetExpanded'
import { CAREERS as CAREER_SOURCE } from '@/data/careers'

export interface RankedCareer {
  career: CareerProfile
  score: number
  reasons: string[]
}

export function careerUniversityCourses(career: CareerProfile, limit = 6): Course[] {
  const keywords = career.courseKeywords.map((word) => word.toLowerCase())
  return COURSES.map((course) => {
    const haystack = `${course.name} ${course.faculty}`.toLowerCase()
    const score = keywords.reduce((sum, keyword) => sum + (haystack.includes(keyword) ? (keyword.length > 6 ? 3 : 2) : 0), 0)
    return { course, score }
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (b.course.sourceYear ?? 0) - (a.course.sourceYear ?? 0) || a.course.name.localeCompare(b.course.name))
    .slice(0, limit)
    .map((item) => item.course)
}

/**
 * Suggest places to study a related TVET route. One listing per college is
 * preferred so learners see options across locations rather than six campuses
 * of one college. Discovery leads are excluded unless explicitly requested.
 */
export function careerTvetRoutes(career: CareerProfile, limit = 6, includeDiscovery = false): TvetCollegeOffering[] {
  const names = career.tvetProgrammeNames.map((value) => value.toLowerCase())
  const keywords = career.tvetKeywords.map((value) => value.toLowerCase())
  const scored = ALL_TVET_OFFERINGS.map((offering) => {
    if (!includeDiscovery && offering.listingStatus === 'discovery-lead') return { offering, score: 0 }
    const programme = offering.programme.toLowerCase()
    const haystack = `${offering.programme} ${offering.levelLabel} ${offering.statusNote ?? ''}`.toLowerCase()
    let score = names.some((name) => programme === name) ? 8 : names.some((name) => programme.includes(name)) ? 5 : 0
    score += keywords.reduce((sum, keyword) => sum + (haystack.includes(keyword) ? 2 : 0), 0)
    if ((offering.listingStatus ?? 'officially-listed') === 'officially-listed') score += 2
    return { offering, score }
  }).filter((item) => item.score >= 4).sort((a, b) => b.score - a.score || a.offering.college.localeCompare(b.offering.college))

  const seenColleges = new Set<string>()
  const selected: TvetCollegeOffering[] = []
  for (const item of scored) {
    if (seenColleges.has(item.offering.college)) continue
    seenColleges.add(item.offering.college)
    selected.push(item.offering)
    if (selected.length >= limit) break
  }
  return selected
}

export function matchCareers(profile: LearnerProfile, query = '', category = 'All categories'): RankedCareer[] {
  const terms = query.toLowerCase().split(/\s+/).filter((term) => term.length >= 2)
  const enteredMarks = new Map(profile.subjects.filter((row) => typeof row.mark === 'number').map((row) => [row.subject, row.mark as number]))
  return CAREER_SOURCE.map((career) => {
    const matchedInterests = career.interests.filter((interest) => profile.interests.includes(interest))
    const haystack = [career.title, career.category, career.summary, ...career.tasks, ...career.qualificationPathways, ...career.subjects].join(' ').toLowerCase()
    const matchedTerms = terms.filter((term) => haystack.includes(term))
    const subjectFit = career.subjects.reduce((sum, subject, index) => {
      const mark = enteredMarks.get(subject)
      if (mark === undefined || mark < 60) return sum
      return sum + (index === 0 ? 4 : 2)
    }, 0)
    const score = matchedInterests.length * 12 + matchedTerms.length * 10 + subjectFit
    const reasons: string[] = []
    if (matchedInterests.length) reasons.push(`Matches your selected interest${matchedInterests.length > 1 ? 's' : ''}: ${matchedInterests.join(', ')}`)
    if (matchedTerms.length) reasons.push(`Matches ${matchedTerms.length === terms.length && terms.length > 0 ? 'all' : `${matchedTerms.length} of your`} search term${terms.length === 1 ? '' : 's'} in the career description or pathways`)
    const strongLabels = career.subjects.filter((subject) => (enteredMarks.get(subject) ?? -1) >= 60).slice(0, 2)
    if (strongLabels.length) reasons.push(`Links to subjects where you entered 60%+: ${strongLabels.map((subject) => subject.replaceAll('-', ' ')).join(' and ')}`)
    if (reasons.length === 0) reasons.push('Explore the qualification and subject profile below — interests and working style matter alongside marks.')
    return { career, score, reasons }
  }).filter((item) => {
    if (category !== 'All categories' && item.career.category !== category) return false
    if (terms.length > 0 && !careerMatchesQuery(item.career, terms)) return false
    return true
  }).sort((a, b) => b.score - a.score || a.career.title.localeCompare(b.career.title))
}

function careerMatchesQuery(career: CareerProfile, terms: string[]): boolean {
  const haystack = [career.title, career.category, career.summary, ...career.tasks, ...career.qualificationPathways, ...career.subjects].join(' ').toLowerCase()
  // Every search term should appear somewhere in the career profile so searches do not return unrelated cards.
  return terms.every((term) => haystack.includes(term))
}

/** Explain why a specific university programme record was linked to a career. */
export function explainCourseRecommendation(course: Course, career: CareerProfile, profile: LearnerProfile): string {
  const haystack = `${course.name} ${course.faculty}`.toLowerCase()
  const matchedKeywords = career.courseKeywords.filter((keyword) => haystack.includes(keyword.toLowerCase())).slice(0, 3)
  const supportingMarks = career.subjects.filter((subject) => {
    const row = profile.subjects.find((entry) => entry.subject === subject)
    return typeof row?.mark === 'number' && row.mark >= 60
  }).slice(0, 3)
  const parts = [
    matchedKeywords.length
      ? `Its title or faculty matches keywords linked to ${career.title} (${matchedKeywords.join(', ')}).`
      : `It is listed in Bokamoso’s programme data for a faculty related to ${career.title}.`,
  ]
  if (supportingMarks.length) {
    const labelMap = new Map(profile.subjects.map((row) => [row.subject, row.mark]))
    parts.push(`Your marks in related subjects (${supportingMarks.map((subject) => `${subject.replaceAll('-', ' ')} ${labelMap.get(subject)}%`).join(', ')}) make this pathway worth exploring.`)
  }
  parts.push('This is a relevance explanation, not an admission decision — check the programme’s own subject requirements below.')
  return parts.join(' ')
}
