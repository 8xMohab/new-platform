<script setup lang="ts">
import type { AdminShopOrder, ShopOrderStatus } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'shop_orders_read',
})

const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const search = ref('')
const appliedSearch = ref('')
const statusFilter = ref<'all' | ShopOrderStatus>('all')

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

const statusItems = computed(() => [
  { label: t('adminShop.orders.allStatuses'), value: 'all' },
  ...(
    ['pending', 'completed', 'cancelled', 'refunded'] as ShopOrderStatus[]
  ).map((value) => ({ value, label: t(`shop.orderStatuses.${value}`) })),
])

const query = computed(() => ({
  locale: locale.value,
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(statusFilter.value !== 'all' ? { status: statusFilter.value } : {}),
}))

const {
  data: orders,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminShopOrder[]>('/api/admin/shop/orders', { query })

function statusColor(
  status: ShopOrderStatus,
): 'success' | 'warning' | 'error' | 'neutral' {
  if (status === 'completed') {
    return 'success'
  }

  if (status === 'refunded') {
    return 'error'
  }

  return status === 'pending' ? 'warning' : 'neutral'
}

useSeoMeta({ title: () => t('adminShop.orders.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopOrders') },
      ]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.orders.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.orders.description') }}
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

    <div class="mt-6 grid gap-3 sm:grid-cols-2">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        type="search"
        class="w-full"
        :placeholder="t('adminShop.orders.searchPlaceholder')"
        data-testid="admin-shop-orders-search"
      />
      <USelect
        v-model="statusFilter"
        :items="statusItems"
        :aria-label="t('adminShop.orders.statusFilter')"
        class="w-full"
        data-testid="admin-shop-orders-status"
      />
    </div>

    <div
      v-if="pending && !orders?.length"
      class="mt-8 space-y-4"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-36 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('adminShop.orders.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!orders?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon
          :name="
            appliedSearch || statusFilter !== 'all'
              ? 'i-lucide-search-x'
              : 'i-lucide-receipt-text'
          "
          class="size-6"
        />
      </span>
      <p class="mt-4 font-medium">
        {{
          appliedSearch || statusFilter !== 'all'
            ? t('adminShop.orders.noResultsTitle')
            : t('adminShop.orders.emptyTitle')
        }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          appliedSearch || statusFilter !== 'all'
            ? t('adminShop.orders.noResultsDescription')
            : t('adminShop.orders.emptyDescription')
        }}
      </p>
    </div>

    <ul v-else class="mt-8 space-y-4">
      <li
        v-for="order in orders"
        :key="order.id"
        class="rounded-lg bg-default p-4 ring ring-default sm:p-5"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div class="w-full overflow-hidden rounded-lg sm:w-32">
            <ShopItemImage :src="order.item.imageUrl" :alt="order.item.name" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="min-w-0">
                <h2 class="truncate text-lg font-semibold">
                  <NuxtLink
                    :to="localePath(`/admin/shop/orders/${order.id}`)"
                    class="hover:underline"
                  >
                    {{ order.item.name }}
                  </NuxtLink>
                </h2>
                <p class="mt-1 text-xs text-muted">
                  {{ t('adminShop.orders.createdAt') }}:
                  {{ d(new Date(order.createdAt), 'short') }}
                </p>
              </div>
              <UBadge :color="statusColor(order.status)" variant="subtle">
                {{ t(`shop.orderStatuses.${order.status}`) }}
              </UBadge>
            </div>

            <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.orders.customer') }}
                </dt>
                <dd class="mt-1 truncate font-medium">
                  {{
                    order.customer.fullName ||
                    order.customer.phone ||
                    order.customer.email
                  }}
                </dd>
              </div>
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.orders.totalPoints') }}
                </dt>
                <dd class="mt-1 font-semibold text-primary">
                  {{
                    t('adminShop.items.pointsPrice', {
                      points: n(order.totalPoints),
                    })
                  }}
                </dd>
              </div>
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.orders.redemptionCode') }}
                </dt>
                <dd class="mt-1 font-mono text-xs" dir="ltr">
                  {{ order.inventory?.redemptionCode ?? '—' }}
                </dd>
              </div>
            </dl>

            <div class="mt-4">
              <UButton
                :to="localePath(`/admin/shop/orders/${order.id}`)"
                size="sm"
                color="neutral"
                variant="soft"
                icon="i-lucide-eye"
              >
                {{ t('adminShop.orders.view') }}
              </UButton>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
