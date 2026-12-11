<template>
  <RightLayout
    :title="$t('academy.certificates.title')"
    :subtitle="
      canCreateTraining
        ? $t('academy.certificates.subtitleCompany')
        : $t('academy.certificates.subtitle')
    "
  >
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
        :value="certificates"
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
            <i class="pi pi-verified text-surface-400 mb-4 text-5xl"></i>
            <p class="text-surface-600 dark:text-surface-400 mb-2 text-lg font-medium">
              {{ $t('academy.certificates.empty') }}
            </p>
            <p class="text-surface-500 text-sm">
              {{ $t('academy.certificates.emptyDescription') }}
            </p>
          </div>
        </template>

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
          v-if="canCreateTraining"
          field="companyName"
          :header="$t('academy.columns.company')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            {{ data.companyName || '-' }}
          </template>
        </Column>
        <Column
          field="courseTitle"
          :header="$t('academy.columns.training')"
          headerClass="text-xs uppercase"
          style="min-width: 16rem"
        >
          <template #body="{ data }">
            {{ data.courseTitle }}
          </template>
        </Column>
        <Column
          field="certifiedAt"
          :header="$t('academy.columns.issuedAt')"
          headerClass="text-xs uppercase"
          class="whitespace-nowrap"
        >
          <template #body="{ data }">
            {{ formatShortDate(data.certifiedAt) || '-' }}
          </template>
        </Column>
        <Column
          :header="$t('academy.columns.certificate')"
          headerClass="text-xs uppercase"
          bodyClass="text-right"
          style="min-width: 9rem"
        >
          <template #body="{ data }">
            <Button
              size="small"
              outlined
              :loading="downloadingId === data.id"
              @click="downloadCertificate(data)"
            >
              <i v-if="downloadingId !== data.id" class="pi pi-file-pdf mr-1"></i>
              {{ $t('academy.actions.downloadPdf') }}
            </Button>
          </template>
        </Column>
      </DataTable>
    </div>
  </RightLayout>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import DataTable from 'primevue/datatable'
  import type { DataTablePageEvent } from 'primevue/datatable'
  import Column from 'primevue/column'
  import Button from 'primevue/button'
  import RightLayout from '@/layouts/RightLayout.vue'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import { useCoursesStore } from '@/stores/courses'
  import { usePermissions } from '@/composables/usePermissions'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type { CourseRegistration } from '@/types/Course'

  const { t } = useI18n()
  const coursesStore = useCoursesStore()
  const { certificates, certificatesExtra } = storeToRefs(coursesStore)
  const { canCreateTraining } = usePermissions()
  const { formatShortDate } = useCourseFormat()

  const loading = ref(true)
  const downloadingId = ref<string | null>(null)
  const first = ref(0)
  const rows = ref(25)

  const totalRecords = computed(
    () => certificatesExtra.value?.totalCount ?? certificates.value.length
  )

  const loadCertificates = async () => {
    loading.value = true
    await coursesStore.fetchCertificates({
      page: { number: Math.floor(first.value / rows.value) + 1, size: rows.value },
      order: [{ field: 'certifiedAt', dir: 'desc' }],
    })
    loading.value = false
  }

  const onPage = async (event: DataTablePageEvent) => {
    first.value = event.first
    rows.value = event.rows
    await loadCertificates()
  }

  const toFileName = (certificate: CourseRegistration): string => {
    const slug = `${certificate.courseTitle}-${certificate.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    return `${t('academy.certificates.filePrefix')}-${slug}.pdf`
  }

  const downloadCertificate = async (certificate: CourseRegistration) => {
    downloadingId.value = certificate.id
    const blob = await coursesStore.fetchCertificatePdf(certificate.id)
    downloadingId.value = null

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = toFileName(certificate)
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  onMounted(async () => {
    await loadCertificates()
  })
</script>
