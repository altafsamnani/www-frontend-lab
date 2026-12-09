import { api } from './apiInstances'
import type { AxiosResponse } from 'axios'
import type {
  Course,
  CourseColleague,
  CourseListParams,
  CourseMutationResult,
  CourseRegistration,
  CourseRegistrationInput,
  CourseRejectInput,
} from '@/types/Course'

const isSuccess = (status: number): boolean => status >= 200 && status < 300

const allowNotFound = (status: number): boolean => isSuccess(status) || status === 404

const allowConflict = (status: number): boolean => isSuccess(status) || status === 409

export const getCourses = (params?: CourseListParams): Promise<AxiosResponse<Course[]>> => {
  return api.get('/courses', { params })
}

export const getCourse = (id: number | string): Promise<AxiosResponse<Course>> => {
  return api.get(`/courses/${id}`, { validateStatus: allowNotFound })
}

export const getCourseColleagues = (
  id: number | string
): Promise<AxiosResponse<CourseColleague[]>> => {
  return api.get(`/courses/${id}/colleagues`)
}

export const createCourseRegistration = (
  id: number | string,
  data: CourseRegistrationInput
): Promise<AxiosResponse<CourseMutationResult>> => {
  return api.post(`/courses/${id}/registrations`, data, { validateStatus: allowConflict })
}

export const deleteCourseRegistration = (
  id: number | string,
  registrationId: number | string
): Promise<AxiosResponse<CourseMutationResult>> => {
  return api.delete(`/courses/${id}/registrations/${registrationId}`, {
    data: {},
    validateStatus: allowConflict,
  })
}

export const getCourseRequests = (
  params?: CourseListParams
): Promise<AxiosResponse<CourseRegistration[]>> => {
  return api.get('/course-requests', { params })
}

export const approveCourseRequest = (
  id: number | string
): Promise<AxiosResponse<CourseMutationResult>> => {
  return api.put(`/course-requests/${id}/approve`, {}, { validateStatus: allowConflict })
}

export const rejectCourseRequest = (
  id: number | string,
  data: CourseRejectInput
): Promise<AxiosResponse<CourseMutationResult>> => {
  return api.put(`/course-requests/${id}/reject`, data, { validateStatus: allowConflict })
}

export const getCourseCertificates = (
  params?: CourseListParams
): Promise<AxiosResponse<CourseRegistration[]>> => {
  return api.get('/course-certificates', { params })
}

export const getCourseCertificatePdf = (id: number | string): Promise<AxiosResponse<Blob>> => {
  return api.get(`/course-certificates/${id}/pdf`, { responseType: 'blob' })
}
