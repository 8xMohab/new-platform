<script setup lang="ts">
import type { AdminExportQuery } from '~/types/admin-resource'

const props = withDefaults(
  defineProps<{
    filteredUrl: string
    allUrl: string
    filteredQuery?: AdminExportQuery
    allQuery?: AdminExportQuery
    disabled?: boolean
  }>(),
  {
    filteredQuery: () => ({}),
    allQuery: () => ({}),
    disabled: false,
  },
)

const emit = defineEmits<{
  exported: [scope: 'filtered' | 'all']
}>()

const { t } = useI18n()
const { exportingKey, exportError, downloadSpreadsheet } = useAdminExport()

async function exportFiltered() {
  const exported = await downloadSpreadsheet(
    'filtered',
    props.filteredUrl,
    props.filteredQuery,
  )

  if (exported) {
    emit('exported', 'filtered')
  }
}

async function exportAll() {
  const exported = await downloadSpreadsheet(
    'all',
    props.allUrl,
    props.allQuery,
  )

  if (exported) {
    emit('exported', 'all')
  }
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <UButton
        color="neutral"
        variant="soft"
        icon="i-lucide-file-spreadsheet"
        :loading="exportingKey === 'filtered'"
        :disabled="disabled || exportingKey !== null"
        :aria-label="t('adminResources.export.filteredAria')"
        data-testid="export-filtered"
        @click="exportFiltered"
      >
        {{ t('adminResources.export.filtered') }}
      </UButton>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-file-spreadsheet"
        :loading="exportingKey === 'all'"
        :disabled="disabled || exportingKey !== null"
        :aria-label="t('adminResources.export.allAria')"
        data-testid="export-all"
        @click="exportAll"
      >
        {{ t('adminResources.export.all') }}
      </UButton>
    </div>

    <UAlert
      v-if="exportError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('adminResources.export.errorTitle')"
      :description="exportError"
    />
  </div>
</template>
