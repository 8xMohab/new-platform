<script setup lang="ts">
import type { AdminInvalidation } from '#shared/types/verification-admin'

const props = defineProps<{
  segmentId?: string
}>()

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()

const search = ref('')
const appliedSearch = ref('')
const reasonFilter = ref('all')
const productFilter = ref('all')
const batchFilter = ref('all')
const from = ref('')
const to = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(search, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    appliedSearch.value = value.trim()
  }, 300)
})

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer)
})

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

const query = computed(() => ({
  locale: locale.value,
  ...(props.segmentId ? { segmentId: props.segmentId } : {}),
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(reasonFilter.value !== 'all' ? { reason: reasonFilter.value } : {}),
  ...(!props.segmentId && productFilter.value !== 'all'
    ? { productId: productFilter.value }
    : {}),
  ...(!props.segmentId && batchFilter.value !== 'all'
    ? { batchId: batchFilter.value }
    : {}),
  ...(from.value ? { from: from.value } : {}),
  ...(to.value ? { to: to.value } : {}),
}))

const {
  data: invalidations,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminInvalidation[]>('/api/admin/invalidations', { query })
</script>

<template>
  <div>
    <UCard :ui="{ body: 'space-y-4' }">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <UFormField :label="t('invalidations.filters.searchLabel')">
          <UInput
            v-model="search"
            icon="i-lucide-search"
            type="search"
            class="w-full"
            :placeholder="t('invalidations.filters.searchPlaceholder')"
            data-testid="invalidation-search"
          />
        </UFormField>
        <UFormField :label="t('invalidations.filters.reason')">
          <USelect
            v-model="reasonFilter"
            :items="reasonItems"
            class="w-full"
            data-testid="invalidation-filter-reason"
          />
        </UFormField>
        <template v-if="!segmentId">
          <UFormField
            v-if="can('products_read')"
            :label="t('invalidations.filters.product')"
          >
            <USelect
              v-model="productFilter"
              :items="productItems"
              class="w-full"
              data-testid="invalidation-filter-product"
            />
          </UFormField>
          <UFormField
            v-if="can('batches_read')"
            :label="t('invalidations.filters.batch')"
          >
            <USelect
              v-model="batchFilter"
              :items="batchItems"
              class="w-full"
              data-testid="invalidation-filter-batch"
            />
          </UFormField>
        </template>
        <UFormField :label="t('invalidations.filters.from')">
          <UInput v-model="from" type="date" class="w-full" />
        </UFormField>
        <UFormField :label="t('invalidations.filters.to')">
          <UInput v-model="to" type="date" class="w-full" />
        </UFormField>
      </div>
    </UCard>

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
