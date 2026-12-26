<script setup lang="ts">
import type {
  AdminCodeAssignment,
  AdminSegmentDetail,
  ReplacementCodeResult,
} from '#shared/types/verification-admin'
import { verificationConfig } from '#shared/config/verification'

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
const deletingAssignmentId = ref<string | null>(null)
const deletingBatchId = ref<string | null>(null)
const deleteError = ref<string | null>(null)

async function deleteAssignment(assignment: AdminCodeAssignment) {
  if (!segment.value || deletingAssignmentId.value) {
    return
  }

  deletingAssignmentId.value = assignment.id
  deleteError.value = null

  try {
    await $fetch(
      `/api/admin/segments/${encodeURIComponent(segment.value.id)}/replacements/${encodeURIComponent(assignment.id)}`,
      { method: 'DELETE' },
    )
    await refresh()
    toast.add({
      title: t('segments.codes.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deleteError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    deletingAssignmentId.value = null
  }
}

async function deleteBatch(batchId: string) {
  if (!segment.value || deletingBatchId.value) {
    return
  }

  deletingBatchId.value = batchId
  deleteError.value = null

  try {
    const result = await $fetch<{ deleted: number }>(
      `/api/admin/segments/${encodeURIComponent(segment.value.id)}/replacement-batches/${encodeURIComponent(batchId)}`,
      { method: 'DELETE' },
    )
    await refresh()
    toast.add({
      title: t('segments.codes.messages.batchDeleted', {
        deleted: result.deleted,
      }),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deleteError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    deletingBatchId.value = null
  }
}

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
          {{ t('segments.codes.batchHistory.title') }}
        </h2>
        <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
          {{ t('segments.codes.batchHistory.description') }}
        </p>
      </div>

      <UAlert
        v-if="deleteError"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :description="deleteError"
      />

      <div
        v-if="!segment.replacementBatches.length"
        class="rounded-lg border border-dashed border-default px-4 py-8 text-center text-sm text-muted"
      >
        {{ t('segments.codes.batchHistory.empty') }}
      </div>

      <ul v-else class="space-y-3">
        <li
          v-for="batch in segment.replacementBatches"
          :key="batch.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-default p-4 ring ring-default"
          data-testid="replacement-batch"
        >
          <div class="min-w-0">
            <p class="font-mono text-xs text-highlighted" dir="ltr">
              {{ batch.id }}
            </p>
            <p class="mt-1 text-xs text-muted">
              {{
                t('segments.codes.batchHistory.meta', {
                  date: d(new Date(batch.createdAt), 'short'),
                  user: displayUser(batch.createdBy),
                  count: batch.assignmentCount,
                  active: batch.activeCount,
                })
              }}
            </p>
          </div>
          <UButton
            size="sm"
            color="error"
            variant="soft"
            icon="i-lucide-trash-2"
            :loading="deletingBatchId === batch.id"
            :disabled="Boolean(deletingBatchId)"
            data-testid="replacement-batch-delete"
            @click="deleteBatch(batch.id)"
          >
            {{ t('segments.codes.batchHistory.delete') }}
          </UButton>
        </li>
      </ul>

      <div class="border-t border-default pt-5">
        <AdminBulkOperation
          :title="t('segments.codes.bulk.title')"
          :description="t('segments.codes.bulk.description')"
          :actions="['replace', 'remove_replacement']"
          test-id="segment-bulk"
          @completed="() => refresh()"
        />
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
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-xs text-muted">
                {{
                  t('segments.codes.assignmentCreated', {
                    date: d(new Date(assignment.createdAt), 'short'),
                  })
                }}
              </p>
              <UButton
                v-if="canManageCodes && assignment.status === 'active'"
                size="xs"
                color="error"
                variant="soft"
                icon="i-lucide-trash-2"
                :loading="deletingAssignmentId === assignment.id"
                :disabled="Boolean(deletingAssignmentId)"
                data-testid="replacement-delete"
                @click="deleteAssignment(assignment)"
              >
                {{ t('segments.codes.assignmentDelete') }}
              </UButton>
            </div>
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
            <div v-if="assignment.replacementBatchId">
              <dt>{{ t('segments.codes.batchHistory.operation') }}</dt>
              <dd class="mt-0.5 font-mono text-default" dir="ltr">
                {{ assignment.replacementBatchId.slice(0, 8) }}
              </dd>
            </div>
          </dl>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
