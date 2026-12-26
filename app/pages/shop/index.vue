<script setup lang="ts">
import type { PublicShopItem } from '#shared/types/shop'

const { t, n, locale } = useI18n()
const localePath = useLocalePath()
const { user } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: items,
  pending,
  error,
  refresh,
} = useLazyFetch<PublicShopItem[]>('/api/shop/items', {
  query: { locale },
})

const isCustomer = computed(() => Boolean(user.value && !user.value.staff))

function stockLabel(item: PublicShopItem): string {
  if (item.stock === null) {
    return t('shop.stock.untracked')
  }

  if (item.stock <= 0) {
    return t('shop.stock.outOfStock')
  }

  return t('shop.stock.available', { count: n(item.stock) })
}

useSeoMeta({
  title: () => t('shop.meta.title'),
  description: () => t('shop.meta.description'),
})
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.shop') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">{{ t('shop.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('shop.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('shop.description') }}
        </p>
      </div>

      <div v-if="user" class="flex flex-wrap items-center gap-2">
        <UBadge v-if="isCustomer" color="primary" variant="subtle" size="lg">
          <UIcon name="i-lucide-coins" class="size-4" />
          {{ n(user.availablePoints) }}
        </UBadge>
        <UButton
          :to="localePath('/shop/orders')"
          color="neutral"
          variant="soft"
          icon="i-lucide-receipt-text"
        >
          {{ t('shop.actions.viewOrders') }}
        </UButton>
        <UButton
          v-if="isCustomer"
          :to="localePath('/account/inventory')"
          color="neutral"
          variant="soft"
          icon="i-lucide-package-check"
        >
          {{ t('shop.actions.viewInventory') }}
        </UButton>
      </div>
    </div>

    <div
      v-if="pending && !items?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-96 rounded-lg" />
      <p class="sr-only" role="status">{{ t('shop.loading') }}</p>
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('shop.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!items?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-gift" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('shop.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('shop.emptyDescription') }}
      </p>
    </div>

    <ul
      v-else
      class="motion-stagger mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="motion-card group flex flex-col overflow-hidden rounded-lg bg-default ring ring-default"
      >
        <NuxtLink :to="localePath(`/shop/${item.id}`)" class="block">
          <ShopItemImage
            :src="item.imageUrl"
            :alt="item.imageAlt ?? item.name"
          />
        </NuxtLink>

        <div class="flex flex-1 flex-col p-5">
          <div class="flex flex-wrap items-center gap-2">
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ t(`shop.itemTypes.${item.type}`) }}
            </UBadge>
            <UBadge
              :color="item.available ? 'success' : 'error'"
              variant="subtle"
              size="sm"
            >
              {{ stockLabel(item) }}
            </UBadge>
            <UBadge
              v-if="item.expiryEnabled"
              color="neutral"
              variant="subtle"
              size="sm"
            >
              <UIcon name="i-lucide-calendar-clock" class="size-3.5" />
              {{
                t('shop.detail.expiryBadge', {
                  days: n(item.expiryDays),
                })
              }}
            </UBadge>
            <UBadge
              v-if="item.locale !== locale"
              color="warning"
              variant="subtle"
              size="sm"
              :title="
                t('shop.fallbackNotice', {
                  locale: t(`locales.${item.locale}`),
                })
              "
            >
              <UIcon name="i-lucide-languages" class="size-3.5" />
              {{ t(`locales.${item.locale}`) }}
            </UBadge>
          </div>

          <h2 class="mt-3 text-lg font-semibold text-highlighted">
            <NuxtLink
              :to="localePath(`/shop/${item.id}`)"
              class="hover:underline"
            >
              {{ item.name }}
            </NuxtLink>
          </h2>
          <p class="mt-2 line-clamp-3 text-sm leading-6 text-muted">
            {{ item.description }}
          </p>

          <div class="mt-4 flex items-center justify-between gap-3">
            <p class="text-lg font-bold text-primary">
              {{ t('shop.detail.priceValue', { points: n(item.price) }) }}
            </p>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <UButton
              :to="localePath(`/shop/${item.id}`)"
              color="neutral"
              variant="soft"
              size="sm"
              icon="i-lucide-eye"
            >
              {{ t('shop.actions.viewDetails') }}
            </UButton>
            <UButton
              v-if="isCustomer && item.available"
              :to="{
                path: localePath('/shop/checkout'),
                query: { item: item.id },
              }"
              size="sm"
              icon="i-lucide-gift"
            >
              {{ t('shop.actions.redeem') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
