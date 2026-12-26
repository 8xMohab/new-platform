<script setup lang="ts">
import type { AdminCategory } from '#shared/types/categories'
import { pickTranslation } from '#shared/utils/translation'

interface DashboardEntry {
  key: string
  to: string
  icon: string
}

interface DashboardGroup {
  key: string
  entries: DashboardEntry[]
}

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { user, can } = usePermissions()
const { displayName, roleLabel } = useAuthDisplay()

const canReadCategories = computed(() => can('categories_read'))
const requestFetch = useRequestFetch()

const { data: categories, pending: categoriesPending } = useLazyAsyncData(
  'admin-dashboard-categories',
  async () => {
    if (!canReadCategories.value) {
      return []
    }

    return requestFetch<AdminCategory[]>('/api/admin/categories')
  },
)

const groups = computed<DashboardGroup[]>(() => {
  const result: DashboardGroup[] = []

  function add(key: string, entries: (DashboardEntry | null)[]) {
    const available = entries.filter(
      (entry): entry is DashboardEntry => entry !== null,
    )

    if (available.length) {
      result.push({ key, entries: available })
    }
  }

  add('catalog', [
    can('products_read')
      ? { key: 'products', to: '/admin/products', icon: 'i-lucide-package' }
      : null,
    can('categories_read')
      ? { key: 'categories', to: '/admin/categories', icon: 'i-lucide-tags' }
      : null,
  ])

  add('content', [
    can('reviews_read')
      ? { key: 'reviews', to: '/admin/reviews', icon: 'i-lucide-newspaper' }
      : null,
    can('media_read')
      ? { key: 'media', to: '/admin/media', icon: 'i-lucide-images' }
      : null,
  ])

  add('site', [
    can('site_control_read')
      ? {
          key: 'siteControl',
          to: '/admin/site-control',
          icon: 'i-lucide-construction',
        }
      : null,
    can('announcements_read')
      ? {
          key: 'announcements',
          to: '/admin/announcements',
          icon: 'i-lucide-megaphone',
        }
      : null,
  ])

  add('verification', [
    can('batches_read')
      ? { key: 'batches', to: '/admin/batches', icon: 'i-lucide-boxes' }
      : null,
    can('verifications_read')
      ? {
          key: 'verifications',
          to: '/admin/verifications',
          icon: 'i-lucide-shield-check',
        }
      : null,
    can('verifications_read')
      ? {
          key: 'invalidations',
          to: '/admin/invalidations',
          icon: 'i-lucide-shield-off',
        }
      : null,
  ])

  const canAccessShop =
    can('shop_items_read') ||
    can('shop_items_create') ||
    can('shop_items_update') ||
    can('shop_items_archive') ||
    can('shop_items_delete') ||
    can('shop_orders_read') ||
    can('shop_orders_refund') ||
    can('user_inventory_read') ||
    can('user_inventory_update') ||
    can('user_transactions_read') ||
    can('loyalty_transactions_adjust')

  add('loyalty', [
    canAccessShop
      ? { key: 'shop', to: '/admin/shop', icon: 'i-lucide-store' }
      : null,
    can('shop_items_read')
      ? { key: 'shopItems', to: '/admin/shop/items', icon: 'i-lucide-gift' }
      : null,
    can('shop_orders_read')
      ? {
          key: 'shopOrders',
          to: '/admin/shop/orders',
          icon: 'i-lucide-receipt-text',
        }
      : null,
    can('user_inventory_read')
      ? {
          key: 'shopInventory',
          to: '/admin/shop/inventory',
          icon: 'i-lucide-package-check',
        }
      : null,
    can('user_transactions_read') || can('loyalty_transactions_adjust')
      ? {
          key: 'shopTransactions',
          to: '/admin/shop/transactions',
          icon: 'i-lucide-book-open-text',
        }
      : null,
    can('shop_items_read')
      ? {
          key: 'shopStock',
          to: '/admin/shop/stock',
          icon: 'i-lucide-warehouse',
        }
      : null,
    can('verifications_read')
      ? { key: 'claims', to: '/admin/claims', icon: 'i-lucide-badge-check' }
      : null,
  ])

  add('administration', [
    can('users_read')
      ? { key: 'users', to: '/admin/users', icon: 'i-lucide-users' }
      : null,
    can('roles_read')
      ? { key: 'roles', to: '/admin/roles', icon: 'i-lucide-key-round' }
      : null,
  ])

  add('settings', [
    {
      key: 'profile',
      to: '/account/profile',
      icon: 'i-lucide-user-pen',
    },
  ])

  return result
})

function categoryName(category: AdminCategory): string {
  return (
    pickTranslation(category.translations, locale.value)?.name ??
    t('categories.management.noTranslations')
  )
}

useSeoMeta({
  title: () => t('admin.meta.title'),
  description: () => t('admin.meta.description'),
})
</script>

<template>
  <UContainer class="py-12">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">{{ t('admin.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('admin.title', { name: displayName }) }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('admin.description') }}
        </p>
      </div>
      <UBadge color="primary" variant="soft" size="lg">
        <UIcon name="i-lucide-shield-check" class="size-4" />
        {{ roleLabel }}
      </UBadge>
    </div>

    <div class="motion-stagger mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.status') }}</p>
        <p class="mt-2 text-lg font-semibold">
          {{ user ? t(`auth.status.${user.status}`) : '' }}
        </p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.role') }}</p>
        <p class="mt-2 text-lg font-semibold">{{ roleLabel }}</p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.permissions') }}</p>
        <p class="mt-2 text-lg font-semibold">
          {{
            user?.isRoot
              ? t('admin.values.allPermissions')
              : (user?.permissions.length ?? 0)
          }}
        </p>
      </UCard>
    </div>

    <section class="mt-12" aria-labelledby="admin-quick-access-heading">
      <h2 id="admin-quick-access-heading" class="text-2xl font-semibold">
        {{ t('admin.quickAccess.title') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('admin.quickAccess.description') }}
      </p>

      <div class="mt-8 space-y-8">
        <section
          v-for="group in groups"
          :key="group.key"
          :aria-labelledby="`admin-group-${group.key}`"
        >
          <h3
            :id="`admin-group-${group.key}`"
            class="text-sm font-semibold tracking-wide text-muted uppercase"
          >
            {{ t(`admin.groups.${group.key}.title`) }}
          </h3>

          <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <NuxtLink
              v-for="entry in group.entries"
              :key="entry.key"
              :to="localePath(entry.to)"
              class="group"
            >
              <UCard
                class="motion-card h-full transition-colors group-hover:bg-elevated/50"
              >
                <div class="flex items-start justify-between gap-3">
                  <div
                    class="motion-icon rounded-lg bg-primary/10 p-3 text-primary"
                  >
                    <UIcon :name="entry.icon" class="block size-6" />
                  </div>
                  <UIcon
                    name="i-lucide-arrow-up-right"
                    class="motion-arrow size-5 text-dimmed transition-colors group-hover:text-primary"
                  />
                </div>
                <h4 class="mt-4 text-lg font-semibold">
                  {{ t(`admin.entries.${entry.key}.title`) }}
                </h4>
                <p class="mt-2 text-sm leading-6 text-muted">
                  {{ t(`admin.entries.${entry.key}.description`) }}
                </p>
              </UCard>
            </NuxtLink>
          </div>
        </section>
      </div>
    </section>

    <section
      v-if="categoriesPending || categories?.length"
      class="mt-12"
      aria-labelledby="admin-categories-heading"
    >
      <h2 id="admin-categories-heading" class="text-2xl font-semibold">
        {{ t('admin.categories.title') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('admin.categories.description') }}
      </p>

      <ul
        v-if="categoriesPending"
        class="mt-6 flex flex-wrap gap-2"
        aria-busy="true"
      >
        <li v-for="index in 4" :key="index">
          <USkeleton class="h-8 w-28 rounded-md" />
        </li>
        <li class="sr-only" role="status">{{ t('common.loading') }}</li>
      </ul>

      <ul v-else class="mt-6 flex flex-wrap gap-2">
        <li v-for="category in categories" :key="category.id">
          <UButton
            :to="localePath(`/admin/categories/${category.id}`)"
            color="neutral"
            variant="soft"
            size="sm"
            icon="i-lucide-tag"
            :trailing-icon="!category.status ? 'i-lucide-archive' : undefined"
          >
            {{ categoryName(category) }}
          </UButton>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
