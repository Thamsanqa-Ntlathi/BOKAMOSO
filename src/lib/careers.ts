import type { CareerProfile, Course, LearnerProfile, TvetCollegeOffering } from '@/types'
import { COURSES } from '@/data/courses'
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
  const terms = query.toLowerCase().split(/\s+/).filter((term) => term.length > 2)
  const enteredMarks = new Map(profile.subjects.filter((row) => typeof row.mark === 'number').map((row) => [row.subject, row.mark as number]))
  return CAREERS_SCORE(profile, terms, category, enteredMarks).sort((a, b) => b.score - a.score || a.career.title.localeCompare(b.career.title))
}

function CAREERS_SCORE(profile: LearnerProfile, terms: string[], category: string, enteredMarks: Map<string, number>): RankedCareer[] {
  return CAREER_SOURCE.map((career) => {
    const matchedInterests = career.interests.filter((interest) => profile.interests.includes(interest))
    const haystack = [career.title, career.category, career.summary, ...career.qualificationPathways, ...career.subjects].join(' ').toLowerCase()
    const matchedTerms = terms.filter((term) => haystack.includes(term))
    const strongSubjects = career.subjects.filter((subject) => (enteredMarks.get(subject) ?? -1) >= 60).length
    const score = matchedInterests.length * 10 + matchedTerms.length * 6 + strongSubjects * 1.5
    if (category !== 'All categories' && career.category !== category) return { career, score: -1, reasons: [] }
    const reasons: string[] = []
    if (matchedInterests.length) reasons.push(`Matches your selected interest${matchedInterests.length > 1 ? 's' : ''}: ${matchedInterests.join(', ')}`)
    if (matchedTerms.length) reasons.push(`Matches your search in the career description or qualifications`)
    if (strongSubjects > 0) reasons.push(`${strongSubjects} linked school subject${strongSubjects > 1 ? 's' : ''} with a 60%+ entered mark`)
    if (reasons.length === 0) reasons.push('Explore the qualification and subject profile below — you can still consider this career if your interests fit.')
    return { career, score, reasons }
  }).filter((item) => item.score >= 0)
}
