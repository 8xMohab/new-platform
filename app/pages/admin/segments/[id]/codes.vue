<script setup lang="ts">
import type {
  AdminSegmentDetail,
  BatchReplacementResult,
  ReplacementCodeResult,
} from '#shared/types/verification-admin'
import { verificationConfig } from '#shared/config/verification'
import { MAX_REPLACEMENT_BATCH_CODES } from '#shared/validation/verification-admin'

definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const segmentId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminSegmentDetail>(
  () => `/api/admin/segments/${encodeURIComponent(segmentId.value)}`,
  { query: { locale } },
)
const { data: segment, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !segment.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 500,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const canManageCodes = computed(() => can('tokens_revoke'))
const canDownloadCodes = computed(() => can('batches_generate_tokens'))

const { exportingSegmentId, downloadError, downloadSegmentCodes } =
  useCodeExport()

const securityCode = ref('')
const securityCodeInput = computed({
  get: () => securityCode.value,
  set: (value: string) => {
    securityCode.value = value.toUpperCase()
  },
})
const replacing = ref(false)
const replaceError = ref<string | null>(null)
const replacement = ref<ReplacementCodeResult | null>(null)

function isWellFormedSecurityCode(code: string): boolean {
  return (
    code.length === verificationConfig.securityCodeLength &&
    [...code].every((character) =>
      verificationConfig.securityCodeAlphabet.includes(character),
    )
  )
}

function submitReplace() {
  if (!segment.value || replacing.value) {
    return
  }

  const code = securityCode.value.trim()

  if (!isWellFormedSecurityCode(code)) {
    replaceError.value = t('segments.codes.errors.invalidSecurityCode')
    return
  }

  replacing.value = true
  replaceError.value = null

  $fetch<ReplacementCodeResult>(
    `/api/admin/segments/${encodeURIComponent(segment.value.id)}/replace-code`,
    { method: 'POST', body: { securityCode: code } },
  )
    .then(async (result) => {
      replacement.value = result
      securityCode.value = ''
      await refresh()
      toast.add({
        title: t('segments.codes.messages.replaced'),
        color: 'success',
        icon: 'i-lucide-circle-check',
      })
    })
    .catch((error) => {
      replaceError.value = getErrorMessage(error, 'errors.validation')
    })
    .finally(() => {
      replacing.value = false
    })
}

const batchFileInput = ref<HTMLInputElement | null>(null)
const batchFile = ref<File | null>(null)
const batchReplacing = ref(false)
const batchError = ref<string | null>(null)
const batchResult = ref<BatchReplacementResult | null>(null)

function onBatchFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  batchFile.value = input.files?.[0] ?? null
  batchError.value = null
}

async function submitBatchReplace() {
  if (!segment.value || batchReplacing.value) {
    return
  }

  if (!batchFile.value) {
    batchError.value = t('segments.codes.batch.fileRequired')
    return
  }

  batchReplacing.value = true
  batchError.value = null

  try {
    const content = await batchFile.value.text()
    const result = await $fetch<BatchReplacementResult>(
      `/api/admin/segments/${encodeURIComponent(segment.value.id)}/replace-codes`,
      { method: 'POST', body: { content } },
    )

    batchResult.value = result
    batchFile.value = null

    if (batchFileInput.value) {
      batchFileInput.value.value = ''
    }

    await refresh()
    toast.add({
      title: t('segments.codes.batch.messages.completed', {
        replaced: result.replaced,
        failed: result.failed,
      }),
      color: result.failed ? 'warning' : 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    batchError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    batchReplacing.value = false
  }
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

function downloadTemplate() {
  const content = [
    `// ${t('segments.codes.batch.templateLine1')}`,
    `// ${t('segments.codes.batch.templateLine2')}`,
    'x-x-x-x-x-x',
    'x-x-x-x-x-x',
    '',
  ].join('\n')

  saveDownload(
    content,
    'replacement-codes-template.txt',
    'text/plain;charset=utf-8',
  )
}

function csvField(value: string | number | null): string {
  const text = value === null ? '' : String(value)

  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function batchErrorLabel(errorCode: string | null): string {
  if (errorCode === 'SEGMENTS_REVOKED_SECURITY_CODE') {
    return t('segments.codes.batch.errors.revokedSecurityCode')
  }

  if (errorCode === 'SEGMENTS_INVALID_SECURITY_CODE') {
    return t('segments.codes.batch.errors.invalidSecurityCode')
  }

  if (errorCode === 'SEGMENTS_NO_RESERVE_CODES') {
    return t('segments.codes.batch.errors.noReserveCodes')
  }

  return errorCode ?? ''
}

function downloadBatchResults() {
  if (!segment.value || !batchResult.value) {
    return
  }

  const header = [
    t('segments.codes.batch.csv.line'),
    t('segments.codes.batch.csv.inputCode'),
    t('segments.codes.batch.csv.status'),
    t('segments.codes.batch.csv.unitNumber'),
    t('segments.codes.batch.csv.reserveSlot'),
    t('segments.codes.batch.csv.replacementCode'),
    t('segments.codes.batch.csv.error'),
  ]

  const rows = batchResult.value.results.map((item) => [
    csvField(item.lineNumber),
    csvField(item.input),
    csvField(
      item.status === 'replaced'
        ? t('segments.codes.batch.csv.replaced')
        : t('segments.codes.batch.csv.failed'),
    ),
    csvField(item.unitNumber),
    csvField(item.codeSlot),
    csvField(item.replacementCode),
    csvField(batchErrorLabel(item.errorCode)),
  ])

  const csv = [header, ...rows].map((row) => row.join(',')).join('\n')
  saveDownload(
    `${csv}\n`,
    `segment-${segment.value.id.slice(0, 8)}-replacement-results.csv`,
    'text/csv;charset=utf-8',
  )
}

function displayUser(
  user: { fullName: string | null; email: string | null } | null,
) {
  return user?.fullName || user?.email || t('segments.codes.unknownUser')
}

useSeoMeta({
  title: () =>
    segment.value?.product
      ? `${segment.value.product.name} · ${t('segments.codes.title')}`
      : t('segments.codes.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !segment" variant="detail" />
  <UContainer v-else-if="segment" class="py-12">
    <UButton
      :to="localePath(`/admin/items/${segment.itemId}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('segments.pages.backToItem') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('segments.pages.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ segment.product?.name }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ segment.product?.brand }}
          ·
          {{ t('segments.codes.segmentLabel', { id: segment.id.slice(0, 8) }) }}
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge
            :color="segment.status ? 'success' : 'error'"
            variant="subtle"
          >
            {{
              segment.status
                ? t('segments.status.active')
                : t('segments.status.invalidated')
            }}
          </UBadge>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          :to="localePath(`/admin/segments/${segment.id}`)"
          color="neutral"
          variant="soft"
          icon="i-lucide-layout-dashboard"
        >
          {{ t('segments.pages.overview') }}
        </UButton>
        <UButton
          v-if="canDownloadCodes"
          color="neutral"
          variant="soft"
          icon="i-lucide-download"
          :loading="exportingSegmentId === segment.id"
          data-testid="segment-download-codes"
          @click="downloadSegmentCodes(segment.id)"
        >
          {{ t('segments.actions.downloadCodes') }}
        </UButton>
      </div>
    </div>

    <UAlert
      v-if="!segment.status"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-shield-off"
      :description="t('segments.codes.inactiveNotice')"
    />

    <UAlert
      v-if="downloadError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="downloadError"
    />

    <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UCard>
        <p class="text-sm text-muted">{{ t('segments.codes.stats.units') }}</p>
        <p class="mt-2 text-2xl font-semibold">{{ n(segment.quantity) }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          {{ t('segments.codes.stats.reserve') }}
        </p>
        <p class="mt-2 text-2xl font-semibold">
          {{ n(segment.reserveQuantity) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          {{ t('segments.codes.stats.available') }}
        </p>
        <p class="mt-2 text-2xl font-semibold text-primary">
          {{ n(segment.reserve.available) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">{{ t('segments.codes.stats.codes') }}</p>
        <p class="mt-2 text-2xl font-semibold">{{ n(segment.codeQuantity) }}</p>
      </UCard>
    </div>

    <UCard class="mt-8" :ui="{ body: 'space-y-5' }">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('segments.codes.replaceTitle') }}
        </h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('segments.codes.replaceDescription') }}
        </p>
      </div>

      <UAlert
        v-if="!canManageCodes"
        color="neutral"
        variant="soft"
        icon="i-lucide-lock"
        :description="t('segments.codes.permissionNotice')"
      />

      <form
        v-else
        class="flex flex-col gap-3 sm:flex-row sm:items-end"
        novalidate
        @submit.prevent="submitReplace"
      >
        <UFormField
          :label="t('segments.codes.securityCode')"
          name="securityCode"
          class="w-full sm:max-w-xs"
        >
          <UInput
            v-model="securityCodeInput"
            dir="ltr"
            maxlength="6"
            autocomplete="off"
            class="w-full font-mono uppercase"
            :placeholder="t('segments.codes.securityCodePlaceholder')"
            :disabled="!segment.status"
            data-testid="replace-security-code"
          />
        </UFormField>
        <UButton
          type="submit"
          icon="i-lucide-key-round"
          :loading="replacing"
          :disabled="!segment.status || segment.reserve.available === 0"
          data-testid="replace-code-submit"
        >
          {{ t('segments.codes.replaceSubmit') }}
        </UButton>
      </form>

      <UAlert
        v-if="replaceError"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :description="replaceError"
      />

      <div
        v-if="replacement"
        class="rounded-lg border border-success/40 bg-success/5 p-4"
        data-testid="replacement-result"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-sm font-semibold text-highlighted">
            {{
              t('segments.codes.resultTitle', { unit: replacement.unitNumber })
            }}
          </p>
          <UBadge color="success" variant="subtle" size="sm">
            {{ t('segments.codes.resultBadge') }}
          </UBadge>
        </div>
        <p class="mt-2 text-sm leading-6 text-muted">
          {{ t('segments.codes.resultDescription') }}
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <code
            class="rounded-md bg-default px-3 py-2 font-mono text-lg font-semibold tracking-widest text-highlighted ring ring-default"
            dir="ltr"
            data-testid="replacement-code"
          >
            {{ replacement.securityCode }}
          </code>
          <span class="text-xs text-muted">
            {{ t('segments.codes.resultSlot', { slot: replacement.codeSlot }) }}
          </span>
        </div>
      </div>
    </UCard>

    <UCard v-if="canManageCodes" class="mt-8" :ui="{ body: 'space-y-5' }">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('segments.codes.batch.title') }}
        </h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('segments.codes.batch.description') }}
        </p>
      </div>

      <div>
        <UButton
          color="neutral"
          variant="soft"
          icon="i-lucide-file-down"
          data-testid="download-replacement-template"
          @click="downloadTemplate"
        >
          {{ t('segments.codes.batch.template') }}
        </UButton>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="submitBatchReplace">
        <UFormField
          :label="t('segments.codes.batch.uploadLabel')"
          name="batchFile"
        >
          <input
            ref="batchFileInput"
            type="file"
            accept=".txt,.csv,text/plain,text/csv"
            class="block w-full cursor-pointer rounded-md border border-default bg-default p-2 text-sm text-default file:me-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-elevated file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-default"
            :disabled="!segment.status || segment.reserve.available === 0"
            data-testid="batch-replacement-file"
            @change="onBatchFileChange"
          />
        </UFormField>
        <p class="text-xs leading-5 text-muted">
          {{
            t('segments.codes.batch.uploadHint', {
              max: MAX_REPLACEMENT_BATCH_CODES,
            })
          }}
        </p>

        <UAlert
          v-if="batchError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="batchError"
        />

        <UButton
          type="submit"
          icon="i-lucide-upload"
          :loading="batchReplacing"
          :disabled="!segment.status || segment.reserve.available === 0"
          data-testid="batch-replacement-submit"
        >
          {{ t('segments.codes.batch.submit') }}
        </UButton>
      </form>

      <div
        v-if="batchResult"
        class="rounded-lg border border-default p-4"
        data-testid="batch-replacement-result"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-semibold text-highlighted">
              {{ t('segments.codes.batch.resultsTitle') }}
            </h3>
            <p class="mt-1 text-sm text-muted">
              {{
                t('segments.codes.batch.summary', {
                  replaced: batchResult.replaced,
                  failed: batchResult.failed,
                  total: batchResult.total,
                })
              }}
            </p>
          </div>
          <UButton
            color="neutral"
            variant="soft"
            icon="i-lucide-download"
            data-testid="download-batch-results"
            @click="downloadBatchResults"
          >
            {{ t('segments.codes.batch.downloadResults') }}
          </UButton>
        </div>

        <ul class="mt-4 max-h-64 space-y-2 overflow-y-auto pe-1">
          <li
            v-for="item in batchResult.results"
            :key="item.lineNumber"
            class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-default px-3 py-2 text-sm"
            data-testid="batch-result-row"
          >
            <span class="min-w-0">
              <span class="text-xs text-muted">
                {{
                  t('segments.codes.batch.lineNumber', {
                    line: item.lineNumber,
                  })
                }}
              </span>
              <code class="ms-2 font-mono text-highlighted" dir="ltr">
                {{ item.input }}
              </code>
            </span>
            <span class="flex flex-wrap items-center gap-2">
              <template v-if="item.status === 'replaced'">
                <UBadge color="success" variant="subtle" size="sm">
                  {{ t('segments.codes.batch.replaced') }}
                </UBadge>
                <span class="text-xs text-muted">
                  {{
                    t('segments.codes.batch.unit', { unit: item.unitNumber })
                  }}
                </span>
                <code
                  class="font-mono font-semibold tracking-wider text-highlighted"
                  dir="ltr"
                >
                  {{ item.replacementCode }}
                </code>
              </template>
              <template v-else>
                <UBadge color="error" variant="subtle" size="sm">
                  {{ t('segments.codes.batch.failed') }}
                </UBadge>
                <span class="text-xs text-muted">
                  {{ batchErrorLabel(item.errorCode) }}
                </span>
              </template>
            </span>
          </li>
        </ul>
      </div>
    </UCard>

    <section class="mt-8" aria-labelledby="segment-assignments-heading">
      <h2 id="segment-assignments-heading" class="text-xl font-semibold">
        {{ t('segments.codes.assignmentsTitle') }}
      </h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ t('segments.codes.assignmentsDescription') }}
      </p>

      <div
        v-if="segment.assignments.length === 0"
        class="mt-4 rounded-lg border border-dashed border-default px-6 py-10 text-center"
      >
        <p class="font-medium">{{ t('segments.codes.emptyAssignments') }}</p>
        <p class="mt-1 text-sm text-muted">
          {{ t('segments.codes.emptyAssignmentsDescription') }}
        </p>
      </div>

      <ul v-else class="mt-4 space-y-3">
        <li
          v-for="assignment in segment.assignments"
          :key="assignment.id"
          class="rounded-lg bg-default p-4 ring ring-default"
          data-testid="code-assignment"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-semibold">
                  {{
                    t('segments.codes.assignmentUnit', {
                      unit: assignment.unitNumber,
                    })
                  }}
                </span>
                <UBadge
                  :color="
                    assignment.status === 'active' ? 'success' : 'neutral'
                  "
                  variant="subtle"
                  size="sm"
                >
                  {{
                    assignment.status === 'active'
                      ? t('segments.codes.assignmentStatus.active')
                      : t('segments.codes.assignmentStatus.revoked')
                  }}
                </UBadge>
              </div>
              <p class="mt-1 text-sm text-muted">
                {{
                  t('segments.codes.assignmentSlot', {
                    slot: assignment.codeSlot,
                  })
                }}
              </p>
            </div>
            <p class="text-xs text-muted">
              {{
                t('segments.codes.assignmentCreated', {
                  date: d(new Date(assignment.createdAt), 'short'),
                })
              }}
            </p>
          </div>

          <dl class="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-2">
            <div>
              <dt>{{ t('segments.codes.assignmentCreatedBy') }}</dt>
              <dd class="mt-0.5 font-medium text-default">
                {{ displayUser(assignment.createdBy) }}
              </dd>
            </div>
            <div v-if="assignment.revokedAt">
              <dt>{{ t('segments.codes.assignmentRevoked') }}</dt>
              <dd class="mt-0.5 font-medium text-default">
                {{ d(new Date(assignment.revokedAt), 'short') }}
                · {{ displayUser(assignment.revokedBy) }}
              </dd>
            </div>
          </dl>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
