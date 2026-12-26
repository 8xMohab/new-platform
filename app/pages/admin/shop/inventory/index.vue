<script setup lang="ts">
import type { AdminInventoryItem, InventoryStatus } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'user_inventory_read',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const search = ref('')
const appliedSearch = ref('')
const statusFilter = ref<'all' | InventoryStatus>('all')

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
  { label: t('adminShop.inventory.allStatuses'), value: 'all' },
  ...(['available', 'redeemed', 'expired', 'revoked'] as InventoryStatus[]).map(
    (value) => ({ value, label: t(`shop.inventoryStatuses.${value}`) }),
  ),
])

const query = computed(() => ({
  locale: locale.value,
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(statusFilter.value !== 'all' ? { status: statusFilter.value } : {}),
}))

const {
  data: items,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminInventoryItem[]>('/api/admin/shop/inventory', {
  query,
})

function statusColor(
  status: InventoryStatus,
): 'success' | 'primary' | 'error' | 'neutral' {
  if (status === 'available') {
    return 'success'
  }

  if (status === 'redeemed') {
    return 'primary'
  }

  return status === 'expired' ? 'error' : 'neutral'
}

useSeoMeta({ title: () => t('adminShop.inventory.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopInventory') },
      ]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.inventory.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('adminShop.inventory.description') }}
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
        :placeholder="t('adminShop.inventory.searchPlaceholder')"
        data-testid="admin-shop-inventory-search"
      />
      <USelect
        v-model="statusFilter"
        :items="statusItems"
        :aria-label="t('adminShop.inventory.statusFilter')"
        class="w-full"
        data-testid="admin-shop-inventory-status"
      />
    </div>

    <div
      v-if="pending && !items?.length"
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
      :title="t('adminShop.inventory.errorTitle')"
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
          :name="
            appliedSearch || statusFilter !== 'all'
              ? 'i-lucide-search-x'
              : 'i-lucide-package-check'
          "
          class="size-6"
        />
      </span>
      <p class="mt-4 font-medium">
        {{
          appliedSearch || statusFilter !== 'all'
            ? t('adminShop.inventory.noResultsTitle')
            : t('adminShop.inventory.emptyTitle')
        }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          appliedSearch || statusFilter !== 'all'
            ? t('adminShop.inventory.noResultsDescription')
            : t('adminShop.inventory.emptyDescription')
        }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-4 lg:grid-cols-2">
      <li
        v-for="item in items"
        :key="item.id"
        class="rounded-lg bg-default p-4 ring ring-default sm:p-5"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div class="w-full overflow-hidden rounded-lg sm:w-32">
            <ShopItemImage :src="item.itemImageUrl" :alt="item.itemName" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <h2 class="truncate text-lg font-semibold">
                <NuxtLink
                  :to="localePath(`/admin/shop/inventory/${item.id}`)"
                  class="hover:underline"
                >
                  {{ item.itemName }}
                </NuxtLink>
              </h2>
              <UBadge :color="statusColor(item.status)" variant="subtle">
                {{ t(`shop.inventoryStatuses.${item.status}`) }}
              </UBadge>
            </div>

            <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.inventory.customer') }}
                </dt>
                <dd class="mt-0.5 truncate font-medium">
                  {{
                    item.customer.fullName ||
                    item.customer.phone ||
                    item.customer.email
                  }}
                </dd>
              </div>
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.inventory.redemptionCode') }}
                </dt>
                <dd class="mt-0.5 font-mono text-xs" dir="ltr">
                  {{ item.redemptionCode ?? '—' }}
                </dd>
              </div>
              <div>
                <dt class="text-xs text-muted">
                  {{ t('adminShop.inventory.acquiredAt') }}
                </dt>
                <dd class="mt-0.5">
                  {{ d(new Date(item.acquiredAt), 'short') }}
                </dd>
              </div>
              <div v-if="item.expiresAt">
                <dt class="text-xs text-muted">
                  {{ t('adminShop.inventory.expiresAt') }}
                </dt>
                <dd class="mt-0.5">
                  {{ d(new Date(item.expiresAt), 'short') }}
                </dd>
              </div>
            </dl>

            <UButton
              class="mt-4"
              :to="localePath(`/admin/shop/inventory/${item.id}`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-eye"
            >
              {{ t('adminShop.inventory.view') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
