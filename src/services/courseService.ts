import axios from 'axios'
import type CourseEntity from '@/interfaces/course'
import type Enrollment from '@/interfaces/Enrollment'

export interface ICourseService {
  getByLevel(level: string): Promise<CourseEntity[]>
  enroll(userId: string, courseId: string): Promise<Enrollment>
  getMyCourse(userId: string): Promise<{ course: CourseEntity, progressPercent: number }>
  updateProgress(userId: string, progressPercent: number): Promise<Enrollment>
}

export default new class courseService implements ICourseService {
  public async getByLevel(level: string): Promise<CourseEntity[]> {
    const res = await axios.get(`/courses/by-level/${level}`)
    return res.data
  }

  public async enroll(userId: string, courseId: string): Promise<Enrollment> {
    const res = await axios.post(`courses/enroll?userId=${userId}&courseId=${courseId}`)
    return res.data
  }

  public async getMyCourse(userId: string): Promise<{ course: CourseEntity, progressPercent: number }> {
    const res = await axios.get(`/courses/my/${userId}`)
    return res.data
  }

  public async updateProgress(userId: string, progressPercent: number): Promise<Enrollment> {
    const res = await axios.post(`/courses/progress?userId=${userId}&progress=${progressPercent}`)
    return res.data
  }
}
