<template>
  <div class="flex flex-col gap-y-10 pb-12">
    <div
      class="from-primary-50 to-surface-100 ring-surface-900/5 dark:from-surface-800 dark:via-surface-900 dark:to-surface-800 overflow-hidden rounded-3xl bg-gradient-to-br via-white ring-1 dark:ring-white/10"
    >
      <div
        class="flex flex-col gap-6 px-6 py-8 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-10"
      >
        <div class="max-w-3xl">
          <p class="text-primary-600 dark:text-primary-400 text-base leading-7 font-semibold">
            {{ $t('academy.eyebrow') }}
          </p>
          <h1
            class="text-surface-900 dark:text-surface-0 mt-1 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            {{ $t('academy.title') }}
          </h1>
          <p class="text-surface-600 dark:text-surface-300 mt-4 text-base leading-7">
            {{ $t('academy.subtitle') }}
          </p>
          <i18n-t
            keypath="academy.onRequest"
            tag="p"
            class="text-surface-600 dark:text-surface-400 mt-2 text-sm leading-6"
          >
            <template #email>
              <a
                href="mailto:training@osec.nl"
                class="text-primary-600 dark:text-primary-400 font-semibold hover:underline"
                >training@osec.nl</a
              >
            </template>
          </i18n-t>
        </div>
        <div v-if="loggedIn" class="flex flex-wrap items-center gap-3">
          <router-link v-if="canCreateTraining" :to="{ name: 'AcademyRequests' }">
            <SecondaryButton type="button">
              <i class="pi pi-inbox mr-2"></i>
              {{ $t('academy.requests.link') }}
              <Badge
                v-if="pendingRequestsCount > 0"
                :value="pendingRequestsCount"
                severity="danger"
                class="ml-2"
              />
            </SecondaryButton>
          </router-link>
          <router-link :to="{ name: 'AcademyCertificates' }">
            <SecondaryButton type="button">
              <i class="pi pi-verified mr-2"></i>
              {{ $t('academy.certificates.link') }}
            </SecondaryButton>
          </router-link>
        </div>
      </div>
    </div>

    <div
      v-if="!loggedIn"
      class="flex flex-col gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-blue-800 dark:bg-blue-900/20"
    >
      <div class="flex items-start gap-3">
        <i class="pi pi-info-circle mt-0.5 text-lg text-blue-600 dark:text-blue-400"></i>
        <p class="text-sm leading-6 text-blue-900 dark:text-blue-100">
          {{ $t('academy.guest.notice') }}
        </p>
      </div>
      <router-link :to="{ name: 'login', query: { redirect: route.fullPath } }" class="shrink-0">
        <Button size="small">
          <i class="pi pi-sign-in mr-2"></i>
          {{ $t('academy.actions.login') }}
        </Button>
      </router-link>
    </div>

    <LoaderForm v-if="loading" :columns="2" :rows="4" />

    <template v-else>
      <section>
        <div class="flex items-end justify-between gap-4">
          <div>
            <h2 class="text-surface-900 dark:text-surface-0 text-2xl font-bold tracking-tight">
              {{ $t('academy.upcoming.title') }}
            </h2>
            <p class="text-surface-600 dark:text-surface-400 mt-1 text-sm">
              {{ $t('academy.upcoming.subtitle') }}
            </p>
          </div>
        </div>

        <div
          v-if="upcomingCourses.length"
          class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <router-link
            v-for="item in upcomingCourses"
            :key="item.id"
            :to="{ name: 'AcademyTraining', params: { id: item.id } }"
            class="group border-surface-200 bg-surface-0 hover:border-primary-300 dark:border-surface-700 dark:bg-surface-900 dark:hover:border-primary-500 flex flex-col rounded-2xl border p-5 transition hover:shadow-md"
          >
            <div class="flex items-center gap-4">
              <CourseDateBadge :date="item.date" />
              <div class="min-w-0">
                <p class="text-surface-500 dark:text-surface-400 text-sm font-medium capitalize">
                  {{ formatWeekday(item.date) }}
                </p>
                <p
                  v-if="item.timeFrom"
                  class="text-surface-900 dark:text-surface-0 mt-0.5 flex items-center gap-1.5 text-sm font-semibold"
                >
                  <i class="pi pi-clock text-xs"></i>{{ formatTimeRange(item) }}
                </p>
              </div>
            </div>
            <h3
              class="text-surface-900 group-hover:text-primary-600 dark:text-surface-0 dark:group-hover:text-primary-400 mt-4 line-clamp-2 text-lg leading-6 font-semibold"
            >
              {{ item.title }}
            </h3>
            <CourseStateTags :course="item" :showPublic="loggedIn" class="mt-3" />
            <p
              class="text-surface-600 dark:text-surface-300 mt-3 flex items-center gap-1.5 text-sm"
            >
              <i
                class="pi text-xs"
                :class="item.type === 'webinar' ? 'pi-video' : 'pi-map-marker'"
              ></i>
              <span class="truncate">{{ locationLabel(item) }}</span>
            </p>
            <CourseAvailability :course="item" class="mt-3" />
            <div class="mt-auto pt-4">
              <div
                class="border-surface-200 dark:border-surface-700 flex justify-end border-t pt-4"
              >
                <span
                  class="text-primary-600 dark:text-primary-400 inline-flex items-center gap-1 text-sm font-semibold"
                >
                  {{ $t('academy.actions.view') }} <i class="pi pi-arrow-right text-xs"></i>
                </span>
              </div>
            </div>
          </router-link>
        </div>

        <div
          v-else
          class="border-surface-300 dark:border-surface-700 mt-6 flex flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center"
        >
          <i class="pi pi-calendar text-surface-400 mb-3 text-3xl"></i>
          <p class="text-surface-900 dark:text-surface-0 font-medium">
            {{ $t('academy.upcoming.empty') }}
          </p>
          <p class="text-surface-600 dark:text-surface-400 mt-1 max-w-xl text-sm">
            {{
              onlineCourses.length
                ? $t('academy.upcoming.emptyHintOnline')
                : $t('academy.upcoming.emptyHint')
            }}
          </p>
        </div>
      </section>

      <section v-if="courses.length">
        <div class="border-surface-200 dark:border-surface-700 flex flex-col gap-4 border-b pb-5">
          <div>
            <h2 class="text-surface-900 dark:text-surface-0 text-2xl font-bold tracking-tight">
              {{ $t('academy.all.title') }}
            </h2>
            <p class="text-surface-600 dark:text-surface-400 mt-1 text-sm">
              {{ $t('academy.all.subtitle') }}
            </p>
          </div>
          <div v-if="categoryFacets.length" class="flex flex-wrap gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
              :class="chipClass(selectedCategory === null)"
              :aria-pressed="selectedCategory === null"
              @click="selectedCategory = null"
            >
              {{ $t('academy.all.filterAll') }}
              <span class="text-xs opacity-70">{{ courses.length }}</span>
            </button>
            <button
              v-for="facet in categoryFacets"
              :key="facet.slug"
              type="button"
              class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
              :class="chipClass(selectedCategory === facet.slug)"
              :aria-pressed="selectedCategory === facet.slug"
              @click="selectedCategory = facet.slug"
            >
              {{ facet.label }}
              <span class="text-xs opacity-70">{{ facet.count }}</span>
            </button>
          </div>
        </div>

        <div v-if="scheduledCourses.length" class="mt-8">
          <div class="flex items-center gap-3">
            <span
              class="bg-primary-600/10 text-primary-600 dark:text-primary-400 flex h-9 w-9 items-center justify-center rounded-full"
            >
              <i class="pi pi-calendar"></i>
            </span>
            <div>
              <h3 class="text-surface-900 dark:text-surface-0 text-lg font-semibold">
                {{ $t('academy.scheduled.title') }}
              </h3>
              <p class="text-surface-600 dark:text-surface-400 text-sm">
                {{ $t('academy.scheduled.subtitle') }}
              </p>
            </div>
          </div>

          <ul
            v-if="filteredScheduled.length"
            class="divide-surface-200 border-surface-200 bg-surface-0 dark:divide-surface-700 dark:border-surface-700 dark:bg-surface-900 mt-4 divide-y overflow-hidden rounded-2xl border"
          >
            <li v-for="item in filteredScheduled" :key="item.id">
              <router-link
                :to="{ name: 'AcademyTraining', params: { id: item.id } }"
                class="group hover:bg-surface-50 dark:hover:bg-surface-800 flex flex-col gap-4 p-4 transition-colors sm:flex-row sm:items-center"
              >
                <div class="flex min-w-0 flex-1 items-start gap-4">
                  <CourseDateBadge :date="item.date" />
                  <div class="min-w-0 flex-1">
                    <h4
                      class="text-surface-900 group-hover:text-primary-600 dark:text-surface-0 dark:group-hover:text-primary-400 font-semibold"
                    >
                      {{ item.title }}
                    </h4>
                    <p
                      class="text-surface-600 dark:text-surface-300 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
                    >
                      <span class="capitalize">{{ formatWeekday(item.date) }}</span>
                      <span v-if="item.timeFrom" class="inline-flex items-center gap-1.5">
                        <i class="pi pi-clock text-xs"></i>{{ formatTimeRange(item) }}
                      </span>
                      <span class="inline-flex items-center gap-1.5">
                        <i
                          class="pi text-xs"
                          :class="item.type === 'webinar' ? 'pi-video' : 'pi-map-marker'"
                        ></i>
                        {{ locationLabel(item) }}
                      </span>
                    </p>
                    <CourseStateTags :course="item" :showPublic="loggedIn" class="mt-2" />
                  </div>
                </div>
                <div class="flex items-center justify-between gap-4 sm:justify-end">
                  <CourseAvailability :course="item" />
                  <i
                    class="pi pi-chevron-right text-surface-400 group-hover:text-primary-600 text-sm"
                  ></i>
                </div>
              </router-link>
            </li>
          </ul>
          <p
            v-else
            class="border-surface-300 text-surface-600 dark:border-surface-700 dark:text-surface-400 mt-4 rounded-2xl border border-dashed px-6 py-6 text-sm"
          >
            {{
              $t('academy.scheduled.emptyCategory', { category: categoryLabel(selectedCategory) })
            }}
          </p>
        </div>

        <div v-if="onlineCourses.length" class="mt-10">
          <div class="flex items-center gap-3">
            <span
              class="bg-primary-600/10 text-primary-600 dark:text-primary-400 flex h-9 w-9 items-center justify-center rounded-full"
            >
              <i class="pi pi-desktop"></i>
            </span>
            <div>
              <h3 class="text-surface-900 dark:text-surface-0 text-lg font-semibold">
                {{ $t('academy.elearning.title') }}
              </h3>
              <p class="text-surface-600 dark:text-surface-400 text-sm">
                {{ $t('academy.elearning.subtitle') }}
              </p>
            </div>
          </div>

          <div
            v-if="filteredOnline.length"
            class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            <router-link
              v-for="item in filteredOnline"
              :key="item.id"
              :to="{ name: 'AcademyTraining', params: { id: item.id } }"
              class="group border-surface-200 bg-surface-0 hover:border-primary-300 dark:border-surface-700 dark:bg-surface-900 dark:hover:border-primary-500 flex flex-col rounded-2xl border p-5 transition hover:shadow-md"
            >
              <div class="flex items-start gap-4">
                <CourseDateBadge :date="null" />
                <div class="min-w-0 flex-1">
                  <h4
                    class="text-surface-900 group-hover:text-primary-600 dark:text-surface-0 dark:group-hover:text-primary-400 line-clamp-2 leading-6 font-semibold"
                  >
                    {{ item.title }}
                  </h4>
                  <p class="text-surface-600 dark:text-surface-300 mt-1 text-sm">
                    {{ $t('academy.anytime') }}
                  </p>
                </div>
              </div>
              <CourseStateTags
                :course="item"
                :showType="false"
                :showPublic="loggedIn"
                class="mt-4"
              />
              <CourseAvailability :course="item" class="mt-3" />
              <div class="mt-auto pt-4">
                <div
                  class="border-surface-200 dark:border-surface-700 flex justify-end border-t pt-4"
                >
                  <span
                    class="text-primary-600 dark:text-primary-400 inline-flex items-center gap-1 text-sm font-semibold"
                  >
                    {{ $t('academy.actions.view') }} <i class="pi pi-arrow-right text-xs"></i>
                  </span>
                </div>
              </div>
            </router-link>
          </div>
          <p
            v-else
            class="border-surface-300 text-surface-600 dark:border-surface-700 dark:text-surface-400 mt-4 rounded-2xl border border-dashed px-6 py-6 text-sm"
          >
            {{ $t('academy.elearning.empty') }}
          </p>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useRoute } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import Button from 'primevue/button'
  import Badge from 'primevue/badge'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import LoaderForm from '@/components/icons/LoaderForm.vue'
  import CourseDateBadge from '@/components/academy/CourseDateBadge.vue'
  import CourseStateTags from '@/components/academy/CourseStateTags.vue'
  import CourseAvailability from '@/components/academy/CourseAvailability.vue'
  import { useAuthStore, isLoggedIn } from '@/stores/auth'
  import { useCoursesStore } from '@/stores/courses'
  import { usePermissions } from '@/composables/usePermissions'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { Course, CourseCategoryFacet } from '@/types/Course'

  const { t } = useI18n()
  const route = useRoute()
  const authStore = useAuthStore()
  const coursesStore = useCoursesStore()
  const { user } = storeToRefs(authStore)
  const { courses, scheduledCourses, onlineCourses, pendingRequestsCount } =
    storeToRefs(coursesStore)
  const { canCreateTraining } = usePermissions()
  const { formatWeekday, formatTimeRange, categoryLabel } = useCourseFormat()

  const loading = ref(true)
  const selectedCategory = ref<string | null>(null)

  const loggedIn = computed(() => !!user.value || isLoggedIn())

  const upcomingCourses = computed(() => scheduledCourses.value.slice(0, 4))

  const categoryFacets = computed<CourseCategoryFacet[]>(() => {
    const counts = new Map<string, number>()
    for (const item of courses.value) {
      if (!item.category) continue
      counts.set(item.category, (counts.get(item.category) || 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([slug, count]) => ({ slug, count, label: categoryLabel(slug) }))
      .sort((a, b) => a.label.localeCompare(b.label))
  })

  const matchesCategory = (item: Course): boolean => {
    return selectedCategory.value === null || item.category === selectedCategory.value
  }

  const filteredScheduled = computed(() => scheduledCourses.value.filter(matchesCategory))

  const filteredOnline = computed(() => onlineCourses.value.filter(matchesCategory))

  const chipClass = (active: boolean): string => {
    return active
      ? 'bg-primary-600 text-white shadow-sm'
      : 'bg-surface-100 text-surface-700 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-200 dark:hover:bg-surface-700'
  }

  const locationLabel = (item: Course): string => {
    if (item.location) return item.location
    return item.type === 'webinar' ? t('academy.location.webinar') : t('academy.location.unknown')
  }

  const loadCourses = async () => {
    loading.value = !courses.value.length
    await coursesStore.fetchCourses({ page: { size: 250 } })
    loading.value = false
  }

  watch(
    canCreateTraining,
    async (allowed) => {
      if (!allowed) return
      await coursesStore.fetchRequests({ page: { number: 1, size: 10 } })
    },
    { immediate: true }
  )

  onMounted(async () => {
    await loadCourses()
  })
</script>
