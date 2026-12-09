<template>
  <RightLayout :title="$t('academy.requests.title')" :subtitle="$t('academy.requests.subtitle')">
    <template #actions>
      <router-link :to="{ name: 'Academy' }">
        <SecondaryButton type="button" size="small">
          <i class="pi pi-arrow-left mr-2"></i>
          {{ $t('academy.actions.backToOverview') }}
        </SecondaryButton>
      </router-link>
    </template>

    <div class="my-4 w-full">
      <DataTable
        :value="requests"
        :loading="loading"
        size="small"
        lazy
        scrollable
        dataKey="id"
        :paginator="totalRecords > rows"
        :first="first"
        :rows="rows"
        :totalRecords="totalRecords"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        :currentPageReportTemplate="
          $t('common.paginatorTemplate', {
            first: '{first}',
            last: '{last}',
            total: '{totalRecords}',
          })
        "
        :rowsPerPageOptions="[10, 25, 50]"
        class="p-datatable-sm"
        @page="onPage($event)"
      >
        <template #empty>
          <div class="py-12 text-center">
            <i class="pi pi-inbox text-surface-400 mb-4 text-5xl"></i>
            <p class="text-surface-600 dark:text-surface-400 mb-2 text-lg font-medium">
              {{ $t('academy.requests.empty') }}
            </p>
            <p class="text-surface-500 text-sm">{{ $t('academy.requests.emptyDescription') }}</p>
          </div>
        </template>

        <Column
          field="courseTitle"
          :header="$t('academy.columns.training')"
          headerClass="text-xs uppercase"
          style="min-width: 16rem"
        >
          <template #body="{ data }">
            <router-link
              :to="{ name: 'AcademyTraining', params: { id: data.courseId } }"
              class="text-primary font-semibold hover:underline"
            >
              {{ data.courseTitle }}
            </router-link>
          </template>
        </Column>
        <Column
          field="courseDate"
          :header="$t('academy.columns.date')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            {{ data.courseDate ? formatShortDate(data.courseDate) : $t('academy.tags.elearning') }}
          </template>
        </Column>
        <Column
          field="name"
          :header="$t('academy.columns.participant')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            <span class="font-semibold">{{ data.name }}</span>
          </template>
        </Column>
        <Column
          field="email"
          :header="$t('academy.columns.email')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            <a :href="`mailto:${data.email}`" class="text-primary hover:underline">{{
              data.email
            }}</a>
          </template>
        </Column>
        <Column
          field="registeredAt"
          :header="$t('academy.columns.requestedAt')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            {{ formatDateTime(data.registeredAt) || '-' }}
          </template>
        </Column>
        <Column
          field="kitName"
          :header="$t('academy.columns.kit')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            {{ data.kitName || '-' }}
          </template>
        </Column>
        <Column
          field="comments"
          :header="$t('academy.columns.comment')"
          headerClass="text-xs uppercase"
          style="min-width: 12rem"
        >
          <template #body="{ data }">
            {{ data.comments || '-' }}
          </template>
        </Column>
        <Column
          :header="$t('common.actions')"
          headerClass="text-xs uppercase"
          bodyClass="text-center"
          style="min-width: 8rem"
        >
          <template #body="{ data }">
            <div class="flex justify-center gap-2">
              <Button
                icon="pi pi-check"
                rounded
                size="small"
                severity="success"
                :aria-label="$t('academy.actions.approve')"
                v-tooltip.top="$t('academy.actions.approve')"
                @click="confirmApprove(data)"
              />
              <Button
                icon="pi pi-times"
                rounded
                size="small"
                severity="secondary"
                :aria-label="$t('academy.actions.reject')"
                v-tooltip.top="$t('academy.actions.reject')"
                @click="confirmReject(data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog
      v-model:visible="showApproveDialog"
      modal
      :header="$t('academy.requests.approveTitle')"
      :style="{ width: '500px' }"
      :breakpoints="{ '640px': '94vw' }"
    >
      <div class="flex flex-col gap-4">
        <div class="bg-surface-100 dark:bg-surface-800 rounded-lg p-4">
          <p class="text-surface-900 dark:text-surface-0 font-semibold">
            {{ selectedRequest?.name }}
          </p>
          <p class="text-surface-500 text-sm">{{ selectedRequest?.email }}</p>
          <p class="text-surface-700 dark:text-surface-300 mt-2 text-sm">
            {{ selectedRequest?.courseTitle }}
          </p>
        </div>
        <div
          class="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20"
        >
          <div class="flex items-start gap-3">
            <i class="pi pi-info-circle mt-0.5 text-lg text-blue-600 dark:text-blue-400"></i>
            <p class="text-sm text-blue-800 dark:text-blue-200">
              {{ $t('academy.requests.approveMessage') }}
            </p>
          </div>
        </div>
      </div>
      <template #footer>
        <SecondaryButton type="button" :disabled="submitting" @click="showApproveDialog = false">
          {{ $t('common.cancel') }}
        </SecondaryButton>
        <Button
          severity="success"
          :loading="submitting"
          :disabled="submitting"
          @click="handleApprove"
        >
          <i v-if="!submitting" class="pi pi-check mr-2"></i>
          {{ $t('academy.actions.approve') }}
        </Button>
      </template>
    </Dialog>

    <CourseRejectDialog
      v-model:visible="showRejectDialog"
      :participantName="selectedRequest?.name || ''"
      :participantEmail="selectedRequest?.email"
      :courseTitle="selectedRequest?.courseTitle || ''"
      :submitting="submitting"
      @submit="handleReject"
    />
  </RightLayout>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useRouter } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import DataTable from 'primevue/datatable'
  import type { DataTablePageEvent } from 'primevue/datatable'
  import Column from 'primevue/column'
  import Button from 'primevue/button'
  import Dialog from 'primevue/dialog'
  import RightLayout from '@/layouts/RightLayout.vue'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import CourseRejectDialog from '@/components/academy/CourseRejectDialog.vue'
  import { useAuthStore } from '@/stores/auth'
  import { useCoursesStore } from '@/stores/courses'
  import { useNotifyStore, NotificationType } from '@/stores/notify'
  import { usePermissions } from '@/composables/usePermissions'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type {
    CourseMutationResult,
    CourseRegistration,
    CourseRejectForm,
    CourseRequestTarget,
  } from '@/types/Course'

  const { t } = useI18n()
  const router = useRouter()
  const authStore = useAuthStore()
  const coursesStore = useCoursesStore()
  const notifyStore = useNotifyStore()
  const { user } = storeToRefs(authStore)
  const { requests, requestsExtra } = storeToRefs(coursesStore)
  const { canCreateTraining } = usePermissions()
  const { formatShortDate, formatDateTime } = useCourseFormat()

  const loading = ref(true)
  const submitting = ref(false)
  const first = ref(0)
  const rows = ref(25)
  const showApproveDialog = ref(false)
  const showRejectDialog = ref(false)
  const selectedRequest = ref<CourseRequestTarget | null>(null)

  const totalRecords = computed(() => requestsExtra.value?.totalCount ?? requests.value.length)

  const loadRequests = async () => {
    loading.value = true
    await coursesStore.fetchRequests({
      page: { number: Math.floor(first.value / rows.value) + 1, size: rows.value },
    })
    loading.value = false
  }

  const onPage = async (event: DataTablePageEvent) => {
    first.value = event.first
    rows.value = event.rows
    await loadRequests()
  }

  const toTarget = (request: CourseRegistration): CourseRequestTarget => ({
    id: Number(request.id),
    name: request.name,
    email: request.email,
    courseTitle: request.courseTitle,
  })

  const confirmApprove = (request: CourseRegistration) => {
    selectedRequest.value = toTarget(request)
    showApproveDialog.value = true
  }

  const confirmReject = (request: CourseRegistration) => {
    selectedRequest.value = toTarget(request)
    showRejectDialog.value = true
  }

  const isRejected = (result: CourseMutationResult): boolean => {
    if (!result.reason) return false
    notifyStore.notify(
      result.message || t('academy.messages.actionFailed'),
      NotificationType.Warning
    )
    return true
  }

  const handleApprove = async () => {
    const target = selectedRequest.value
    if (!target) return

    submitting.value = true
    const result = await coursesStore.approveRequest(target.id)
    submitting.value = false
    showApproveDialog.value = false
    await loadRequests()
    if (isRejected(result)) return
    notifyStore.notify(
      t('academy.messages.requestApproved', { name: target.name }),
      NotificationType.Success
    )
  }

  const handleReject = async (form: CourseRejectForm) => {
    const target = selectedRequest.value
    if (!target) return

    submitting.value = true
    const result = await coursesStore.rejectRequest(target.id, { reason: form.reason || null })
    submitting.value = false
    showRejectDialog.value = false
    await loadRequests()
    if (isRejected(result)) return
    notifyStore.notify(
      t('academy.messages.requestRejected', { name: target.name }),
      NotificationType.Success
    )
  }

  watch(
    user,
    async (current) => {
      if (!current) return
      if (!canCreateTraining.value) {
        notifyStore.notify(t('academy.requests.forbidden'), NotificationType.Warning)
        router.replace({ name: 'Academy' })
        return
      }
      await loadRequests()
    },
    { immediate: true }
  )
</script>
