<template>
  <Dialog
    :visible="visible"
    modal
    :header="$t('academy.requests.rejectTitle')"
    :style="{ width: '480px' }"
    :breakpoints="{ '640px': '94vw' }"
    @update:visible="emit('update:visible', $event)"
  >
    <vee-form class="flex flex-col gap-6" :validation-schema="validationSchema" @submit="onSubmit">
      <p class="text-surface-700 dark:text-surface-300">
        {{ $t('academy.requests.rejectMessage') }}
      </p>

      <div class="bg-surface-100 dark:bg-surface-800 rounded-lg p-4">
        <p class="text-surface-900 dark:text-surface-0 font-semibold">{{ participantName }}</p>
        <p v-if="participantEmail" class="text-surface-500 text-sm">{{ participantEmail }}</p>
        <p class="text-surface-700 dark:text-surface-300 mt-2 text-sm">{{ courseTitle }}</p>
      </div>

      <div class="flex flex-col gap-2">
        <label for="reason" class="text-surface-900 dark:text-surface-0 font-medium">
          {{ $t('academy.requests.reason') }}
        </label>
        <vee-field
          as="Textarea"
          name="reason"
          id="reason"
          rows="3"
          class="w-full"
          maxlength="500"
          :placeholder="$t('academy.requests.reasonPlaceholder')"
        />
        <ErrorMessage class="error text-sm text-red-500" name="reason" />
      </div>

      <div class="flex justify-end gap-2">
        <SecondaryButton
          type="button"
          :disabled="submitting"
          @click="emit('update:visible', false)"
        >
          {{ $t('common.cancel') }}
        </SecondaryButton>
        <Button type="submit" severity="danger" :loading="submitting" :disabled="submitting">
          <i v-if="!submitting" class="pi pi-times mr-2"></i>
          {{ $t('academy.actions.reject') }}
        </Button>
      </div>
    </vee-form>
  </Dialog>
</template>

<script setup lang="ts">
  import { reactive } from 'vue'
  import Dialog from 'primevue/dialog'
  import Button from 'primevue/button'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import type { CourseRejectForm } from '@/types/Course'

  withDefaults(
    defineProps<{
      visible: boolean
      participantName: string
      participantEmail?: string | null
      courseTitle: string
      submitting?: boolean
    }>(),
    {
      participantEmail: null,
      submitting: false,
    }
  )

  const emit = defineEmits<{
    (event: 'update:visible', value: boolean): void
    (event: 'submit', form: CourseRejectForm): void
  }>()

  const validationSchema = reactive({
    reason: 'max:500',
  })

  const onSubmit = (values: CourseRejectForm) => {
    emit('submit', values)
  }
</script>
