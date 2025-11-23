import axios from 'axios'
import type CourseEnrollment from '../interfaces/Enrollment'

export default new class enrollmentService {
  public async getUserEnrollments(userId: string): Promise<CourseEnrollment[]> {
    const response = await axios.get(`/enrollment/user/${userId}`)
    return response.data
  }
}