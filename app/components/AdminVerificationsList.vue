<script setup lang="ts">
import type { PaginatedResult } from '#shared/types/pagination'
import type { AdminVerification } from '#shared/types/verification-admin'
import type {
  AdminResourcePaginationRange,
  AdminResourceSearchable,
  AdminResourceTableColumn,
} from '~/types/admin-resource'

const props = defineProps<{
  segmentId?: string
}>()

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()
const pagination = useAdminResourcePagination()
const { route, value: queryValue } = useAdminResourceQuery()

const successItems = computed(() => [
  { label: t('verifications.filters.allResults'), value: 'all' },
  { label: t('verifications.filters.success'), value: 'true' },
  { label: t('verifications.filters.failed'), value: 'false' },
])

const reasonItems = computed(() => [
  { label: t('verifications.filters.allReasons'), value: 'all' },
  {
    label: t('verify.result.failure.invalid_security_code'),
    value: 'invalid_security_code',
  },
  {
    label: t('verify.result.failure.invalid_segment'),
    value: 'invalid_segment',
  },
  {
    label: t('verify.result.failure.invalidated_segment'),
    value: 'invalidated_segment',
  },
  {
    label: t('verify.result.failure.invalidated_unit'),
    value: 'invalidated_unit',
  },
])

const { data: products } = useLazyAsyncData(
  'verification-filter-products',
  async () => {
    if (!can('products_read')) return []
    return requestFetch<
      {
        id: string
        brand: string
        translations: { locale: string; name: string }[]
      }[]
    >('/api/admin/products')
  },
)

const { data: batches } = useLazyAsyncData(
  'verification-filter-batches',
  async () => {
    if (!can('batches_read')) return []
    return requestFetch<{ id: string; label: string; batchNumber: number }[]>(
      '/api/admin/batches',
    )
  },
)

const productItems = computed(() => [
  { label: t('verifications.filters.allProducts'), value: 'all' },
  ...(products.value ?? []).map((product) => ({
    label: `${product.translations.find((item) => item.locale === locale.value)?.name ?? product.translations.find((item) => item.locale === 'en')?.name ?? product.brand} · ${product.brand}`,
    value: product.id,
  })),
])

const batchItems = computed(() => [
  { label: t('verifications.filters.allBatches'), value: 'all' },
  ...(batches.value ?? []).map((batch) => ({
    label: `#${batch.batchNumber} · ${batch.label}`,
    value: batch.id,
  })),
])

const currentFilters = computed(() => ({
  success: queryValue('success', 'all'),
  failureReason: queryValue('failureReason', 'all'),
  productId: queryValue('productId', 'all'),
  batchId: queryValue('batchId', 'all'),
  from: queryValue('from'),
  to: queryValue('to'),
}))

const searchables = computed<AdminResourceSearchable[]>(() => {
  const fields: AdminResourceSearchable[] = [
    {
      type: 'select',
      key: 'success',
      label: t('verifications.filters.result'),
      defaultValue: 'all',
      items: successItems.value,
      dataTestId: 'verification-filter-success',
    },
    {
      type: 'select',
      key: 'failureReason',
      label: t('verifications.filters.reason'),
      defaultValue: 'all',
      items: reasonItems.value,
      dataTestId: 'verification-filter-reason',
    },
  ]

  if (!props.segmentId && can('products_read')) {
    fields.push({
      type: 'select',
      key: 'productId',
      label: t('verifications.filters.product'),
      defaultValue: 'all',
      items: productItems.value,
      dataTestId: 'verification-filter-product',
    })
  }

  if (!props.segmentId && can('batches_read')) {
    fields.push({
      type: 'select',
      key: 'batchId',
      label: t('verifications.filters.batch'),
      defaultValue: 'all',
      items: batchItems.value,
      dataTestId: 'verification-filter-batch',
    })
  }

  fields.push(
    {
      type: 'date',
      key: 'from',
      label: t('verifications.filters.from'),
      dataTestId: 'verification-filter-from',
    },
    {
      type: 'date',
      key: 'to',
      label: t('verifications.filters.to'),
      dataTestId: 'verification-filter-to',
    },
  )

  return fields
})

const filterQuery = computed(() => {
  const filters = currentFilters.value

  return {
    locale: locale.value,
    ...(props.segmentId ? { segmentId: props.segmentId } : {}),
    ...(filters.success !== 'all' ? { success: filters.success } : {}),
    ...(filters.failureReason !== 'all'
      ? { failureReason: filters.failureReason }
      : {}),
    ...(!props.segmentId && can('products_read') && filters.productId !== 'all'
      ? { productId: filters.productId }
      : {}),
    ...(!props.segmentId && can('batches_read') && filters.batchId !== 'all'
      ? { batchId: filters.batchId }
      : {}),
    ...(filters.from ? { from: filters.from } : {}),
    ...(filters.to ? { to: filters.to } : {}),
  }
})

const requestQuery = computed(() => ({
  ...filterQuery.value,
  offset: pagination.offset.value,
  limit: pagination.limit.value,
}))

const filteredExportQuery = computed(() => ({
  ...filterQuery.value,
  scope: 'filtered' as const,
}))

const allExportQuery = computed(() => ({
  scope: 'all' as const,
  locale: locale.value,
  ...(props.segmentId ? { segmentId: props.segmentId } : {}),
}))

watch(
  () => [route.query, props.segmentId, locale.value],
  () => {
    pagination.reset()
  },
)

const {
  data: result,
  pending,
  error,
  refresh,
} = useLazyFetch<PaginatedResult<AdminVerification>>(
  '/api/admin/verifications',
  { query: requestQuery },
)

const items = computed(() => result.value?.items ?? [])
const total = computed(() => result.value?.total ?? 0)

watch(total, (value) => {
  if (pagination.offset.value < value) {
    return
  }

  const nextOffset =
    value > 0
      ? Math.floor((value - 1) / pagination.limit.value) *
        pagination.limit.value
      : 0

  if (nextOffset !== pagination.offset.value) {
    pagination.updateRange({
      offset: nextOffset,
      limit: pagination.limit.value,
    })
  }
})

const tableColumns = computed<AdminResourceTableColumn<AdminVerification>[]>(
  () => [
    {
      key: 'date',
      label: t('verifications.table.dateTime'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'product',
      label: t('verifications.table.product'),
      cellClass: 'min-w-44',
    },
    {
      key: 'batch',
      label: t('verifications.table.batch'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'segment',
      label: t('verifications.list.segment'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'unit',
      label: t('verifications.list.unit'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'result',
      label: t('verifications.table.result'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'reason',
      label: t('verifications.table.failureReason'),
      cellClass: 'whitespace-nowrap',
    },
    {
      key: 'client',
      label: t('verifications.list.client'),
      cellClass: 'whitespace-nowrap',
    },
  ],
)

function rowKey(row: AdminVerification): string {
  return row.id
}

function segmentLabel(verification: AdminVerification): string {
  return verification.segmentId ? verification.segmentId.slice(0, 8) : '—'
}

function resultLabel(verification: AdminVerification): string {
  return verification.success
    ? t('verifications.filters.success')
    : t('verifications.filters.failed')
}

function failureReasonLabel(verification: AdminVerification): string | null {
  return verification.failureReason
    ? t(`verify.result.failure.${verification.failureReason}`)
    : null
}

function onRangeChange(range: AdminResourcePaginationRange) {
  pagination.updateRange(range)
}
</script>

<template>
  <div>
    <AdminResourceFilters :searchables="searchables">
      <template #actions>
        <div
          class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between"
        >
          <AdminResourcePagination
            :total="total"
            :offset="pagination.offset.value"
            :limit="pagination.limit.value"
            :loading="pending"
            @change="onRangeChange"
          />
          <AdminResourceExport
            filtered-url="/api/admin/verifications/export"
            all-url="/api/admin/verifications/export"
            :filtered-query="filteredExportQuery"
            :all-query="allExportQuery"
          />
        </div>
      </template>
    </AdminResourceFilters>

    <div v-if="pending && !items.length" class="mt-6">
      <div
        class="hidden rounded-lg bg-default p-4 ring ring-default lg:block"
        role="status"
        :aria-label="t('common.loading')"
        aria-busy="true"
      >
        <USkeleton class="h-9 w-full rounded-md" />
        <USkeleton
          v-for="index in 6"
          :key="index"
          class="mt-2 h-10 w-full rounded-md"
        />
      </div>
      <div class="grid gap-4 md:grid-cols-2 lg:hidden" aria-busy="true">
        <USkeleton v-for="index in 4" :key="index" class="h-36 rounded-lg" />
      </div>
      <p class="sr-only" role="status">{{ t('common.loading') }}</p>
    </div>

    <UAlert
      v-else-if="error"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('verifications.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!items.length"
      class="mt-6 rounded-lg border border-dashed border-default px-6 py-14 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-shield-check" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('verifications.list.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('verifications.list.emptyDescription') }}
      </p>
    </div>

    <div v-else class="mt-6">
      <AdminResourceTable
        :columns="tableColumns"
        :rows="items"
        :row-key="rowKey"
        :caption="t('verifications.table.label')"
        :loading="pending"
      >
        <template #cell-date="{ row }">
          <time :datetime="row.attemptedAt" class="text-muted">
            {{ d(new Date(row.attemptedAt), 'long') }}
          </time>
        </template>

        <template #cell-product="{ row }">
          <div class="min-w-0">
            <p class="font-medium text-highlighted">
              {{ row.product?.name ?? t('verifications.list.unknownProduct') }}
            </p>
            <p v-if="row.product?.brand" class="text-xs text-muted">
              {{ row.product.brand }}
            </p>
          </div>
        </template>

        <template #cell-batch="{ row }">
          <template v-if="row.batch">
            #{{ row.batch.batchNumber }} {{ row.batch.label }}
          </template>
          <span v-else class="text-muted">—</span>
        </template>

        <template #cell-segment="{ row }">
          <NuxtLink
            v-if="row.segmentId"
            :to="localePath(`/admin/segments/${row.segmentId}`)"
            class="font-mono text-xs text-primary hover:underline"
            :title="row.segmentId"
          >
            {{ segmentLabel(row) }}
          </NuxtLink>
          <span v-else class="text-muted">—</span>
        </template>

        <template #cell-unit="{ row }">
          <span class="font-semibold">{{ row.unitNumber ?? '—' }}</span>
        </template>

        <template #cell-result="{ row }">
          <UBadge
            :color="row.success ? 'success' : 'error'"
            variant="subtle"
            size="sm"
          >
            {{ resultLabel(row) }}
          </UBadge>
        </template>

        <template #cell-reason="{ row }">
          <UBadge
            v-if="row.failureReason"
            color="error"
            variant="subtle"
            size="sm"
          >
            {{ failureReasonLabel(row) }}
          </UBadge>
          <span v-else class="text-muted">—</span>
        </template>

        <template #cell-client="{ row }">
          <span class="font-mono text-xs text-muted" dir="ltr">
            {{ row.userIp }}
          </span>
        </template>

        <template #card="{ row }">
          <div class="rounded-lg bg-default p-4 ring ring-default">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <UBadge
                    :color="row.success ? 'success' : 'error'"
                    variant="subtle"
                    size="sm"
                  >
                    {{ resultLabel(row) }}
                  </UBadge>
                  <UBadge
                    v-if="row.failureReason"
                    color="error"
                    variant="subtle"
                    size="sm"
                  >
                    {{ failureReasonLabel(row) }}
                  </UBadge>
                  <span class="text-sm font-semibold text-highlighted">
                    {{
                      row.product?.name ??
                      t('verifications.list.unknownProduct')
                    }}
                  </span>
                </div>
                <p class="mt-1 text-xs text-muted">
                  {{ row.product?.brand ?? '' }}
                  <template v-if="row.batch">
                    · #{{ row.batch.batchNumber }} {{ row.batch.label }}
                  </template>
                </p>
              </div>
              <time class="text-xs text-muted" :datetime="row.attemptedAt">
                {{ d(new Date(row.attemptedAt), 'long') }}
              </time>
            </div>

            <dl class="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <dt class="text-xs text-muted">
                  {{ t('verifications.list.segment') }}
                </dt>
                <dd class="mt-1 font-mono text-xs">
                  <NuxtLink
                    v-if="row.segmentId"
                    :to="localePath(`/admin/segments/${row.segmentId}`)"
                    class="text-primary hover:underline"
                  >
                    {{ segmentLabel(row) }}
                  </NuxtLink>
                  <span v-else>—</span>
                </dd>
              </div>
              <div>
                <dt class="text-xs text-muted">
                  {{ t('verifications.list.unit') }}
                </dt>
                <dd class="mt-1 font-semibold">
                  {{ row.unitNumber ?? '—' }}
                </dd>
              </div>
              <div class="col-span-2 min-w-0">
                <dt class="text-xs text-muted">
                  {{ t('verifications.list.client') }}
                </dt>
                <dd class="mt-1 truncate text-xs text-muted" dir="ltr">
                  {{ row.userIp }}
                </dd>
              </div>
            </dl>
          </div>
        </template>
      </AdminResourceTable>
    </div>
  </div>
</template>
