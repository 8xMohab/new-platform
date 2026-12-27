<script setup lang="ts">
import type { ReviewStatus } from '#shared/types/reviews'
import type { AdminResourceSearchable } from '~/types/admin-resource'

definePageMeta({
  requiredPermission: 'reviews_read',
})

interface AdminReviewTranslation {
  locale: string
  title: string
  slug: string
  description: string
  content: string
}

interface AdminReviewOptionCategory {
  id: string
  name: string
  slug: string
}

interface AdminReviewOptionProduct {
  id: string
  sku: string
  brand: string
  name: string
  status: boolean
}

interface AdminReview {
  id: string
  status: ReviewStatus
  coverImageUrl: string | null
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  translations: AdminReviewTranslation[]
  categories: AdminReviewOptionCategory[]
  products: AdminReviewOptionProduct[]
}

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: reviews,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminReview[]>('/api/admin/reviews', {
  query: { locale },
})

const { value: queryValue } = useAdminResourceQuery()

const currentFilters = computed(() => ({
  search: queryValue('search'),
  status: queryValue('status', 'all'),
  category: queryValue('category', 'all'),
}))

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    placeholder: t('reviews.management.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-reviews-search',
  },
  {
    type: 'select',
    key: 'status',
    ariaLabel: t('reviews.management.statusFilterLabel'),
    defaultValue: 'all',
    items: statusItems.value,
    dataTestId: 'admin-reviews-status',
  },
  {
    type: 'select',
    key: 'category',
    ariaLabel: t('reviews.management.categoryFilterLabel'),
    defaultValue: 'all',
    items: categoryItems.value,
    dataTestId: 'admin-reviews-category',
  },
])

const statusItems = computed(() => [
  { label: t('reviews.management.allStatuses'), value: 'all' },
  { label: t('reviews.status.draft'), value: 'draft' },
  { label: t('reviews.status.published'), value: 'published' },
  { label: t('reviews.status.archived'), value: 'archived' },
])

const categoryItems = computed(() => {
  const categories = new Map<string, string>()

  for (const review of reviews.value ?? []) {
    for (const category of review.categories) {
      categories.set(category.id, category.name)
    }
  }

  const collator = new Intl.Collator(locale.value)

  return [
    { label: t('reviews.management.allCategories'), value: 'all' },
    ...[...categories.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((first, second) => collator.compare(first.label, second.label)),
  ]
})

function displayTitle(review: AdminReview): string {
  return (
    review.translations.find((item) => item.locale === locale.value)?.title ??
    review.translations.find((item) => item.locale === 'en')?.title ??
    review.translations[0]?.title ??
    t('reviews.management.untitledReview')
  )
}

function displayDescription(review: AdminReview): string {
  return (
    review.translations.find((item) => item.locale === locale.value)
      ?.description ??
    review.translations.find((item) => item.locale === 'en')?.description ??
    review.translations[0]?.description ??
    ''
  )
}

function statusColor(status: ReviewStatus): 'success' | 'warning' | 'neutral' {
  if (status === 'published') {
    return 'success'
  }

  return status === 'draft' ? 'warning' : 'neutral'
}

const filteredReviews = computed(() => {
  const filters = currentFilters.value
  const term = filters.search.trim().toLocaleLowerCase()

  return (reviews.value ?? []).filter((review) => {
    if (filters.status !== 'all' && review.status !== filters.status) {
      return false
    }

    if (
      filters.category !== 'all' &&
      !review.categories.some((category) => category.id === filters.category)
    ) {
      return false
    }

    if (!term) {
      return true
    }

    return [
      ...review.translations.flatMap((translation) => [
        translation.title,
        translation.slug,
        translation.description,
      ]),
      ...review.categories.map((category) => category.name),
      ...review.products.flatMap((product) => [
        product.name,
        product.brand,
        product.sku,
      ]),
    ].some((value) => value.toLocaleLowerCase().includes(term))
  })
})

useSeoMeta({ title: () => t('reviews.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.reviews') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('reviews.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('reviews.management.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('reviews.management.description') }}
        </p>
      </div>

      <UButton
        v-if="can('reviews_create')"
        :to="localePath('/admin/reviews/create')"
        icon="i-lucide-plus"
      >
        {{ t('reviews.actions.create') }}
      </UButton>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <div
      v-if="pending && !reviews?.length"
      class="mt-8 grid gap-6 lg:grid-cols-2"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-52 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('reviews.management.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!reviews?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-newspaper" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('reviews.management.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('reviews.management.emptyDescription') }}
      </p>
      <UButton
        v-if="can('reviews_create')"
        class="mt-6"
        :to="localePath('/admin/reviews/create')"
        icon="i-lucide-plus"
      >
        {{ t('reviews.actions.create') }}
      </UButton>
    </div>

    <div
      v-else-if="!filteredReviews.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search-x" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{ t('reviews.management.noResultsTitle') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('reviews.management.noResultsDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 lg:grid-cols-2">
      <li
        v-for="review in filteredReviews"
        :key="review.id"
        class="flex flex-col gap-4 rounded-lg bg-default p-5 ring ring-default"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium text-muted">
              {{ t(`reviews.status.${review.status}`) }}
            </p>
            <h2 class="mt-1 truncate text-lg font-semibold text-highlighted">
              <NuxtLink
                :to="localePath(`/admin/reviews/${review.id}`)"
                class="hover:underline"
              >
                {{ displayTitle(review) }}
              </NuxtLink>
            </h2>
            <p class="mt-1 line-clamp-2 text-sm leading-6 text-muted">
              {{ displayDescription(review) }}
            </p>
          </div>

          <UBadge
            :color="statusColor(review.status)"
            variant="subtle"
            class="shrink-0"
          >
            {{ t(`reviews.status.${review.status}`) }}
          </UBadge>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <UBadge
            v-for="translation in review.translations"
            :key="translation.locale"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ t(`locales.${translation.locale}`) }}
          </UBadge>
          <UBadge
            v-if="!review.translations.length"
            color="warning"
            variant="subtle"
            size="sm"
          >
            {{ t('reviews.management.noTranslations') }}
          </UBadge>
          <UBadge
            v-for="category in review.categories"
            :key="category.id"
            color="primary"
            variant="subtle"
            size="sm"
          >
            {{ category.name }}
          </UBadge>
          <UBadge
            v-if="review.products.length"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{
              t('reviews.management.productsCount', {
                count: review.products.length,
              })
            }}
          </UBadge>
        </div>

        <div
          class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4"
        >
          <span class="text-xs text-muted">
            {{
              t('reviews.management.updated', {
                date: d(new Date(review.updatedAt), 'short'),
              })
            }}
          </span>

          <div class="flex flex-wrap items-center gap-2">
            <UButton
              :to="localePath(`/admin/reviews/${review.id}`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-eye"
            >
              {{ t('reviews.actions.view') }}
            </UButton>
            <UButton
              v-if="can('reviews_update')"
              :to="localePath(`/admin/reviews/${review.id}/edit`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-pencil"
            >
              {{ t('reviews.actions.edit') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
