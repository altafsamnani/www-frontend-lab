import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import type { Course } from '@/types/Course'

const statusSlugs = [
  'registered',
  'absent',
  'not_certified',
  'retake_required',
  'passed',
  'present',
  'login_sent',
  'completed',
]

const unregisterableStatuses = [0, 6]

export function useCourseFormat() {
  const { t, te, locale } = useI18n()

  const toDate = (date: string): Date => new Date(`${date.substring(0, 10)}T00:00:00`)

  const formatPart = (
    date: string | null | undefined,
    options: Intl.DateTimeFormatOptions
  ): string => {
    if (!date) return ''
    return new Intl.DateTimeFormat(locale.value, options).format(toDate(date))
  }

  const formatDay = (date: string | null | undefined): string =>
    formatPart(date, { day: '2-digit' })

  const formatMonth = (date: string | null | undefined): string => {
    return formatPart(date, { month: 'short' }).replace('.', '')
  }

  const formatWeekday = (date: string | null | undefined): string =>
    formatPart(date, { weekday: 'long' })

  const formatLongDate = (date: string | null | undefined): string => {
    return formatPart(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  const formatShortDate = (date: string | null | undefined): string => {
    return date ? dayjs(date.substring(0, 10)).format('DD-MM-YYYY') : ''
  }

  const formatDateTime = (date: string | null | undefined): string => {
    return date ? dayjs(date).format('DD-MM-YYYY HH:mm') : ''
  }

  const formatTimeRange = (course: Pick<Course, 'timeFrom' | 'timeTo'>): string => {
    if (!course.timeFrom) return ''
    return course.timeTo ? `${course.timeFrom} – ${course.timeTo}` : course.timeFrom
  }

  const categoryLabel = (category: string | null | undefined): string => {
    if (!category) return ''
    return te(`config.course_categories.${category}`)
      ? t(`config.course_categories.${category}`)
      : category
  }

  const roleLabel = (role: string): string => {
    return te(`academy.roles.${role}`) ? t(`academy.roles.${role}`) : role
  }

  const statusLabel = (status: number | null | undefined): string => {
    const slug = statusSlugs[status ?? 0]
    if (!slug) return ''
    return te(`config.course_user_statuses.${slug}`) ? t(`config.course_user_statuses.${slug}`) : ''
  }

  const canUnregisterStatus = (status: number | null | undefined): boolean => {
    return unregisterableStatuses.includes(status ?? 0)
  }

  const toPlainText = (html: string | null | undefined): string => {
    if (!html) return ''
    const parsed = new DOMParser().parseFromString(html.replace(/</g, ' <'), 'text/html')
    return (parsed.body.textContent || '').replace(/\s+/g, ' ').trim()
  }

  const isCourseFull = (course: Pick<Course, 'isFull' | 'seatsLeft'>): boolean => {
    return course.isFull || (course.seatsLeft !== null && course.seatsLeft <= 0)
  }

  const hasWaitlistOption = (
    course: Pick<
      Course,
      'canJoinWaitlist' | 'canRegisterOthers' | 'canRequest' | 'myApprovalStatus'
    >
  ): boolean => {
    return (
      course.canJoinWaitlist ||
      course.canRegisterOthers ||
      course.canRequest ||
      course.myApprovalStatus === 'waitlisted'
    )
  }

  return {
    formatDay,
    formatMonth,
    formatWeekday,
    formatLongDate,
    formatShortDate,
    formatDateTime,
    formatTimeRange,
    categoryLabel,
    roleLabel,
    statusLabel,
    canUnregisterStatus,
    toPlainText,
    isCourseFull,
    hasWaitlistOption,
  }
}
