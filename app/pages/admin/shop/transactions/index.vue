<script setup lang="ts">
import type {
  AdminLoyaltyTransaction,
  CustomerShopOption,
  LoyaltyTransactionDirection,
  LoyaltyTransactionType,
} from '#shared/types/shop'

definePageMeta({
  requiredPermission: ['user_transactions_read', 'loyalty_transactions_adjust'],
})

const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const canAdjust = computed(() => can('loyalty_transactions_adjust'))

const search = ref('')
const appliedSearch = ref('')
const directionFilter = ref<'all' | LoyaltyTransactionDirection>('all')
const typeFilter = ref<'all' | LoyaltyTransactionType>('all')

let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(search, (value) => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(() => {
    appliedSearch.value = value.trim()
  }, 300)
})

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
})

const directionItems = computed(() => [
  { label: t('adminShop.transactions.allDirections'), value: 'all' },
  { label: t('shop.ledgerDirections.credit'), value: 'credit' },
  { label: t('shop.ledgerDirections.debit'), value: 'debit' },
])

const typeItems = computed(() => [
  { label: t('adminShop.transactions.allTypes'), value: 'all' },
  ...(
    [
      'product_verification_earning',
      'shop_purchase',
      'shop_refund',
      'manual_adjustment',
      'claim_revocation',
      'claim_unrevocation',
    ] as LoyaltyTransactionType[]
  ).map((value) => ({
    value,
    label: t(`shop.ledgerTypes.${value}`),
  })),
])

const query = computed(() => ({
  locale: locale.value,
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(directionFilter.value !== 'all'
    ? { direction: directionFilter.value }
    : {}),
  ...(typeFilter.value !== 'all' ? { type: typeFilter.value } : {}),
}))

const {
  data: transactions,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminLoyaltyTransaction[]>('/api/admin/shop/transactions', {
  query,
})

const {
  data: customers,
  pending: customersPending,
  refresh: refreshCustomers,
} = useLazyFetch<CustomerShopOption[]>('/api/admin/shop/customers')

const customerItems = computed(() =>
  (customers.value ?? []).map((customer) => ({
    value: customer.id,
    label: [
      customer.fullName,
      customer.phone ?? customer.email ?? customer.id.slice(0, 8),
    ]
      .filter(Boolean)
      .join(' · '),
  })),
)

const adjustUserId = ref('')
const adjustDirection = ref<LoyaltyTransactionDirection>('credit')

const selectedCustomer = computed(() =>
  (customers.value ?? []).find(
    (customer) => customer.id === adjustUserId.value,
  ),
)
const adjustPoints = ref('')
const adjustDescription = ref('')
const adjustError = ref<string | null>(null)
const adjusting = ref(false)

const adjustDirectionItems = computed(() => [
  { label: t('shop.ledgerDirections.credit'), value: 'credit' },
  { label: t('shop.ledgerDirections.debit'), value: 'debit' },
])

async function submitAdjustment() {
  if (adjusting.value) {
    return
  }

  const points = Number(adjustPoints.value)
  const description = adjustDescription.value.trim()

  if (
    !adjustUserId.value ||
    !Number.isInteger(points) ||
    points <= 0 ||
    !description
  ) {
    adjustError.value = t('adminShop.transactions.invalidAdjustment')

    return
  }

  adjusting.value = true
  adjustError.value = null

  try {
    await $fetch('/api/admin/shop/transactions/adjust', {
      method: 'POST',
      body: {
        userId: adjustUserId.value,
        direction: adjustDirection.value,
        points,
        description,
      },
    })
    adjustPoints.value = ''
    adjustDescription.value = ''
    await Promise.all([refresh(), refreshCustomers()])
    toast.add({
      title: t('adminShop.messages.adjustmentRecorded'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (errorValue) {
    adjustError.value = getErrorMessage(errorValue, 'errors.validation')
  } finally {
    adjusting.value = false
  }
}

useSeoMeta({ title: () => t('adminShop.transactions.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopTransactions') },
      ]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.transactions.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.transactions.description') }}
        </p>
      </div>
      <UButton
        :to="localePath('/admin/shop')"
        color="neutral"
        variant="soft"
        icon="i-lucide-layout-dashboard"
      >
        {{ t('adminShop.eyebrow') }}
      </UButton>
    </div>

    <UCard v-if="canAdjust" class="mt-8" :ui="{ body: 'space-y-5' }">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.transactions.adjustTitle') }}
        </h2>
        <p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
          {{ t('adminShop.transactions.adjustDescription') }}
        </p>
      </div>

      <UAlert
        v-if="adjustError"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :description="adjustError"
      />

      <form class="space-y-4" novalidate @submit.prevent="submitAdjustment">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <UFormField
            :label="t('adminShop.transactions.customerLabel')"
            name="customer"
          >
            <USkeleton
              v-if="customersPending"
              class="h-10 w-full rounded-md"
              role="status"
              :aria-label="t('common.loading')"
            />
            <USelectMenu
              v-else
              v-model="adjustUserId"
              :items="customerItems"
              value-key="value"
              class="w-full"
              :placeholder="t('adminShop.transactions.customerPlaceholder')"
              :search-input="{
                placeholder: t('adminShop.transactions.customerPlaceholder'),
              }"
              data-testid="admin-adjust-customer"
            />
            <p v-if="selectedCustomer" class="mt-1 text-xs text-muted">
              {{
                t('adminShop.transactions.balance', {
                  points: n(selectedCustomer.availablePoints),
                })
              }}
            </p>
          </UFormField>

          <UFormField
            :label="t('adminShop.transactions.directionLabel')"
            name="direction"
          >
            <USelect
              v-model="adjustDirection"
              :items="adjustDirectionItems"
              class="w-full"
              data-testid="admin-adjust-direction"
            />
          </UFormField>

          <UFormField
            :label="t('adminShop.transactions.pointsLabel')"
            name="points"
          >
            <UInput
              v-model="adjustPoints"
              type="number"
              min="1"
              step="1"
              inputmode="numeric"
              class="w-full"
              data-testid="admin-adjust-points"
            />
          </UFormField>

          <UFormField
            :label="t('adminShop.transactions.descriptionLabel')"
            name="description"
            class="sm:col-span-2 xl:col-span-3"
          >
            <UInput
              v-model="adjustDescription"
              class="w-full"
              :placeholder="t('adminShop.transactions.descriptionPlaceholder')"
              data-testid="admin-adjust-description"
            />
          </UFormField>
        </div>

        <UButton
          type="submit"
          icon="i-lucide-plus-minus"
          :loading="adjusting"
          data-testid="admin-adjust-submit"
        >
          {{ t('adminShop.transactions.adjustSubmit') }}
        </UButton>
      </form>
    </UCard>

    <div class="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        type="search"
        class="w-full"
        :placeholder="t('adminShop.transactions.searchPlaceholder')"
        data-testid="admin-shop-transactions-search"
      />
      <USelect
        v-model="directionFilter"
        :items="directionItems"
        :aria-label="t('adminShop.transactions.directionFilter')"
        class="w-full"
      />
      <USelect
        v-model="typeFilter"
        :items="typeItems"
        :aria-label="t('adminShop.transactions.typeFilter')"
        class="w-full"
      />
    </div>

    <div
      v-if="pending && !transactions?.length"
      class="mt-8 space-y-4"
      aria-busy="true"
    >
      <USkeleton v-for="index in 5" :key="index" class="h-28 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('adminShop.transactions.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!transactions?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon
          :name="
            appliedSearch || directionFilter !== 'all' || typeFilter !== 'all'
              ? 'i-lucide-search-x'
              : 'i-lucide-book-open-text'
          "
          class="size-6"
        />
      </span>
      <p class="mt-4 font-medium">
        {{
          appliedSearch || directionFilter !== 'all' || typeFilter !== 'all'
            ? t('adminShop.transactions.noResultsTitle')
            : t('adminShop.transactions.emptyTitle')
        }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          appliedSearch || directionFilter !== 'all' || typeFilter !== 'all'
            ? t('adminShop.transactions.noResultsDescription')
            : t('adminShop.transactions.emptyDescription')
        }}
      </p>
    </div>

    <ul v-else class="mt-8 space-y-3">
      <li
        v-for="entry in transactions"
        :key="entry.id"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ t(`shop.ledgerTypes.${entry.type}`) }}
              </UBadge>
              <span class="text-xs text-muted">
                {{ d(new Date(entry.createdAt), 'short') }}
              </span>
            </div>

            <p class="mt-2 font-medium">
              {{
                entry.customer.fullName ||
                entry.customer.phone ||
                entry.customer.email
              }}
              <span
                v-if="entry.customer.phone"
                class="ms-2 font-mono text-xs text-muted"
                dir="ltr"
              >
                {{ entry.customer.phone }}
              </span>
            </p>
            <p class="mt-1 text-sm text-muted">
              {{ entry.shopItemName || entry.description || entry.id }}
            </p>
            <p
              v-if="entry.description && entry.shopItemName"
              class="mt-1 text-xs text-muted"
            >
              {{ entry.description }}
            </p>

            <div class="mt-2 flex flex-wrap gap-3 text-xs text-muted">
              <span v-if="entry.createdBy">
                {{ t('adminShop.transactions.createdBy') }}:
                {{ entry.createdBy.fullName || entry.createdBy.email }}
              </span>
              <span v-else>
                {{ t('adminShop.transactions.createdBy') }}:
                {{ t('adminShop.transactions.system') }}
              </span>
              <NuxtLink
                v-if="entry.shopOrderId && can('shop_orders_read')"
                :to="localePath(`/admin/shop/orders/${entry.shopOrderId}`)"
                class="font-mono text-primary hover:underline"
              >
                {{
                  t('adminShop.transactions.orderReference', {
                    id: entry.shopOrderId.slice(0, 8),
                  })
                }}
              </NuxtLink>
              <span v-else-if="entry.shopOrderId" class="font-mono">
                {{
                  t('adminShop.transactions.orderReference', {
                    id: entry.shopOrderId.slice(0, 8),
                  })
                }}
              </span>
              <NuxtLink
                v-if="entry.claimId && can('verifications_read')"
                :to="localePath('/admin/claims')"
                class="font-mono text-primary hover:underline"
              >
                {{
                  t('adminShop.transactions.claimReference', {
                    id: entry.claimId.slice(0, 8),
                  })
                }}
              </NuxtLink>
            </div>
          </div>

          <div class="text-end">
            <p
              class="text-lg font-bold"
              :class="
                entry.direction === 'credit' ? 'text-success' : 'text-error'
              "
              dir="ltr"
            >
              {{ entry.direction === 'credit' ? '+' : '-'
              }}{{ n(entry.points) }}
            </p>
            <p class="text-xs text-muted">
              {{ t(`shop.ledgerDirections.${entry.direction}`) }}
            </p>
            <p class="mt-1 text-xs text-muted">
              {{
                t('adminShop.transactions.balance', {
                  points: n(entry.customer.availablePoints),
                })
              }}
            </p>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
