import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  getCourses,
  getCourse,
  getCourseColleagues,
  createCourseRegistration,
  deleteCourseRegistration,
  getCourseRequests,
  approveCourseRequest,
  rejectCourseRequest,
  getCourseCertificates,
  getCourseCertificatePdf,
} from '@/http/courses'
import type ResponseData from '@/types/ResponseData'
import type {
  Course,
  CourseColleague,
  CourseListExtra,
  CourseListParams,
  CourseMutationResult,
  CourseRegistration,
  CourseRegistrationInput,
  CourseRejectInput,
} from '@/types/Course'

const toMutationResult = (response: unknown): CourseMutationResult => {
  return response && typeof response === 'object' ? (response as CourseMutationResult) : {}
}

export const useCoursesStore = defineStore('courses', () => {
  const courses = ref<Course[]>([])
  const coursesExtra = ref<CourseListExtra>({})
  const course = ref<Course | null>(null)
  const colleagues = ref<CourseColleague[]>([])
  const requests = ref<CourseRegistration[]>([])
  const requestsExtra = ref<CourseListExtra>({})
  const certificates = ref<CourseRegistration[]>([])
  const certificatesExtra = ref<CourseListExtra>({})

  const scheduledCourses = computed(() => {
    return courses.value
      .filter((item) => item.type !== 'online' && !!item.date)
      .sort((a, b) =>
        `${a.date} ${a.timeFrom ?? ''}`.localeCompare(`${b.date} ${b.timeFrom ?? ''}`)
      )
  })

  const onlineCourses = computed(() => {
    return courses.value
      .filter((item) => item.type === 'online')
      .sort((a, b) => a.title.localeCompare(b.title))
  })

  const pendingRequestsCount = computed(
    () => requestsExtra.value?.totalCount ?? requests.value.length
  )

  const fetchCourses = async (params?: CourseListParams) => {
    const response: ResponseData = await getCourses(params)
    courses.value = response.data || []
    coursesExtra.value = response.extra || {}
  }

  const fetchCourse = async (id: number | string) => {
    const response = await getCourse(id)
    course.value = response?.data ?? null
    return course.value
  }

  const clearCourse = () => {
    course.value = null
    colleagues.value = []
  }

  const fetchColleagues = async (id: number | string) => {
    const { data } = await getCourseColleagues(id)
    colleagues.value = data || []
  }

  const registerForCourse = async (id: number | string, input: CourseRegistrationInput) => {
    const response = await createCourseRegistration(id, input)
    return toMutationResult(response)
  }

  const unregisterFromCourse = async (id: number | string, registrationId: number | string) => {
    const response = await deleteCourseRegistration(id, registrationId)
    return toMutationResult(response)
  }

  const fetchRequests = async (params?: CourseListParams) => {
    const response: ResponseData = await getCourseRequests(params)
    requests.value = response.data || []
    requestsExtra.value = response.extra || {}
  }

  const approveRequest = async (id: number | string) => {
    const response = await approveCourseRequest(id)
    return toMutationResult(response)
  }

  const rejectRequest = async (id: number | string, input: CourseRejectInput) => {
    const response = await rejectCourseRequest(id, input)
    return toMutationResult(response)
  }

  const fetchCertificates = async (params?: CourseListParams) => {
    const response: ResponseData = await getCourseCertificates(params)
    certificates.value = response.data || []
    certificatesExtra.value = response.extra || {}
  }

  const fetchCertificatePdf = async (id: number | string) => {
    const response = await getCourseCertificatePdf(id)
    return response as unknown as Blob
  }

  return {
    courses,
    coursesExtra,
    course,
    colleagues,
    requests,
    requestsExtra,
    certificates,
    certificatesExtra,
    scheduledCourses,
    onlineCourses,
    pendingRequestsCount,
    fetchCourses,
    fetchCourse,
    clearCourse,
    fetchColleagues,
    registerForCourse,
    unregisterFromCourse,
    fetchRequests,
    approveRequest,
    rejectRequest,
    fetchCertificates,
    fetchCertificatePdf,
  }
})
