export interface CourseKit {
  value: number
  label: string
  description: string | null
}

export interface CourseImage {
  id?: number
  url?: string
  urlFull?: string
}

export interface CourseApprover {
  name: string
  email: string
}

export type CourseApprovalStatus = 'pending' | 'approved' | 'rejected' | 'waitlisted'

export interface CourseRegistration {
  id: string
  courseId: number
  userId: number
  companyId: number | null
  firstName: string
  lastName: string
  name: string
  email: string
  companyName: string | null
  status: number
  approvalStatus: CourseApprovalStatus | null
  waitlistPosition: number | null
  rejectionReason: string | null
  comments: string | null
  onlineDate: string | null
  courseKitId: number | null
  kitName: string | null
  certifiedAt: string | null
  hasCertificate: boolean
  registeredAt: string | null
  registeredByName: string | null
  registeredByEmail: string | null
  courseTitle: string
  courseDate: string | null
  courseType: string
}

export interface Course {
  id: string
  title: string
  description: string | null
  trainer: string | null
  date: string | null
  timeFrom: string | null
  timeTo: string | null
  location: string | null
  category: string | null
  type: 'classroom' | 'online' | 'webinar'
  isPublic: boolean
  isFull: boolean
  requiresApproval: boolean
  personsMax: number | null
  seatsLeft: number | null
  kits: CourseKit[]
  images: CourseImage[]
  myApprovalStatus: 'pending' | 'approved' | 'waitlisted' | null
  myRegistrationId: number | null
  myWaitlistPosition: number | null
  waitlistCount: number
  companyRegistrations: number
  canRegister: boolean
  canRegisterOthers: boolean
  canRequest: boolean
  canJoinWaitlist: boolean
  approvers: CourseApprover[]
  registrations: CourseRegistration[]
}

export interface CourseColleague {
  userId: number
  name: string
  email: string
  roles: string[]
  registrationId: number | null
  approvalStatus: CourseApprovalStatus | null
  status: number | null
  kitName: string | null
}

export interface CourseRegistrationInput {
  userId?: number
  courseKitId?: number | null
  comments?: string | null
}

export interface CourseRegistrationForm {
  courseKitId?: number | null
  comments?: string
}

export interface CourseRejectInput {
  reason?: string | null
}

export interface CourseRejectForm {
  reason?: string
}

export interface CourseMutationResult {
  message?: string
  reason?: string
}

export interface CourseListParams {
  filter?: { key: string; op: string; value: string }[]
  page?: { number?: number; size?: number }
  order?: { field: string; dir: string }[]
}

export interface CourseListExtra {
  totalCount?: number
  page?: { number?: number | string; size?: number | string } | null
}

export interface CourseCategoryFacet {
  slug: string
  label: string
  count: number
}

export interface CourseFact {
  icon: string
  label: string
  value: string
  capitalize?: boolean
}

export interface CourseRegistrationTarget {
  userId: number | null
  name: string
}

export interface CourseUnregisterTarget {
  registrationId: number
  name: string | null
  pending: boolean
  waitlisted: boolean
}

export interface CourseRequestTarget {
  id: number
  name: string
  email: string
  courseTitle: string
}
