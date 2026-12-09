<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
    <span
      v-if="full && waitlistOption"
      class="inline-flex items-center gap-1.5 font-medium text-orange-600 dark:text-orange-400"
    >
      <i class="pi pi-hourglass text-xs"></i>
      {{ $t('academy.seats.fullWaitlist') }}
    </span>
    <span
      v-else-if="full"
      class="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400"
    >
      <i class="pi pi-ban text-xs"></i>
      {{ $t('academy.seats.full') }}
    </span>
    <span
      v-else-if="course.seatsLeft !== null"
      class="inline-flex items-center gap-1.5 font-medium"
      :class="
        course.seatsLeft <= 3
          ? 'text-orange-600 dark:text-orange-400'
          : 'text-green-700 dark:text-green-400'
      "
    >
      <i class="pi pi-ticket text-xs"></i>
      {{ $t('academy.seats.left', { count: course.seatsLeft }, course.seatsLeft) }}
    </span>
    <span
      v-if="full && waitlistOption && course.waitlistCount > 0"
      class="text-surface-600 dark:text-surface-300 inline-flex items-center gap-1.5"
    >
      <i class="pi pi-users text-xs"></i>
      {{ $t('academy.waitlist.count', { count: course.waitlistCount }, course.waitlistCount) }}
    </span>
    <span
      v-if="course.canRegisterOthers && course.companyRegistrations > 0"
      class="text-surface-600 dark:text-surface-300 inline-flex items-center gap-1.5"
    >
      <i class="pi pi-users text-xs"></i>
      {{
        $t(
          'academy.state.companyRegistrations',
          { count: course.companyRegistrations },
          course.companyRegistrations
        )
      }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { Course } from '@/types/Course'

  const props = defineProps<{
    course: Course
  }>()

  const { isCourseFull, hasWaitlistOption } = useCourseFormat()

  const full = computed(() => isCourseFull(props.course))

  const waitlistOption = computed(() => hasWaitlistOption(props.course))
</script>
