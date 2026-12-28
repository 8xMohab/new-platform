<script setup lang="ts">
import { resolveComponent } from 'vue'
import type { AdminResourceSearchable } from '~/types/admin-resource'
import type { AdminProduct } from '#shared/types/products'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'products_read',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()
const editLinkComponent = resolveComponent('NuxtLink')

const {
  data: products,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminProduct[]>('/api/admin/products', {
  query: { locale },
})

const { value: queryValue } = useAdminResourceQuery()

const currentFilters = computed(() => ({
  search: queryValue('search'),
  brand: queryValue('brand', 'all'),
  category: queryValue('category', 'all'),
  status: queryValue('status', 'all'),
  translation: queryValue('translation', 'all'),
  image: queryValue('image', 'all'),
}))

const collator = computed(() => new Intl.Collator(locale.value))

const brandItems = computed(() => {
  const brands = new Set(
    (products.value ?? [])
      .map((product) => product.brand.trim())
      .filter(Boolean),
  )

  return [
    { label: t('products.filters.allBrands'), value: 'all' },
    ...[...brands]
      .sort((first, second) => collator.value.compare(first, second))
      .map((brand) => ({ label: brand, value: brand })),
  ]
})

const categoryItems = computed(() => {
  const categories = new Map<string, string>()

  for (const product of products.value ?? []) {
    for (const category of product.categories) {
      categories.set(category.id, category.name)
    }
  }

  return [
    { label: t('products.filters.allCategories'), value: 'all' },
    ...[...categories.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((first, second) =>
        collator.value.compare(first.label, second.label),
      ),
  ]
})

const statusItems = computed(() => [
  { label: t('products.filters.allStatuses'), value: 'all' },
  { label: t('products.management.active'), value: 'active' },
  { label: t('products.management.archived'), value: 'archived' },
])

const translationItems = computed(() => [
  { label: t('products.filters.allLocales'), value: 'all' },
  { label: t('locales.en'), value: 'en' },
  { label: t('locales.ar'), value: 'ar' },
])

const imageItems = computed(() => [
  { label: t('products.filters.allImages'), value: 'all' },
  { label: t('products.filters.withImage'), value: 'with' },
  { label: t('products.filters.withoutImage'), value: 'without' },
])

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    label: t('products.filters.searchLabel'),
    ariaLabel: t('products.filters.searchLabel'),
    placeholder: t('products.management.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-products-search',
  },
  {
    type: 'select',
    key: 'brand',
    label: t('products.filters.brandLabel'),
    ariaLabel: t('products.filters.brandLabel'),
    defaultValue: 'all',
    items: brandItems.value,
    dataTestId: 'admin-products-brand',
  },
  {
    type: 'select',
    key: 'category',
    label: t('products.filters.categoryLabel'),
    ariaLabel: t('products.filters.categoryLabel'),
    defaultValue: 'all',
    items: categoryItems.value,
    dataTestId: 'admin-products-category',
  },
  {
    type: 'select',
    key: 'status',
    label: t('products.filters.statusLabel'),
    ariaLabel: t('products.filters.statusLabel'),
    defaultValue: 'all',
    items: statusItems.value,
    dataTestId: 'admin-products-status',
  },
  {
    type: 'select',
    key: 'translation',
    label: t('products.filters.localeLabel'),
    ariaLabel: t('products.filters.localeLabel'),
    defaultValue: 'all',
    items: translationItems.value,
    dataTestId: 'admin-products-translation',
  },
  {
    type: 'select',
    key: 'image',
    label: t('products.filters.imageLabel'),
    ariaLabel: t('products.filters.imageLabel'),
    defaultValue: 'all',
    items: imageItems.value,
    dataTestId: 'admin-products-image',
  },
])

function displayName(product: AdminProduct): string {
  return (
    pickTranslation(product.translations, locale.value)?.name ?? product.brand
  )
}

const filteredProducts = computed(() => {
  const filters = currentFilters.value
  const term = filters.search.trim().toLocaleLowerCase()

  return (products.value ?? []).filter((product) => {
    if (filters.brand !== 'all' && product.brand !== filters.brand) {
      return false
    }

    if (
      filters.category !== 'all' &&
      !product.categories.some((category) => category.id === filters.category)
    ) {
      return false
    }

    if (filters.status === 'active' && !product.status) {
      return false
    }

    if (filters.status === 'archived' && product.status) {
      return false
    }

    if (
      filters.translation !== 'all' &&
      !product.translations.some(
        (translation) => translation.locale === filters.translation,
      )
    ) {
      return false
    }

    if (filters.image === 'with' && !product.imageUrl) {
      return false
    }

    if (filters.image === 'without' && product.imageUrl) {
      return false
    }

    if (!term) {
      return true
    }

    return [
      product.sku,
      product.brand,
      ...product.categories.map((category) => category.name),
      ...product.translations.flatMap((translation) => [
        translation.name,
        translation.slug,
        translation.description,
      ]),
    ].some((value) => value.toLocaleLowerCase().includes(term))
  })
})

useSeoMeta({ title: () => t('products.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.products') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('products.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('products.management.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('products.management.description') }}
        </p>
      </div>

      <UButton
        v-if="can('products_create')"
        :to="localePath('/admin/products/create')"
        icon="i-lucide-plus"
      >
        {{ t('products.actions.create') }}
      </UButton>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <div
      v-if="pending && !products?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-72 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('products.management.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!products?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-package" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('products.management.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('products.management.emptyDescription') }}
      </p>
      <UButton
        v-if="can('products_create')"
        class="mt-6"
        :to="localePath('/admin/products/create')"
        icon="i-lucide-plus"
      >
        {{ t('products.actions.create') }}
      </UButton>
    </div>

    <div
      v-else-if="!filteredProducts.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search-x" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{ t('products.management.noResultsTitle') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('products.management.noResultsDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="product in filteredProducts" :key="product.id">
        <component
          :is="can('products_update') ? editLinkComponent : 'div'"
          v-bind="
            can('products_update')
              ? { to: localePath(`/admin/products/${product.id}/edit`) }
              : {}
          "
          class="group flex h-full flex-col gap-4 overflow-hidden rounded-lg bg-default p-5 ring ring-default"
          :class="{
            'transition-colors hover:bg-elevated/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary':
              can('products_update'),
          }"
        >
          <div
            class="-mx-5 -mt-5 border-b border-default bg-elevated"
            data-testid="admin-product-image"
          >
            <ProductImage
              :src="product.imageUrl"
              :alt="product.imageAlt ?? displayName(product)"
            />
          </div>

          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="text-xs font-medium text-muted">
                {{ t('products.management.sku') }}: {{ product.sku }}
              </p>
              <h2 class="mt-1 truncate text-lg font-semibold text-highlighted">
                {{ displayName(product) }}
              </h2>
              <p class="text-sm text-muted">{{ product.brand }}</p>
            </div>

            <UBadge
              :color="product.status ? 'success' : 'neutral'"
              variant="subtle"
              class="shrink-0"
            >
              {{
                product.status
                  ? t('products.management.active')
                  : t('products.management.archived')
              }}
            </UBadge>
          </div>

          <div class="flex flex-wrap gap-1.5">
            <UBadge
              v-for="translation in product.translations"
              :key="translation.locale"
              color="neutral"
              variant="subtle"
              size="sm"
            >
              {{ t(`locales.${translation.locale}`) }}
            </UBadge>
            <UBadge
              v-if="!product.translations.length"
              color="warning"
              variant="subtle"
              size="sm"
            >
              {{ t('products.management.noTranslations') }}
            </UBadge>
            <UBadge
              v-for="category in product.categories"
              :key="category.id"
              color="primary"
              variant="subtle"
              size="sm"
            >
              {{ category.name }}
            </UBadge>
          </div>

          <div
            class="mt-auto flex items-center justify-between border-t border-default pt-4 text-xs text-muted"
          >
            <span>{{
              t('products.management.updated', {
                date: d(new Date(product.updatedAt), 'short'),
              })
            }}</span>
            <span
              v-if="can('products_update')"
              class="flex items-center gap-1 font-medium text-primary group-hover:underline"
            >
              {{ t('products.management.edit') }}
              <UIcon name="i-lucide-arrow-right" class="size-3.5 rtl:hidden" />
              <UIcon name="i-lucide-arrow-left" class="size-3.5 ltr:hidden" />
            </span>
          </div>
        </component>
      </li>
    </ul>
  </UContainer>
</template>
