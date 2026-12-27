<script setup lang="ts">
import type {
  AdminShopItem,
  ShopItemStatus,
  ShopItemType,
} from '#shared/types/shop'
import { pickTranslation } from '#shared/utils/translation'
import type { AdminResourceSearchable } from '~/types/admin-resource'

definePageMeta({
  requiredPermission: 'shop_items_read',
})

const { t, n, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const { value: queryValue } = useAdminResourceQuery()
const currentFilters = computed(() => ({
  search: queryValue('search'),
  status: queryValue('status', 'all'),
  type: queryValue('type', 'all'),
}))
const hasActiveFilters = computed(
  () =>
    Boolean(currentFilters.value.search) ||
    currentFilters.value.status !== 'all' ||
    currentFilters.value.type !== 'all',
)

const statusItems = computed(() => [
  { label: t('adminShop.items.allStatuses'), value: 'all' },
  ...(['active', 'inactive', 'discontinued'] as ShopItemStatus[]).map(
    (value) => ({ value, label: t(`shop.itemStatuses.${value}`) }),
  ),
])

const typeItems = computed(() => [
  { label: t('adminShop.items.allTypes'), value: 'all' },
  ...(
    [
      'coupon',
      'voucher',
      'gift_card',
      'physical_item',
      'other',
    ] as ShopItemType[]
  ).map((value) => ({ value, label: t(`shop.itemTypes.${value}`) })),
])

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    placeholder: t('adminShop.items.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-shop-items-search',
  },
  {
    type: 'select',
    key: 'status',
    ariaLabel: t('adminShop.items.statusFilter'),
    defaultValue: 'all',
    items: statusItems.value,
    dataTestId: 'admin-shop-items-status',
  },
  {
    type: 'select',
    key: 'type',
    ariaLabel: t('adminShop.items.typeFilter'),
    defaultValue: 'all',
    items: typeItems.value,
    dataTestId: 'admin-shop-items-type',
  },
])

const query = computed(() => {
  const filters = currentFilters.value

  return {
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.status !== 'all' ? { status: filters.status } : {}),
    ...(filters.type !== 'all' ? { type: filters.type } : {}),
  }
})

const {
  data: items,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminShopItem[]>('/api/admin/shop/items', { query })

function displayName(item: AdminShopItem): string {
  return (
    pickTranslation(item.translations, locale.value)?.name ??
    t('adminShop.detail.noTranslations')
  )
}

function displayLocale(item: AdminShopItem): string | null {
  return pickTranslation(item.translations, locale.value)?.locale ?? null
}

function statusColor(
  status: ShopItemStatus,
): 'success' | 'neutral' | 'warning' {
  if (status === 'active') {
    return 'success'
  }

  return status === 'discontinued' ? 'warning' : 'neutral'
}

useSeoMeta({ title: () => t('adminShop.items.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopItems') },
      ]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.items.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.items.description') }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton
          :to="localePath('/admin/shop')"
          color="neutral"
          variant="soft"
          icon="i-lucide-layout-dashboard"
        >
          {{ t('adminShop.eyebrow') }}
        </UButton>
        <UButton
          v-if="can('shop_items_create')"
          :to="localePath('/admin/shop/items/create')"
          icon="i-lucide-plus"
        >
          {{ t('adminShop.form.createTitle') }}
        </UButton>
      </div>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <div
      v-if="pending && !items?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-96 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('adminShop.items.errorTitle')"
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
        <UIcon
          :name="hasActiveFilters ? 'i-lucide-search-x' : 'i-lucide-gift'"
          class="size-6"
        />
      </span>
      <p class="mt-4 font-medium">
        {{
          hasActiveFilters
            ? t('adminShop.items.noResultsTitle')
            : t('adminShop.items.emptyTitle')
        }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          hasActiveFilters
            ? t('adminShop.items.noResultsDescription')
            : t('adminShop.items.emptyDescription')
        }}
      </p>
      <UButton
        v-if="can('shop_items_create')"
        class="mt-5"
        :to="localePath('/admin/shop/items/create')"
        icon="i-lucide-plus"
      >
        {{ t('adminShop.form.createTitle') }}
      </UButton>
    </div>

    <ul v-else class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex flex-col overflow-hidden rounded-lg bg-default ring ring-default"
      >
        <NuxtLink :to="localePath(`/admin/shop/items/${item.id}`)">
          <ShopItemImage
            :src="item.imageUrl"
            :alt="item.imageAlt ?? displayName(item)"
          />
        </NuxtLink>

        <div class="flex flex-1 flex-col p-5">
          <div class="flex flex-wrap gap-2">
            <UBadge
              :color="statusColor(item.status)"
              variant="subtle"
              size="sm"
            >
              {{ t(`shop.itemStatuses.${item.status}`) }}
            </UBadge>
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ t(`shop.itemTypes.${item.type}`) }}
            </UBadge>
            <UBadge
              v-if="displayLocale(item) && displayLocale(item) !== locale"
              color="warning"
              variant="subtle"
              size="sm"
            >
              {{ t(`locales.${displayLocale(item)}`) }}
            </UBadge>
          </div>

          <h2 class="mt-3 text-lg font-semibold">
            <NuxtLink
              :to="localePath(`/admin/shop/items/${item.id}`)"
              class="hover:underline"
            >
              {{ displayName(item) }}
            </NuxtLink>
          </h2>

          <div class="mt-3 space-y-1 text-sm">
            <p class="font-semibold text-primary">
              {{ t('adminShop.items.pointsPrice', { points: n(item.price) }) }}
            </p>
            <p class="text-muted">
              {{
                item.stock === null
                  ? t('adminShop.items.stockUntracked')
                  : t('adminShop.items.stockValue', { stock: n(item.stock) })
              }}
            </p>
            <p class="text-xs text-muted">
              {{
                t('adminShop.items.translationCount', {
                  count: item.translations.length,
                })
              }}
            </p>
          </div>

          <div class="mt-4 flex flex-wrap gap-2 border-t border-default pt-4">
            <UButton
              :to="localePath(`/admin/shop/items/${item.id}`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-eye"
            >
              {{ t('shop.actions.viewDetails') }}
            </UButton>
            <UButton
              v-if="can('shop_items_update')"
              :to="localePath(`/admin/shop/items/${item.id}/edit`)"
              size="sm"
              color="neutral"
              variant="ghost"
              icon="i-lucide-pencil"
            >
              {{ t('roles.actions.edit') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
