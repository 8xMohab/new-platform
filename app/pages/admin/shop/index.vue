<script setup lang="ts">
import type { AdminShopOverview } from '#shared/types/shop'

definePageMeta({
  requiredPermission: [
    'shop_items_read',
    'shop_items_create',
    'shop_items_update',
    'shop_items_archive',
    'shop_items_delete',
    'shop_orders_read',
    'shop_orders_refund',
    'user_inventory_read',
    'user_inventory_update',
    'user_transactions_read',
    'loyalty_transactions_adjust',
  ],
})

interface ShopSection {
  key: 'items' | 'orders' | 'inventory' | 'transactions' | 'stock'
  to: string
  icon: string
}

const { t, n } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: overview,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminShopOverview>('/api/admin/shop')

const sections = computed<ShopSection[]>(() => {
  const result: ShopSection[] = []

  if (can('shop_items_read')) {
    result.push({
      key: 'items',
      to: '/admin/shop/items',
      icon: 'i-lucide-gift',
    })
  }

  if (can('shop_orders_read')) {
    result.push({
      key: 'orders',
      to: '/admin/shop/orders',
      icon: 'i-lucide-receipt-text',
    })
  }

  if (can('user_inventory_read')) {
    result.push({
      key: 'inventory',
      to: '/admin/shop/inventory',
      icon: 'i-lucide-package-check',
    })
  }

  if (can('user_transactions_read') || can('loyalty_transactions_adjust')) {
    result.push({
      key: 'transactions',
      to: '/admin/shop/transactions',
      icon: 'i-lucide-book-open-text',
    })
  }

  if (can('shop_items_read')) {
    result.push({
      key: 'stock',
      to: '/admin/shop/stock',
      icon: 'i-lucide-warehouse',
    })
  }

  return result
})

useSeoMeta({ title: () => t('adminShop.meta.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs class="mb-6" :items="[{ label: t('adminShop.title') }]" />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.description') }}
        </p>
      </div>
      <UButton
        v-if="can('shop_items_create')"
        :to="localePath('/admin/shop/items/create')"
        icon="i-lucide-plus"
      >
        {{ t('adminShop.form.createTitle') }}
      </UButton>
    </div>

    <div
      v-if="pending && !overview"
      class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-32 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <template v-else-if="overview">
      <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UCard>
          <p class="text-sm text-muted">{{ t('adminShop.overview.items') }}</p>
          <p class="mt-2 text-3xl font-bold">{{ n(overview.items.total) }}</p>
          <p class="mt-1 text-xs text-muted">
            {{
              t('adminShop.overview.activeItems', {
                count: n(overview.items.active),
              })
            }}
            ·
            {{
              t('adminShop.overview.outOfStock', {
                count: n(overview.items.outOfStock),
              })
            }}
          </p>
        </UCard>

        <UCard>
          <p class="text-sm text-muted">{{ t('adminShop.overview.orders') }}</p>
          <p class="mt-2 text-3xl font-bold">{{ n(overview.orders.total) }}</p>
          <p class="mt-1 text-xs text-muted">
            {{
              t('adminShop.overview.completedOrders', {
                count: n(overview.orders.completed),
              })
            }}
            ·
            {{
              t('adminShop.overview.refundedOrders', {
                count: n(overview.orders.refunded),
              })
            }}
          </p>
        </UCard>

        <UCard>
          <p class="text-sm text-muted">
            {{ t('adminShop.overview.inventory') }}
          </p>
          <p class="mt-2 text-3xl font-bold">
            {{ n(overview.inventory.total) }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{
              t('adminShop.overview.availableInventory', {
                count: n(overview.inventory.available),
              })
            }}
            ·
            {{
              t('adminShop.overview.redeemedInventory', {
                count: n(overview.inventory.redeemed),
              })
            }}
          </p>
        </UCard>

        <UCard>
          <p class="text-sm text-muted">
            {{ t('adminShop.overview.transactions') }}
          </p>
          <p class="mt-2 text-3xl font-bold">
            {{ n(overview.transactions.total) }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{
              t('adminShop.overview.creditPoints', {
                points: n(overview.transactions.creditPoints),
              })
            }}
            ·
            {{
              t('adminShop.overview.debitPoints', {
                points: n(overview.transactions.debitPoints),
              })
            }}
          </p>
        </UCard>
      </div>

      <section class="mt-10" aria-labelledby="shop-sections-heading">
        <h2 id="shop-sections-heading" class="text-2xl font-semibold">
          {{ t('adminShop.overview.sectionsTitle') }}
        </h2>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.overview.sectionsDescription') }}
        </p>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <NuxtLink
            v-for="section in sections"
            :key="section.key"
            :to="localePath(section.to)"
            class="group"
          >
            <UCard
              class="motion-card h-full transition-colors group-hover:bg-elevated/50"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="rounded-lg bg-primary/10 p-3 text-primary">
                  <UIcon :name="section.icon" class="block size-6" />
                </div>
                <UIcon
                  name="i-lucide-arrow-up-right"
                  class="motion-arrow size-5 text-dimmed transition-colors group-hover:text-primary"
                />
              </div>
              <h3 class="mt-4 text-lg font-semibold">
                {{ t(`adminShop.sections.${section.key}.title`) }}
              </h3>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ t(`adminShop.sections.${section.key}.description`) }}
              </p>
            </UCard>
          </NuxtLink>
        </div>
      </section>
    </template>
  </UContainer>
</template>
