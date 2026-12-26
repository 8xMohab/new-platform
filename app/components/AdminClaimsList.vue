<script setup lang="ts">
import type { AdminClaim } from '#shared/types/verification-admin'

const props = defineProps<{
  segmentId?: string
}>()

const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()

const search = ref('')
const appliedSearch = ref('')
const productFilter = ref('all')
const batchFilter = ref('all')
const statusFilter = ref('all')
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

const { data: products } = useLazyAsyncData(
  'claim-filter-products',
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

const { data: batches } = useLazyAsyncData('claim-filter-batches', async () => {
  if (!can('batches_read')) return []
  return requestFetch<{ id: string; label: string; batchNumber: number }[]>(
    '/api/admin/batches',
  )
})

const statusItems = computed(() => [
  { label: t('claims.management.allStatuses'), value: 'all' },
  { label: t('claims.status.active'), value: 'active' },
  { label: t('claims.status.revoked'), value: 'revoked' },
])

const productItems = computed(() => [
  { label: t('claims.management.allProducts'), value: 'all' },
  ...(products.value ?? []).map((product) => ({
    label: `${product.translations.find((item) => item.locale === locale.value)?.name ?? product.translations.find((item) => item.locale === 'en')?.name ?? product.brand} · ${product.brand}`,
    value: product.id,
  })),
])

const batchItems = computed(() => [
  { label: t('claims.management.allBatches'), value: 'all' },
  ...(batches.value ?? []).map((batch) => ({
    label: `#${batch.batchNumber} · ${batch.label}`,
    value: batch.id,
  })),
])

const query = computed(() => ({
  locale: locale.value,
  ...(props.segmentId ? { segmentId: props.segmentId } : {}),
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(!props.segmentId && productFilter.value !== 'all'
    ? { productId: productFilter.value }
    : {}),
  ...(!props.segmentId && batchFilter.value !== 'all'
    ? { batchId: batchFilter.value }
    : {}),
  ...(statusFilter.value !== 'all' ? { status: statusFilter.value } : {}),
  ...(from.value ? { from: from.value } : {}),
  ...(to.value ? { to: to.value } : {}),
}))

const {
  data: claims,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminClaim[]>('/api/admin/claims', { query })
</script>

<template>
  <div>
    <UCard :ui="{ body: 'space-y-4' }">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <UFormField :label="t('claims.management.searchLabel')">
          <UInput
            v-model="search"
            icon="i-lucide-search"
            type="search"
            class="w-full"
            :placeholder="t('claims.management.searchPlaceholder')"
            data-testid="claim-search"
          />
        </UFormField>
        <template v-if="!segmentId">
          <UFormField
            v-if="can('products_read')"
            :label="t('claims.management.product')"
          >
            <USelect
              v-model="productFilter"
              :items="productItems"
              class="w-full"
              data-testid="claim-filter-product"
            />
          </UFormField>
          <UFormField
            v-if="can('batches_read')"
            :label="t('claims.management.batch')"
          >
            <USelect
              v-model="batchFilter"
              :items="batchItems"
              class="w-full"
              data-testid="claim-filter-batch"
            />
          </UFormField>
        </template>
        <UFormField :label="t('claims.management.status')">
          <USelect
            v-model="statusFilter"
            :items="statusItems"
            class="w-full"
            data-testid="claim-filter-status"
          />
        </UFormField>
        <UFormField :label="t('claims.management.from')">
          <UInput v-model="from" type="date" class="w-full" />
        </UFormField>
        <UFormField :label="t('claims.management.to')">
          <UInput v-model="to" type="date" class="w-full" />
        </UFormField>
      </div>
    </UCard>

    <div
      v-if="pending && !claims?.length"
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
      :title="t('claims.management.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!claims?.length"
      class="mt-6 rounded-lg border border-dashed border-default px-6 py-14 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-badge-check" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('claims.management.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('claims.management.emptyDescription') }}
      </p>
    </div>

    <ul v-else class="mt-6 grid gap-4 lg:grid-cols-2">
      <li
        v-for="claim in claims"
        :key="claim.id"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold text-highlighted">
              <NuxtLink
                :to="localePath(`/admin/claims/${claim.id}`)"
                class="hover:underline"
              >
                {{
                  claim.product?.name ?? t('claims.management.unknownProduct')
                }}
              </NuxtLink>
            </h2>
            <p class="mt-1 text-xs text-muted">
              {{ claim.product?.brand ?? '' }}
              <template v-if="claim.batch">
                · #{{ claim.batch.batchNumber }} {{ claim.batch.label }}
              </template>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :color="claim.status === 'active' ? 'success' : 'neutral'"
              variant="subtle"
              size="sm"
            >
              {{ t(`claims.status.${claim.status}`) }}
            </UBadge>
            <UBadge color="primary" variant="subtle" size="sm">
              {{
                t('claims.management.pointsBadge', {
                  points: n(claim.pointsAwarded),
                })
              }}
            </UBadge>
          </div>
        </div>

        <dl class="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.management.customer') }}
            </dt>
            <dd class="mt-1 truncate font-medium">
              {{ claim.customer.fullName || claim.customer.phone }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.management.phone') }}
            </dt>
            <dd class="mt-1 font-mono text-xs" dir="ltr">
              {{ claim.customer.phone }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.management.unit') }}
            </dt>
            <dd class="mt-1 font-semibold">{{ claim.unitNumber }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.management.segment') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                :to="localePath(`/admin/segments/${claim.segmentId}`)"
                class="text-primary hover:underline"
              >
                {{ claim.segmentId.slice(0, 8) }}
              </NuxtLink>
            </dd>
          </div>
        </dl>

        <p class="mt-3 text-xs text-muted">
          {{
            t('claims.management.claimedAt', {
              date: d(new Date(claim.claimedAt), 'short'),
            })
          }}
          <template v-if="claim.revokedAt">
            · {{ t('claims.status.revoked') }}
            {{ d(new Date(claim.revokedAt), 'short') }}
          </template>
        </p>
      </li>
    </ul>
  </div>
</template>
