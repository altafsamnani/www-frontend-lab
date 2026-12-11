<template>
  <div class="flex flex-wrap items-center gap-2">
    <Tag
      v-if="course.myApprovalStatus === 'approved'"
      severity="success"
      icon="pi pi-check"
      :value="$t('academy.state.registered')"
    />
    <Tag
      v-else-if="course.myApprovalStatus === 'pending'"
      severity="warn"
      icon="pi pi-clock"
      :value="$t('academy.state.pending')"
    />
    <Tag
      v-else-if="course.myApprovalStatus === 'waitlisted'"
      severity="info"
      icon="pi pi-hourglass"
      :value="waitlistedLabel"
    />
    <Tag
      v-if="showType && course.type === 'online'"
      severity="info"
      :value="$t('academy.tags.elearning')"
    />
    <Tag
      v-if="showType && course.type === 'webinar'"
      severity="info"
      :value="$t('academy.tags.webinar')"
    />
    <Tag
      v-if="full"
      :severity="waitlistOption ? 'warn' : 'danger'"
      :value="waitlistOption ? $t('academy.waitlist.tagFull') : $t('academy.tags.full')"
    />
    <Tag
      v-if="showPublic && course.isPublic"
      severity="secondary"
      :value="$t('academy.tags.public')"
    />
    <Tag v-if="course.category" severity="secondary" :value="categoryLabel(course.category)" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import Tag from 'primevue/tag'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { Course } from '@/types/Course'

  const props = withDefaults(
    defineProps<{
      course: Course
      showType?: boolean
      showPublic?: boolean
    }>(),
    {
      showType: true,
      showPublic: false,
    }
  )

  const { t } = useI18n()
  const { categoryLabel, isCourseFull, hasWaitlistOption } = useCourseFormat()

  const full = computed(() => isCourseFull(props.course))

  const waitlistOption = computed(() => hasWaitlistOption(props.course))

  const waitlistedLabel = computed(() =>
    props.course.myWaitlistPosition
      ? t('academy.waitlist.statePosition', { position: props.course.myWaitlistPosition })
      : t('academy.waitlist.state')
  )
</script>
