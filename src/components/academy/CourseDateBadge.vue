<template>
  <div
    class="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-center"
    :class="
      date
        ? 'bg-primary-600 text-white shadow-sm'
        : 'bg-primary-50 text-primary-600 ring-primary-100 dark:bg-primary-900/30 dark:text-primary-300 dark:ring-primary-800 ring-1 ring-inset'
    "
  >
    <template v-if="date">
      <span class="text-2xl leading-none font-bold">{{ formatDay(date) }}</span>
      <span class="mt-1 text-xs font-semibold tracking-wide uppercase">{{
        formatMonth(date)
      }}</span>
    </template>
    <template v-else>
      <i class="pi pi-desktop text-lg"></i>
      <span class="mt-1 text-xs leading-none font-semibold">{{ $t('academy.anytimeShort') }}</span>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useCourseFormat } from '@/composables/useCourseFormat'

  defineProps<{
    date: string | null
  }>()

  const { formatDay, formatMonth } = useCourseFormat()
</script>
