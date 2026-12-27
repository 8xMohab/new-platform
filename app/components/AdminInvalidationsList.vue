<script setup lang="ts">
import type { AdminInvalidation } from '#shared/types/verification-admin'
import type { AdminResourceSearchable } from '~/types/admin-resource'

const props = defineProps<{
  segmentId?: string
}>()

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()
const { value: queryValue } = useAdminResourceQuery()

const reasonItems = computed(() => [
  { label: t('invalidations.filters.allReasons'), value: 'all' },
  { label: t('invalidations.reasons.stolen'), value: 'stolen' },
  {
    label: t('invalidations.reasons.excessive_scans'),
    value: 'excessive_scans',
  },
  {
    label: t('invalidations.reasons.suspected_counterfeit'),
    value: 'suspected_counterfeit',
  },
  { label: t('invalidations.reasons.manual'), value: 'manual' },
])

const { data: products } = useLazyAsyncData(
  'invalidation-filter-products',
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
  'invalidation-filter-batches',
  async () => {
    if (!can('batches_read')) return []
    return requestFetch<{ id: string; label: string; batchNumber: number }[]>(
      '/api/admin/batches',
    )
  },
)

const productItems = computed(() => [
  { label: t('invalidations.filters.allProducts'), value: 'all' },
  ...(products.value ?? []).map((product) => ({
    label: `${product.translations.find((item) => item.locale === locale.value)?.name ?? product.translations.find((item) => item.locale === 'en')?.name ?? product.brand} · ${product.brand}`,
    value: product.id,
  })),
])

const batchItems = computed(() => [
  { label: t('invalidations.filters.allBatches'), value: 'all' },
  ...(batches.value ?? []).map((batch) => ({
    label: `#${batch.batchNumber} · ${batch.label}`,
    value: batch.id,
  })),
])

const currentFilters = computed(() => ({
  search: queryValue('search'),
  reason: queryValue('reason', 'all'),
  productId: queryValue('productId', 'all'),
  batchId: queryValue('batchId', 'all'),
  from: queryValue('from'),
  to: queryValue('to'),
}))

const searchables = computed<AdminResourceSearchable[]>(() => {
  const fields: AdminResourceSearchable[] = [
    {
      type: 'text',
      key: 'search',
      label: t('invalidations.filters.searchLabel'),
      placeholder: t('invalidations.filters.searchPlaceholder'),
      debounce: 300,
      dataTestId: 'invalidation-search',
    },
    {
      type: 'select',
      key: 'reason',
      label: t('invalidations.filters.reason'),
      defaultValue: 'all',
      items: reasonItems.value,
      dataTestId: 'invalidation-filter-reason',
    },
  ]

  if (!props.segmentId && can('products_read')) {
    fields.push({
      type: 'select',
      key: 'productId',
      label: t('invalidations.filters.product'),
      defaultValue: 'all',
      items: productItems.value,
      dataTestId: 'invalidation-filter-product',
    })
  }

  if (!props.segmentId && can('batches_read')) {
    fields.push({
      type: 'select',
      key: 'batchId',
      label: t('invalidations.filters.batch'),
      defaultValue: 'all',
      items: batchItems.value,
      dataTestId: 'invalidation-filter-batch',
    })
  }

  fields.push(
    {
      type: 'date',
      key: 'from',
      label: t('invalidations.filters.from'),
      dataTestId: 'invalidation-filter-from',
    },
    {
      type: 'date',
      key: 'to',
      label: t('invalidations.filters.to'),
      dataTestId: 'invalidation-filter-to',
    },
  )

  return fields
})

const query = computed(() => {
  const filters = currentFilters.value

  return {
    locale: locale.value,
    ...(props.segmentId ? { segmentId: props.segmentId } : {}),
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.reason !== 'all' ? { reason: filters.reason } : {}),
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

const {
  data: invalidations,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminInvalidation[]>('/api/admin/invalidations', { query })
</script>

<template>
  <div>
    <AdminResourceFilters :searchables="searchables" />

    <div
      v-if="pending && !invalidations?.length"
      class="mt-6 grid gap-4 lg:grid-cols-2"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-36 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('invalidations.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!invalidations?.length"
      class="mt-6 rounded-lg border border-dashed border-default px-6 py-14 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-shield-off" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('invalidations.list.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('invalidations.list.emptyDescription') }}
      </p>
    </div>

    <ul v-else class="mt-6 grid gap-4 lg:grid-cols-2">
      <li
        v-for="invalidation in invalidations"
        :key="invalidation.id"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold text-highlighted">
              <NuxtLink
                :to="localePath(`/admin/invalidations/${invalidation.id}`)"
                class="hover:underline"
              >
                {{
                  invalidation.product?.name ??
                  t('invalidations.list.unknownProduct')
                }}
              </NuxtLink>
            </h2>
            <p class="mt-1 text-xs text-muted">
              {{ invalidation.product?.brand ?? '' }}
              <template v-if="invalidation.batch">
                · #{{ invalidation.batch.batchNumber }}
                {{ invalidation.batch.label }}
              </template>
            </p>
          </div>
          <UBadge color="warning" variant="subtle" size="sm">
            {{ t(`invalidations.reasons.${invalidation.reason}`) }}
          </UBadge>
        </div>

        <dl class="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.list.unit') }}
            </dt>
            <dd class="mt-1 font-semibold">{{ invalidation.unitNumber }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.list.segment') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                :to="localePath(`/admin/segments/${invalidation.segmentId}`)"
                class="text-primary hover:underline"
              >
                {{ invalidation.segmentId.slice(0, 8) }}
              </NuxtLink>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.list.createdAt') }}
            </dt>
            <dd class="mt-1 text-xs">
              {{ d(new Date(invalidation.createdAt), 'short') }}
            </dd>
          </div>
        </dl>

        <p
          v-if="invalidation.notes"
          class="mt-3 line-clamp-2 text-sm text-muted"
        >
          {{ invalidation.notes }}
        </p>
      </li>
    </ul>
  </div>
</template>
