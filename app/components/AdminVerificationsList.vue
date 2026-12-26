<script setup lang="ts">
import type { AdminVerification } from '#shared/types/verification-admin'

const props = defineProps<{
  segmentId?: string
}>()

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()

const successFilter = ref<'all' | 'true' | 'false'>('all')
const reasonFilter = ref('all')
const productFilter = ref('all')
const batchFilter = ref('all')
const from = ref('')
const to = ref('')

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

const query = computed(() => ({
  locale: locale.value,
  ...(props.segmentId ? { segmentId: props.segmentId } : {}),
  ...(successFilter.value !== 'all' ? { success: successFilter.value } : {}),
  ...(reasonFilter.value !== 'all'
    ? { failureReason: reasonFilter.value }
    : {}),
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
  data: verifications,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminVerification[]>('/api/admin/verifications', { query })

const gridClass = 'mt-6 grid gap-4 lg:grid-cols-2'

function segmentLabel(verification: AdminVerification): string {
  return verification.segmentId ? verification.segmentId.slice(0, 8) : '—'
}
</script>

<template>
  <div>
    <UCard :ui="{ body: 'space-y-4' }">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <UFormField :label="t('verifications.filters.result')">
          <USelect
            v-model="successFilter"
            :items="successItems"
            class="w-full"
            data-testid="verification-filter-success"
          />
        </UFormField>
        <UFormField :label="t('verifications.filters.reason')">
          <USelect
            v-model="reasonFilter"
            :items="reasonItems"
            class="w-full"
            data-testid="verification-filter-reason"
          />
        </UFormField>
        <template v-if="!segmentId">
          <UFormField
            v-if="can('products_read')"
            :label="t('verifications.filters.product')"
          >
            <USelect
              v-model="productFilter"
              :items="productItems"
              class="w-full"
              data-testid="verification-filter-product"
            />
          </UFormField>
          <UFormField
            v-if="can('batches_read')"
            :label="t('verifications.filters.batch')"
          >
            <USelect
              v-model="batchFilter"
              :items="batchItems"
              class="w-full"
              data-testid="verification-filter-batch"
            />
          </UFormField>
        </template>
        <UFormField :label="t('verifications.filters.from')">
          <UInput
            v-model="from"
            type="date"
            class="w-full"
            data-testid="verification-filter-from"
          />
        </UFormField>
        <UFormField :label="t('verifications.filters.to')">
          <UInput
            v-model="to"
            type="date"
            class="w-full"
            data-testid="verification-filter-to"
          />
        </UFormField>
      </div>
      <div class="flex justify-end">
        <UButton
          color="neutral"
          variant="soft"
          icon="i-lucide-rotate-ccw"
          @click="refresh()"
        >
          {{ t('verifications.filters.refresh') }}
        </UButton>
      </div>
    </UCard>

    <div
      v-if="pending && !verifications?.length"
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
      :title="t('verifications.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">{{
          t('common.retry')
        }}</UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!verifications?.length"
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

    <ul v-else :class="gridClass">
      <li
        v-for="verification in verifications"
        :key="verification.id"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                :color="verification.success ? 'success' : 'error'"
                variant="subtle"
                size="sm"
              >
                {{
                  verification.success
                    ? t('verifications.filters.success')
                    : t('verifications.filters.failed')
                }}
              </UBadge>
              <UBadge
                v-if="verification.failureReason"
                color="error"
                variant="subtle"
                size="sm"
              >
                {{ t(`verify.result.failure.${verification.failureReason}`) }}
              </UBadge>
              <span class="text-sm font-semibold text-highlighted">
                {{
                  verification.product?.name ??
                  t('verifications.list.unknownProduct')
                }}
              </span>
            </div>
            <p class="mt-1 text-xs text-muted">
              {{ verification.product?.brand ?? '' }}
              <template v-if="verification.batch">
                · #{{ verification.batch.batchNumber }}
                {{ verification.batch.label }}</template
              >
            </p>
          </div>
          <time class="text-xs text-muted" :datetime="verification.attemptedAt">
            {{ d(new Date(verification.attemptedAt), 'short') }}
          </time>
        </div>

        <dl class="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt class="text-xs text-muted">
              {{ t('verifications.list.segment') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                v-if="verification.segmentId"
                :to="localePath(`/admin/segments/${verification.segmentId}`)"
                class="text-primary hover:underline"
              >
                {{ segmentLabel(verification) }}
              </NuxtLink>
              <span v-else>—</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('verifications.list.unit') }}
            </dt>
            <dd class="mt-1 font-semibold">
              {{ verification.unitNumber ?? '—' }}
            </dd>
          </div>
          <div class="col-span-2 min-w-0">
            <dt class="text-xs text-muted">
              {{ t('verifications.list.client') }}
            </dt>
            <dd class="mt-1 truncate text-xs text-muted" dir="ltr">
              {{ verification.userIp }}
            </dd>
          </div>
        </dl>
      </li>
    </ul>
  </div>
</template>
