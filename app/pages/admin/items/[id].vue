<script setup lang="ts">
definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, locale, d, n } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const itemId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch(
  () => `/api/admin/items/${encodeURIComponent(itemId.value)}`,
  {
    query: { locale },
  },
)
const { data: item, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value) {
    throw createError({
      statusCode: loadError.value.statusCode ?? 500,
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

const canManageSegments = computed(() => can('tokens_revoke'))
const canManageItems = computed(() => can('batches_update'))
const canDownloadCodes = computed(() => can('batches_generate_tokens'))

const {
  exportingItem,
  exportingSegmentId,
  downloadError,
  downloadItemCodes,
  downloadSegmentCodes,
} = useCodeExport()

const stats = computed(() => {
  const segmentList = item.value?.segments ?? []
  const activeSegments = segmentList.filter((segment) => segment.status)
  const totalUnits = segmentList.reduce(
    (total, segment) => total + segment.quantity,
    0,
  )
  const activeUnits = activeSegments.reduce(
    (total, segment) => total + segment.quantity,
    0,
  )

  return [
    { label: t('items.stats.segments'), value: n(segmentList.length) },
    { label: t('items.stats.activeSegments'), value: n(activeSegments.length) },
    { label: t('items.stats.units'), value: n(totalUnits) },
    { label: t('items.stats.activeUnits'), value: n(activeUnits) },
  ]
})

type ItemSegment = NonNullable<typeof item.value>['segments'][number]
type PendingAction =
  { type: 'deactivate'; segment: ItemSegment } | { type: 'deleteItem' }

const pendingAction = ref<PendingAction | null>(null)
const actionLoading = ref(false)
const actionError = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const actionOpen = computed({
  get: () => pendingAction.value !== null,
  set: (open) => {
    if (!open) {
      pendingAction.value = null
    }
  },
})

const actionTitle = computed(() => {
  const action = pendingAction.value

  if (!action) {
    return ''
  }

  return action.type === 'deleteItem'
    ? t('items.confirm.deleteTitle')
    : t('segments.confirm.deactivateTitle')
})

const actionDescription = computed(() => {
  const action = pendingAction.value

  if (!action) {
    return ''
  }

  return action.type === 'deleteItem'
    ? t('items.confirm.deleteDescription')
    : t('segments.confirm.deactivateDescription')
})

const actionSubmitLabel = computed(() => {
  const action = pendingAction.value

  if (!action) {
    return ''
  }

  return action.type === 'deleteItem'
    ? t('items.confirm.submitDelete')
    : t('segments.confirm.submitDeactivate')
})

function askDeactivate(segment: ItemSegment) {
  actionError.value = null
  successMessage.value = null
  pendingAction.value = { type: 'deactivate', segment }
}

function askDeleteItem() {
  actionError.value = null
  successMessage.value = null
  pendingAction.value = { type: 'deleteItem' }
}

function itemDeleteBlockedMessage() {
  if (!item.value) {
    return ''
  }

  return item.value.batch.status
    ? t('items.deleteBlocked')
    : t('items.deleteArchived')
}

async function runAction() {
  const action = pendingAction.value

  if (!action) {
    return
  }

  actionLoading.value = true
  actionError.value = null

  try {
    if (action.type === 'deleteItem') {
      const batchId = item.value?.batch.id

      await $fetch(`/api/admin/items/${itemId.value}`, { method: 'DELETE' })

      pendingAction.value = null

      if (batchId) {
        await navigateTo(localePath(`/admin/batches/${batchId}`))
      }

      return
    }

    await $fetch(`/api/admin/segments/${action.segment.id}/deactivate`, {
      method: 'POST',
    })

    pendingAction.value = null
    await refresh()
    successMessage.value = t('segments.messages.deactivated')
  } catch (error) {
    actionError.value = getErrorMessage(error, 'errors.generic')
  } finally {
    actionLoading.value = false
  }
}

useSeoMeta({
  title: () => item.value?.product.name ?? t('items.meta.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !item" variant="detail" />
  <UContainer v-else-if="item" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.batches'), to: '/admin/batches' },
        { label: item.batch.label, to: '/admin/batches/' + item.batch.id },
        { label: item.product?.name ?? t('items.meta.title') },
      ]"
    />

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">{{ t('items.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ item.product.name }}
        </h1>
        <p class="mt-2 text-sm text-muted">{{ item.product.brand }}</p>

        <div
          class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted"
        >
          <UBadge color="neutral" variant="subtle">
            {{ t('items.batch', { number: n(item.batch.batchNumber) }) }}
          </UBadge>
          <span>{{ t('items.quantity', { quantity: n(item.quantity) }) }}</span>
          <span aria-hidden="true">·</span>
          <span>
            {{
              item.loyaltyProgram
                ? t('items.loyaltyOn', {
                    points: n(item.loyaltyPointsPerToken),
                  })
                : t('items.loyaltyOff')
            }}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {{
              item.redundancyEnabled
                ? t('items.redundancyOn', {
                    percentage: n(item.redundancyPercentage),
                  })
                : t('items.redundancyOff')
            }}
          </span>
        </div>
      </div>

      <div class="flex shrink-0 flex-col items-end gap-2">
        <div class="flex flex-wrap items-center justify-end gap-2">
          <UBadge
            :color="item.batch.status ? 'success' : 'neutral'"
            variant="subtle"
            size="lg"
          >
            {{
              item.batch.status
                ? t('batches.status.active')
                : t('batches.status.archived')
            }}
          </UBadge>

          <UButton
            v-if="canDownloadCodes"
            color="neutral"
            variant="soft"
            icon="i-lucide-download"
            :loading="exportingItem"
            :disabled="!item.segments.length"
            @click="downloadItemCodes(item.id)"
          >
            {{ t('items.actions.downloadCodes') }}
          </UButton>

          <UButton
            v-if="canManageItems"
            color="error"
            variant="soft"
            icon="i-lucide-trash-2"
            :disabled="!item.canDelete"
            @click="askDeleteItem"
          >
            {{ t('items.actions.delete') }}
          </UButton>
        </div>

        <p
          v-if="canManageItems && !item.canDelete"
          class="max-w-xs text-end text-xs text-muted"
        >
          {{ itemDeleteBlockedMessage() }}
        </p>
      </div>
    </div>

    <dl class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <dt class="text-sm text-muted">{{ stat.label }}</dt>
        <dd class="mt-1 text-2xl font-semibold text-highlighted">
          {{ stat.value }}
        </dd>
      </div>
    </dl>

    <UAlert
      v-if="successMessage"
      class="mt-6"
      color="success"
      variant="soft"
      icon="i-lucide-circle-check"
      :description="successMessage"
    />

    <UAlert
      v-if="downloadError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="downloadError"
    />

    <UAlert
      v-if="!canManageSegments"
      class="mt-6"
      color="neutral"
      variant="soft"
      icon="i-lucide-lock"
      :description="t('segments.permissionNotice')"
    />

    <section class="mt-10" aria-labelledby="item-segments-heading">
      <h2 id="item-segments-heading" class="text-xl font-semibold">
        {{ t('items.segmentsTitle') }}
      </h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ t('items.segmentsDescription') }}
      </p>

      <div
        v-if="!item.segments.length"
        class="mt-4 rounded-lg border border-dashed border-default px-6 py-12 text-center"
      >
        <p class="font-medium">{{ t('items.emptyTitle') }}</p>
        <p class="mt-1 text-sm text-muted">
          {{ t('items.emptyDescription') }}
        </p>
      </div>

      <ul v-else class="mt-4 space-y-3">
        <li
          v-for="segment in item.segments"
          :key="segment.id"
          class="rounded-lg bg-default p-5 ring ring-default"
        >
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <code
                  class="font-mono text-sm text-highlighted"
                  :title="segment.id"
                >
                  {{ segment.id.slice(0, 8) }}
                </code>
                <UBadge
                  :color="segment.status ? 'success' : 'error'"
                  variant="subtle"
                  size="sm"
                >
                  {{
                    segment.status
                      ? t('segments.status.active')
                      : t('segments.status.invalidated')
                  }}
                </UBadge>
              </div>

              <p class="mt-2 text-sm text-muted">
                {{
                  t('segments.labels.quantity', {
                    quantity: n(segment.quantity),
                  })
                }}
                ·
                {{
                  t('segments.labels.codeQuantity', {
                    quantity: n(segment.codeQuantity),
                  })
                }}
                ·
                {{
                  t('segments.labels.keyVersion', {
                    version: segment.keyVersion,
                  })
                }}
                ·
                {{
                  t('segments.labels.algorithmVersion', {
                    version: segment.algorithmVersion,
                  })
                }}
              </p>
              <p class="mt-1 text-xs text-muted">
                {{
                  t('segments.labels.created', {
                    date: d(new Date(segment.createdAt), 'short'),
                  })
                }}
              </p>
            </div>

            <div class="flex flex-wrap items-center justify-end gap-2">
              <UButton
                size="sm"
                color="neutral"
                variant="soft"
                icon="i-lucide-settings"
                :to="localePath(`/admin/segments/${segment.id}`)"
              >
                {{ t('segments.actions.details') }}
              </UButton>

              <UButton
                v-if="canDownloadCodes"
                size="sm"
                color="neutral"
                variant="soft"
                icon="i-lucide-qr-code"
                :loading="exportingSegmentId === segment.id"
                @click="downloadSegmentCodes(segment.id)"
              >
                {{ t('segments.actions.downloadCodes') }}
              </UButton>

              <UButton
                v-if="canManageSegments && segment.status"
                size="sm"
                color="warning"
                variant="soft"
                icon="i-lucide-shield-off"
                @click="askDeactivate(segment)"
              >
                {{ t('segments.actions.deactivate') }}
              </UButton>
            </div>
          </div>

          <div class="mt-4 border-t border-default pt-3">
            <p class="text-xs font-medium text-muted uppercase">
              {{ t('segments.labels.references') }}
            </p>

            <p
              v-if="segment.referenceCount === 0"
              class="mt-1 text-sm text-muted"
            >
              {{ t('segments.references.none') }}
            </p>

            <ul v-else class="mt-2 flex flex-wrap gap-2">
              <li v-if="segment.references.claims">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{
                    t('segments.references.claims', {
                      count: n(segment.references.claims),
                    })
                  }}
                </UBadge>
              </li>
              <li v-if="segment.references.verifications">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{
                    t('segments.references.verifications', {
                      count: n(segment.references.verifications),
                    })
                  }}
                </UBadge>
              </li>
              <li v-if="segment.references.invalidations">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{
                    t('segments.references.invalidations', {
                      count: n(segment.references.invalidations),
                    })
                  }}
                </UBadge>
              </li>
              <li v-if="segment.references.codeAssignments">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{
                    t('segments.references.codeAssignments', {
                      count: n(segment.references.codeAssignments),
                    })
                  }}
                </UBadge>
              </li>
              <li v-if="segment.references.replacementBatches">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{
                    t('segments.references.replacementBatches', {
                      count: n(segment.references.replacementBatches),
                    })
                  }}
                </UBadge>
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </section>

    <UModal
      v-model:open="actionOpen"
      :title="actionTitle"
      :description="actionDescription"
    >
      <template #body>
        <div v-if="pendingAction" class="space-y-4">
          <dl
            v-if="pendingAction.type === 'deactivate'"
            class="grid grid-cols-2 gap-3 rounded-lg bg-elevated/50 p-4 text-sm"
          >
            <div>
              <dt class="text-muted">{{ t('segments.labels.id') }}</dt>
              <dd class="mt-1 font-mono text-highlighted">
                {{ pendingAction.segment.id.slice(0, 8) }}
              </dd>
            </div>
            <div>
              <dt class="text-muted">
                {{ t('segments.labels.quantityLabel') }}
              </dt>
              <dd class="mt-1 font-semibold text-highlighted">
                {{ n(pendingAction.segment.quantity) }}
              </dd>
            </div>
          </dl>

          <dl
            v-else
            class="grid grid-cols-2 gap-3 rounded-lg bg-elevated/50 p-4 text-sm"
          >
            <div>
              <dt class="text-muted">{{ t('items.confirm.product') }}</dt>
              <dd class="mt-1 font-semibold text-highlighted">
                {{ item.product.name }}
              </dd>
            </div>
            <div>
              <dt class="text-muted">{{ t('items.confirm.segments') }}</dt>
              <dd class="mt-1 font-semibold text-highlighted">
                {{ n(item.segments.length) }}
              </dd>
            </div>
          </dl>

          <UAlert
            v-if="actionError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="actionError"
          />
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="actionOpen = false">
            {{ t('segments.actions.cancel') }}
          </UButton>
          <UButton
            :color="pendingAction?.type === 'deleteItem' ? 'error' : 'warning'"
            :loading="actionLoading"
            @click="runAction"
          >
            {{ actionSubmitLabel }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
