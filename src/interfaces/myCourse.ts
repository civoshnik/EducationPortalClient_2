import type CourseEntity from '@/interfaces/course'

export default interface MyCourse {
  course: CourseEntity
  progressPercent: number
}