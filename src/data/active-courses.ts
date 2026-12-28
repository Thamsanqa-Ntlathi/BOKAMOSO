import type { Course } from '@/types'
import { COURSES as BASE_COURSES } from './courses'
import { applyVerifiedCourseUpdates } from './course-verified-updates'

/** Active university programme catalogue with verified APS/method/source adjustments applied. */
export const COURSES: Course[] = applyVerifiedCourseUpdates(BASE_COURSES)

/** Courses belonging to one institution, preserving catalogue order. */
export const coursesFor = (uniId: string): Course[] => COURSES.filter((course) => course.uni === uniId)
