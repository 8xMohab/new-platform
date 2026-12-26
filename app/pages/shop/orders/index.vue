<script setup lang="ts">
import type { CustomerShopOrder, ShopOrderStatus } from '#shared/types/shop'

definePageMeta({
  middleware: 'auth',
})

const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const {
  data: orders,
  pending,
  error,
  refresh,
} = useLazyFetch<CustomerShopOrder[]>('/api/shop/orders', {
  query: { locale },
})

function orderStatusColor(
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

useSeoMeta({ title: () => t('shop.orders.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.shop'), to: '/shop' },
        { label: t('shop.orders.title') },
      ]"
    />

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('shop.orders.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('shop.orders.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('shop.orders.description') }}
        </p>
      </div>
      <UButton
        :to="localePath('/account/inventory')"
        color="neutral"
        variant="soft"
        icon="i-lucide-package-check"
      >
        {{ t('shop.actions.viewInventory') }}
      </UButton>
    </div>

    <div
      v-if="pending && !orders?.length"
      class="mt-8 space-y-4"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 3" :key="index" class="h-40 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('shop.orders.errorTitle')"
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
        <UIcon name="i-lucide-receipt-text" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('shop.orders.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('shop.orders.emptyDescription') }}
      </p>
      <UButton class="mt-5" :to="localePath('/shop')" icon="i-lucide-gift">
        {{ t('shop.actions.backToShop') }}
      </UButton>
    </div>

    <ul v-else class="mt-8 space-y-4">
      <li
        v-for="order in orders"
        :key="order.id"
        class="rounded-lg bg-default p-4 ring ring-default sm:p-5"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div class="w-full overflow-hidden rounded-lg sm:w-32">
            <ShopItemImage :src="order.itemImageUrl" :alt="order.itemName" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="min-w-0">
                <h2 class="truncate text-lg font-semibold">
                  <NuxtLink
                    :to="localePath(`/shop/${order.shopItemId}`)"
                    class="hover:underline"
                  >
                    {{ order.itemName }}
                  </NuxtLink>
                </h2>
                <p class="mt-1 text-xs text-muted">
                  {{
                    t('shop.orders.orderedAt', {
                      date: d(new Date(order.createdAt), 'short'),
                    })
                  }}
                </p>
              </div>
              <UBadge :color="orderStatusColor(order.status)" variant="subtle">
                {{ t(`shop.orderStatuses.${order.status}`) }}
              </UBadge>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-3">
              <UBadge color="primary" variant="subtle" size="sm">
                <UIcon name="i-lucide-coins" class="size-3.5" />
                {{ t('shop.orders.points', { points: n(order.totalPoints) }) }}
              </UBadge>
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ t(`shop.itemTypes.${order.itemType}`) }}
              </UBadge>
              <span class="font-mono text-xs text-muted">
                {{ order.id }}
              </span>
            </div>

            <div
              v-if="order.inventory"
              class="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-default px-3 py-2 text-sm"
            >
              <span class="text-muted">
                {{ t('shop.orders.inventoryStatus') }}:
              </span>
              <UBadge
                :color="
                  order.inventory.status === 'available'
                    ? 'success'
                    : order.inventory.status === 'redeemed'
                      ? 'primary'
                      : 'neutral'
                "
                variant="subtle"
                size="sm"
              >
                {{ t(`shop.inventoryStatuses.${order.inventory.status}`) }}
              </UBadge>
              <span
                v-if="
                  order.inventory.status === 'redeemed' &&
                  order.inventory.redemptionCode
                "
                class="text-muted"
              >
                {{ t('shop.orders.redemptionCode') }}:
                <span class="font-mono font-medium text-highlighted" dir="ltr">
                  {{ order.inventory.redemptionCode }}
                </span>
              </span>
              <span
                v-else-if="order.inventory.status === 'available'"
                class="text-muted"
              >
                {{ t('shop.orders.codeHidden') }}
              </span>
              <UButton
                :to="localePath('/account/inventory')"
                size="xs"
                color="neutral"
                variant="soft"
                icon="i-lucide-package-check"
              >
                {{ t('shop.actions.viewInventory') }}
              </UButton>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
