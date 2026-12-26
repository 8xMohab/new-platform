<script setup lang="ts">
import type { AdminShopItem, AdminShopOrder } from '#shared/types/shop'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'shop_items_read',
})

const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const requestFetch = useRequestFetch()

const {
  data: items,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminShopItem[]>('/api/admin/shop/items')

const { data: orders, pending: ordersPending } = useLazyAsyncData(
  'admin-shop-stock-orders',
  async () => {
    if (!can('shop_orders_read')) {
      return []
    }

    return requestFetch<AdminShopOrder[]>('/api/admin/shop/orders', {
      query: { locale: locale.value },
    })
  },
)

const trackedItems = computed(() =>
  (items.value ?? []).filter((item) => item.stock !== null),
)
const outOfStockCount = computed(
  () => trackedItems.value.filter((item) => (item.stock ?? 0) <= 0).length,
)
const untrackedCount = computed(
  () => (items.value ?? []).filter((item) => item.stock === null).length,
)

function itemName(item: AdminShopItem): string {
  return (
    pickTranslation(item.translations, locale.value)?.name ??
    t('adminShop.detail.noTranslations')
  )
}

const itemMap = computed(
  () => new Map((items.value ?? []).map((item) => [item.id, item] as const)),
)

const movements = computed(() => {
  return (orders.value ?? [])
    .filter((order) => {
      const item = itemMap.value.get(order.item.id)
      return (
        Boolean(item && item.stock !== null) &&
        (order.status === 'completed' || order.status === 'refunded')
      )
    })
    .slice(0, 20)
})

useSeoMeta({ title: () => t('adminShop.stock.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopStock') },
      ]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.stock.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.stock.description') }}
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

    <div class="mt-8 grid gap-4 sm:grid-cols-3">
      <UCard>
        <p class="text-sm text-muted">
          {{ t('adminShop.stock.summaryTracked') }}
        </p>
        <p class="mt-2 text-3xl font-bold">{{ n(trackedItems.length) }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          {{ t('adminShop.stock.summaryOutOfStock') }}
        </p>
        <p class="mt-2 text-3xl font-bold text-error">
          {{ n(outOfStockCount) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          {{ t('adminShop.stock.summaryUntracked') }}
        </p>
        <p class="mt-2 text-3xl font-bold">{{ n(untrackedCount) }}</p>
      </UCard>
    </div>

    <UAlert
      v-if="error"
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

    <section class="mt-10">
      <h2 class="text-2xl font-semibold">
        {{ t('adminShop.stock.itemsTitle') }}
      </h2>

      <div
        v-if="pending && !items?.length"
        class="mt-6 space-y-3"
        aria-busy="true"
      >
        <USkeleton v-for="index in 4" :key="index" class="h-20 rounded-lg" />
      </div>

      <div
        v-else-if="!items?.length"
        class="mt-6 rounded-lg border border-dashed border-default px-6 py-12 text-center text-sm text-muted"
      >
        {{ t('adminShop.stock.emptyItems') }}
      </div>

      <ul v-else class="mt-6 space-y-3">
        <li
          v-for="item in items"
          :key="item.id"
          class="rounded-lg bg-default p-4 ring ring-default"
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex min-w-0 items-center gap-3">
              <div class="w-20 shrink-0 overflow-hidden rounded-md">
                <ShopItemImage :src="item.imageUrl" :alt="itemName(item)" />
              </div>
              <div class="min-w-0">
                <h3 class="truncate font-semibold">
                  <NuxtLink
                    :to="localePath(`/admin/shop/items/${item.id}`)"
                    class="hover:underline"
                  >
                    {{ itemName(item) }}
                  </NuxtLink>
                </h3>
                <p class="mt-1 text-xs text-muted">
                  {{ t(`shop.itemStatuses.${item.status}`) }}
                  ·
                  {{ t(`shop.itemTypes.${item.type}`) }}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <UBadge
                :color="
                  item.stock === null
                    ? 'neutral'
                    : item.stock <= 0
                      ? 'error'
                      : 'success'
                "
                variant="subtle"
              >
                {{
                  item.stock === null
                    ? t('adminShop.stock.stockUntracked')
                    : item.stock <= 0
                      ? t('adminShop.stock.outOfStock')
                      : t('adminShop.stock.stockValue', {
                          count: n(item.stock),
                        })
                }}
              </UBadge>
              <UButton
                v-if="can('shop_items_update')"
                :to="localePath(`/admin/shop/items/${item.id}/edit`)"
                size="sm"
                color="neutral"
                variant="soft"
                icon="i-lucide-pencil"
              >
                {{ t('adminShop.stock.editItem') }}
              </UButton>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <section v-if="can('shop_orders_read')" class="mt-10">
      <h2 class="text-2xl font-semibold">
        {{ t('adminShop.stock.movementsTitle') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('adminShop.stock.movementsDescription') }}
      </p>

      <div v-if="ordersPending" class="mt-6 space-y-3" aria-busy="true">
        <USkeleton v-for="index in 3" :key="index" class="h-20 rounded-lg" />
        <p class="sr-only" role="status">{{ t('common.loading') }}</p>
      </div>

      <div
        v-else-if="!movements.length"
        class="mt-6 rounded-lg border border-dashed border-default px-6 py-12 text-center text-sm text-muted"
      >
        {{ t('adminShop.stock.movementsEmpty') }}
      </div>

      <ul v-else class="mt-6 space-y-3">
        <li
          v-for="order in movements"
          :key="order.id"
          class="rounded-lg bg-default p-4 ring ring-default"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="font-medium">{{ order.item.name }}</p>
              <p class="mt-1 text-xs text-muted">
                {{ t('adminShop.stock.movementDate') }}:
                {{ d(new Date(order.createdAt), 'short') }}
                ·
                {{
                  order.status === 'refunded'
                    ? t('adminShop.stock.movementRefunded')
                    : t('adminShop.stock.movementPurchased')
                }}
              </p>
            </div>
            <div class="flex items-center gap-3">
              <UBadge
                :color="order.status === 'refunded' ? 'success' : 'warning'"
                variant="subtle"
              >
                {{ order.status === 'refunded' ? '+' : '-' }}1
              </UBadge>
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
        </li>
      </ul>
    </section>
  </UContainer>
</template>
