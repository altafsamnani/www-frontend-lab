<template>
  <Dialog
    :visible="visible"
    modal
    :header="title"
    :style="{ width: '520px' }"
    :breakpoints="{ '640px': '94vw' }"
    @update:visible="emit('update:visible', $event)"
  >
    <vee-form class="flex flex-col gap-6" :validation-schema="validationSchema" @submit="onSubmit">
      <div class="bg-surface-100 dark:bg-surface-800 flex items-start gap-4 rounded-lg p-4">
        <CourseDateBadge :date="course.type === 'online' ? null : course.date" />
        <div class="min-w-0">
          <p class="text-surface-900 dark:text-surface-0 font-semibold">{{ course.title }}</p>
          <p class="text-surface-600 dark:text-surface-300 mt-1 text-sm">
            <template v-if="course.type === 'online'">{{ $t('academy.anytime') }}</template>
            <template v-else
              >{{ formatLongDate(course.date) }} {{ formatTimeRange(course) }}</template
            >
          </p>
          <p
            v-if="participantName"
            class="text-surface-900 dark:text-surface-0 mt-2 text-sm font-medium"
          >
            <i class="pi pi-user mr-1 text-xs"></i>{{ participantName }}
          </p>
        </div>
      </div>

      <div
        v-if="waitlistMode"
        class="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20"
      >
        <div class="flex items-start gap-3">
          <i class="pi pi-hourglass mt-0.5 text-lg text-orange-600 dark:text-orange-400"></i>
          <div class="text-sm text-orange-800 dark:text-orange-200">
            <p>
              {{
                participantName
                  ? $t('academy.waitlist.colleagueDialogInfo', { name: participantName })
                  : $t('academy.waitlist.dialogInfo')
              }}
            </p>
            <p class="mt-1 font-medium">
              {{
                $t('academy.waitlist.count', { count: course.waitlistCount }, course.waitlistCount)
              }}
            </p>
          </div>
        </div>
      </div>

      <div
        v-else-if="requestMode"
        class="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20"
      >
        <div class="flex items-start gap-3">
          <i class="pi pi-info-circle mt-0.5 text-lg text-blue-600 dark:text-blue-400"></i>
          <div class="text-sm text-blue-800 dark:text-blue-200">
            <p>{{ $t('academy.request.dialogInfo') }}</p>
            <p v-if="courseFull" class="mt-1 font-medium">
              {{ $t('academy.waitlist.requestFullNote') }}
            </p>
          </div>
        </div>
      </div>

      <div v-if="course.kits.length" class="flex flex-col gap-2">
        <label for="courseKitId" class="text-surface-900 dark:text-surface-0 font-medium">
          {{ $t('academy.form.kit') }}
        </label>
        <vee-field name="courseKitId" v-slot="{ value, setValue }">
          <Select
            :model-value="value"
            @update:model-value="setValue"
            inputId="courseKitId"
            :options="course.kits"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('academy.form.kitPlaceholder')"
            showClear
            class="w-full"
          >
            <template #option="{ option }">
              <div class="flex flex-col">
                <span>{{ option.label }}</span>
                <span
                  v-if="option.description"
                  class="text-surface-500 dark:text-surface-400 text-xs"
                >
                  {{ option.description }}
                </span>
              </div>
            </template>
          </Select>
        </vee-field>
        <ErrorMessage class="error text-sm text-red-500" name="courseKitId" />
      </div>

      <div class="flex flex-col gap-2">
        <label for="comments" class="text-surface-900 dark:text-surface-0 font-medium">
          {{ $t('academy.form.comments') }}
        </label>
        <vee-field
          as="Textarea"
          name="comments"
          id="comments"
          rows="3"
          class="w-full"
          maxlength="500"
          :placeholder="$t('academy.form.commentsPlaceholder')"
        />
        <ErrorMessage class="error text-sm text-red-500" name="comments" />
      </div>

      <div class="flex justify-end gap-2">
        <SecondaryButton
          type="button"
          :disabled="submitting"
          @click="emit('update:visible', false)"
        >
          {{ $t('common.cancel') }}
        </SecondaryButton>
        <Button type="submit" :loading="submitting" :disabled="submitting">
          <i
            v-if="!submitting"
            class="pi mr-2"
            :class="waitlistMode ? 'pi-hourglass' : 'pi-check'"
          ></i>
          {{ submitLabel }}
        </Button>
      </div>
    </vee-form>
  </Dialog>
</template>

<script setup lang="ts">
  import { computed, reactive } from 'vue'
  import { useI18n } from 'vue-i18n'
  import Dialog from 'primevue/dialog'
  import Button from 'primevue/button'
  import Select from 'primevue/select'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import CourseDateBadge from '@/components/academy/CourseDateBadge.vue'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { Course, CourseRegistrationForm } from '@/types/Course'

  const props = withDefaults(
    defineProps<{
      visible: boolean
      course: Course
      participantName?: string | null
      requestMode?: boolean
      waitlistMode?: boolean
      submitting?: boolean
    }>(),
    {
      participantName: null,
      requestMode: false,
      waitlistMode: false,
      submitting: false,
    }
  )

  const emit = defineEmits<{
    (event: 'update:visible', value: boolean): void
    (event: 'submit', form: CourseRegistrationForm): void
  }>()

  const { t } = useI18n()
  const { formatLongDate, formatTimeRange, isCourseFull } = useCourseFormat()

  const validationSchema = reactive({
    comments: 'max:500',
  })

  const courseFull = computed(() => isCourseFull(props.course))

  const title = computed(() => {
    if (props.waitlistMode) {
      return props.participantName
        ? t('academy.waitlist.colleagueDialogTitle')
        : t('academy.waitlist.dialogTitle')
    }
    if (props.requestMode) return t('academy.request.dialogTitle')
    if (props.participantName) return t('academy.colleagues.registerTitle')
    return t('academy.register.dialogTitle')
  })

  const submitLabel = computed(() => {
    if (props.waitlistMode) return t('academy.waitlist.confirmJoin')
    if (props.requestMode) return t('academy.actions.sendRequest')
    return t('academy.actions.confirmRegister')
  })

  const onSubmit = (values: CourseRegistrationForm) => {
    emit('submit', values)
  }
</script>
