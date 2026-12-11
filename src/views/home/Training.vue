<template>
  <div
    v-if="trainings.length"
    class="bg-surface-50 ring-surface-900/5 dark:bg-surface-800/50 overflow-hidden rounded-3xl py-12 ring-1 dark:ring-white/10"
  >
    <div class="mx-auto max-w-7xl px-6 lg:px-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <h2 class="text-primary-600 dark:text-primary-400 text-base leading-7 font-semibold">
            {{ t('home.training.eyebrow') }}
          </h2>
          <p
            class="text-surface-900 dark:text-surface-0 mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            {{ t('home.training.title') }}
          </p>
          <p class="text-surface-600 dark:text-surface-400 mt-6 text-lg leading-8">
            {{ t('home.training.subtitle') }}
          </p>
        </div>
        <router-link
          :to="{ name: 'Academy' }"
          class="text-primary-600 dark:text-primary-400 inline-flex shrink-0 items-center gap-2 text-sm font-semibold hover:underline"
        >
          {{ t('home.training.viewAll') }} <span aria-hidden="true">&rarr;</span>
        </router-link>
      </div>
      <div class="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="item in trainings"
          :key="item.id"
          class="group relative flex h-full flex-col"
        >
          <div class="relative w-full">
            <img
              v-if="imageUrl(item)"
              :src="imageUrl(item)"
              :alt="item.title"
              class="bg-surface-100 dark:bg-surface-800 aspect-[3/2] w-full rounded-2xl object-cover"
              loading="lazy"
            />
            <div
              v-else
              class="from-primary-50 to-surface-100 dark:from-surface-800 dark:via-surface-900 dark:to-surface-800 flex aspect-[3/2] w-full items-center justify-center rounded-2xl bg-gradient-to-br via-white"
            >
              <CourseDateBadge :date="item.type === 'online' ? null : item.date" />
            </div>
            <div
              class="ring-surface-900/10 absolute inset-0 rounded-2xl ring-1 ring-inset dark:ring-white/10"
            />
          </div>
          <div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <time
              v-if="item.type !== 'online' && item.date"
              :datetime="item.date"
              class="text-surface-500 dark:text-surface-400"
            >
              {{ formatShortDate(item.date)
              }}<template v-if="item.timeFrom"> &middot; {{ formatTimeRange(item) }}</template>
            </time>
            <span v-else class="text-surface-500 dark:text-surface-400">{{
              t('academy.anytime')
            }}</span>
            <span
              v-if="tagLabel(item)"
              class="bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-300 rounded-full px-3 py-1.5 font-medium"
              >{{ tagLabel(item) }}</span
            >
          </div>
          <h3
            class="text-surface-900 group-hover:text-surface-600 dark:text-surface-0 dark:group-hover:text-surface-300 mt-3 text-lg leading-6 font-semibold"
          >
            <router-link :to="{ name: 'AcademyTraining', params: { id: item.id } }">
              <span class="absolute inset-0" />
              {{ item.title }}
            </router-link>
          </h3>
          <p class="text-surface-600 dark:text-surface-400 mt-3 line-clamp-2 text-sm leading-6">
            {{ toPlainText(item.description) }}
          </p>
          <div class="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
            <span
              class="text-surface-500 dark:text-surface-400 flex min-w-0 items-center gap-x-1.5"
            >
              <i
                class="pi text-xs"
                :class="item.type === 'classroom' ? 'pi-map-marker' : 'pi-desktop'"
              />
              <span class="truncate">{{ locationLabel(item) }}</span>
            </span>
            <span class="text-primary-600 dark:text-primary-400 shrink-0 font-semibold"
              >{{ t('home.training.register') }} <span aria-hidden="true">&rarr;</span></span
            >
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import CourseDateBadge from '@/components/academy/CourseDateBadge.vue'
  import { useCoursesStore } from '@/stores/courses'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { Course } from '@/types/Course'

  const { t } = useI18n()
  const coursesStore = useCoursesStore()
  const { scheduledCourses, onlineCourses } = storeToRefs(coursesStore)
  const { formatShortDate, formatTimeRange, categoryLabel, toPlainText } = useCourseFormat()

  const maxTrainings = 4

  const trainings = computed(() =>
    [...scheduledCourses.value, ...onlineCourses.value].slice(0, maxTrainings)
  )

  const imageUrl = (item: Course): string =>
    item.images?.[0]?.urlFull || item.images?.[0]?.url || ''

  const tagLabel = (item: Course): string => {
    if (item.category) return categoryLabel(item.category)
    return item.type === 'online' ? t('academy.tags.elearning') : ''
  }

  const locationLabel = (item: Course): string => {
    if (item.location) return item.location
    if (item.type === 'online') return t('academy.tags.elearning')
    return item.type === 'webinar' ? t('academy.location.webinar') : t('academy.location.unknown')
  }

  onMounted(async () => {
    await coursesStore.fetchCourses({ page: { size: 250 } })
  })
</script>
