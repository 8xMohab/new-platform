<script setup lang="ts">
import type { BulkOperationResult, BulkProcessType } from '#shared/types/bulk'
import { MAX_BULK_OPERATION_LINES } from '#shared/validation/verification-admin'

const props = defineProps<{
  title: string
  description: string
  actions: BulkProcessType[]
  testId: string
}>()

const emit = defineEmits<{
  completed: [result: BulkOperationResult]
}>()

const { t } = useI18n()
const toast = useToast()
const getErrorMessage = useApiError()

const fileInput = ref<HTMLInputElement | null>(null)
const file = ref<File | null>(null)
const submitting = ref(false)
const error = ref<string | null>(null)
const result = ref<BulkOperationResult | null>(null)

type TemplateColumn = 'processType' | 'reason' | 'notes' | 'units' | 'segmentId'

const templateColumns: Record<BulkProcessType, TemplateColumn[]> = {
  replace: ['processType', 'units', 'segmentId'],
  remove_replacement: ['processType', 'units', 'segmentId'],
  invalidate: ['processType', 'reason', 'notes', 'units', 'segmentId'],
  delete_invalidation: ['processType', 'units', 'segmentId'],
  revoke_claim: ['processType', 'reason', 'units', 'segmentId'],
  unrevoke_claim: ['processType', 'units', 'segmentId'],
}

const templateScopes: Record<
  BulkProcessType,
  'segments' | 'invalidations' | 'claims'
> = {
  replace: 'segments',
  remove_replacement: 'segments',
  invalidate: 'invalidations',
  delete_invalidation: 'invalidations',
  revoke_claim: 'claims',
  unrevoke_claim: 'claims',
}

function columnExplanation(
  action: BulkProcessType,
  column: TemplateColumn,
): string {
  if (column === 'processType') {
    return t(`bulk.template.columns.processType.${templateScopes[action]}`)
  }

  if (column === 'reason') {
    return t(`bulk.template.columns.reason.${action}`)
  }

  if (column === 'notes') {
    return t(`bulk.template.columns.notes.${action}`)
  }

  if (column === 'units') {
    return t('bulk.template.columns.units')
  }

  return t('bulk.template.columns.segmentId')
}

function templateFor(action: BulkProcessType): string {
  const columns = templateColumns[action]
  const explanations = columns.map((column, index) => {
    const explanation = columnExplanation(action, column)

    return index === 0 ? `# ${explanation}` : explanation
  })

  return `${columns.join(',')}\n${explanations.map(csvField).join(',')}\n`
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  file.value = input.files?.[0] ?? null
  error.value = null
}

function saveDownload(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

function downloadTemplate(action: BulkProcessType) {
  saveDownload(
    templateFor(action),
    `${props.testId}-${action}-template.csv`,
    'text/csv;charset=utf-8',
  )
}

function csvField(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value)

  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function errorLabel(errorCode: string | null): string {
  if (!errorCode) {
    return ''
  }

  return getErrorMessage(
    { data: { data: { code: errorCode } } },
    'errors.validation',
  )
}

function statusLabel(status: 'success' | 'partial' | 'failed'): string {
  return t(`bulk.status.${status}`)
}

function statusColor(
  status: 'success' | 'partial' | 'failed',
): 'success' | 'warning' | 'error' {
  if (status === 'success') {
    return 'success'
  }

  return status === 'partial' ? 'warning' : 'error'
}

async function submit() {
  if (submitting.value) {
    return
  }

  if (!file.value) {
    error.value = t('bulk.fileRequired')
    return
  }

  submitting.value = true
  error.value = null

  try {
    const content = await file.value.text()
    const response = await $fetch<BulkOperationResult>('/api/admin/bulk', {
      method: 'POST',
      body: { content },
    })

    result.value = response
    file.value = null

    if (fileInput.value) {
      fileInput.value.value = ''
    }

    emit('completed', response)
    toast.add({
      title: t('bulk.messages.completed', {
        succeeded: response.succeeded,
        failed: response.failed,
      }),
      color: response.failed ? 'warning' : 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (submitError) {
    error.value = getErrorMessage(submitError, 'errors.validation')
  } finally {
    submitting.value = false
  }
}

function downloadResults() {
  if (!result.value) {
    return
  }

  const header = [
    t('bulk.csv.line'),
    t('bulk.csv.input'),
    t('bulk.csv.processType'),
    t('bulk.csv.status'),
    t('bulk.csv.resourceId'),
    t('bulk.csv.outputCode'),
    t('bulk.csv.points'),
    t('bulk.csv.succeededCount'),
    t('bulk.csv.skippedCount'),
    t('bulk.csv.error'),
  ]

  const rows = result.value.results.map((item) => [
    csvField(item.lineNumber),
    csvField(item.input),
    csvField(item.processType),
    csvField(statusLabel(item.status)),
    csvField(item.resourceId),
    csvField(item.outputCode),
    csvField(item.points),
    csvField(item.succeededCount),
    csvField(item.skippedCount),
    csvField(errorLabel(item.errorCode)),
  ])

  const csv = [header, ...rows].map((row) => row.join(',')).join('\n')

  saveDownload(
    `${csv}\n`,
    `${props.testId}-results.csv`,
    'text/csv;charset=utf-8',
  )
}
</script>

<template>
  <UCard :ui="{ body: 'space-y-5' }" :data-testid="testId">
    <div>
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ description }}
      </p>
    </div>

    <div>
      <p class="text-sm font-medium">{{ t('bulk.template.heading') }}</p>
      <div class="mt-2 flex flex-wrap gap-2">
        <UButton
          v-for="action in actions"
          :key="action"
          color="neutral"
          variant="soft"
          icon="i-lucide-file-down"
          :data-testid="`${testId}-template-${action}`"
          @click="downloadTemplate(action)"
        >
          {{ t(`bulk.processes.${action}`) }}
        </UButton>
      </div>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="submit">
      <UFormField :label="t('bulk.uploadLabel')" name="bulkFile">
        <input
          ref="fileInput"
          type="file"
          accept=".csv,text/csv"
          class="block w-full cursor-pointer rounded-md border border-default bg-default p-2 text-sm text-default file:me-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-elevated file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-default"
          :data-testid="`${testId}-file`"
          @change="onFileChange"
        />
      </UFormField>
      <p class="text-xs leading-5 text-muted">
        {{ t('bulk.uploadHint', { max: MAX_BULK_OPERATION_LINES }) }}
      </p>

      <UAlert
        v-if="error"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :description="error"
      />

      <UButton
        type="submit"
        icon="i-lucide-upload"
        :loading="submitting"
        :data-testid="`${testId}-submit`"
      >
        {{ t('bulk.submit') }}
      </UButton>
    </form>

    <div
      v-if="result"
      class="rounded-lg border border-default p-4"
      :data-testid="`${testId}-result`"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-sm font-semibold text-highlighted">
            {{ t('bulk.resultsTitle') }}
          </h3>
          <p class="mt-1 text-sm text-muted">
            {{
              t('bulk.summary', {
                succeeded: result.succeeded,
                failed: result.failed,
                total: result.total,
              })
            }}
          </p>
        </div>
        <UButton
          color="neutral"
          variant="soft"
          icon="i-lucide-download"
          :data-testid="`${testId}-download-results`"
          @click="downloadResults"
        >
          {{ t('bulk.downloadResults') }}
        </UButton>
      </div>

      <ul class="mt-4 max-h-72 space-y-2 overflow-y-auto pe-1">
        <li
          v-for="(item, index) in result.results"
          :key="`${item.lineNumber}-${index}`"
          class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-default px-3 py-2 text-sm"
        >
          <span class="min-w-0">
            <span class="text-xs text-muted">
              {{ t('bulk.lineNumber', { line: item.lineNumber }) }}
            </span>
            <UBadge
              v-if="item.processType"
              color="neutral"
              variant="subtle"
              size="sm"
              class="ms-2"
            >
              {{ t(`bulk.processes.${item.processType}`) }}
            </UBadge>
            <code class="ms-2 break-all font-mono text-xs text-highlighted">
              {{ item.input }}
            </code>
          </span>
          <span class="flex flex-wrap items-center gap-2">
            <UBadge
              :color="statusColor(item.status)"
              variant="subtle"
              size="sm"
            >
              {{ statusLabel(item.status) }}
            </UBadge>
            <span v-if="item.resourceId" class="font-mono text-xs text-muted">
              {{ item.resourceId.slice(0, 8) }}
            </span>
            <code
              v-if="item.outputCode"
              class="font-mono text-xs font-semibold text-highlighted"
              dir="ltr"
            >
              {{ item.outputCode }}
            </code>
            <span v-if="item.points !== null" class="text-xs text-muted">
              {{ t('bulk.pointsResult', { points: item.points }) }}
            </span>
            <span
              v-if="item.succeededCount !== null"
              class="text-xs text-muted"
            >
              {{
                t('bulk.countsResult', {
                  succeeded: item.succeededCount,
                  skipped: item.skippedCount ?? 0,
                })
              }}
            </span>
            <span v-if="item.errorCode" class="text-xs text-error">
              {{ errorLabel(item.errorCode) }}
            </span>
          </span>
        </li>
      </ul>
    </div>
  </UCard>
</template>
