<script setup lang="ts">
import type { PublicCategory } from '#shared/types/categories'
import type { PublicReviewSummary } from '#shared/types/reviews'

const route = useRoute()
const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const initialCategory =
  typeof route.query.category === 'string' ? route.query.category : 'all'

const search = ref('')
const appliedSearch = ref('')
const category = ref(initialCategory)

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

watch(locale, () => {
  category.value = 'all'
})

const {
  data: categories,
  pending: categoriesPending,
  error: categoriesError,
  refresh: refreshCategories,
} = useLazyFetch<PublicCategory[]>('/api/categories', {
  query: { locale },
})

const categoryItems = computed(() => [
  { label: t('reviews.filters.allCategories'), value: 'all' },
  ...(categories.value ?? []).map((item) => ({
    label: item.name,
    value: item.slug,
  })),
])

const query = computed(() => ({
  locale: locale.value,
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
  ...(category.value !== 'all' ? { category: category.value } : {}),
}))

const {
  data: reviews,
  pending,
  error,
  refresh,
} = useLazyFetch<PublicReviewSummary[]>('/api/reviews', { query })

const hasActiveFilters = computed(
  () => Boolean(appliedSearch.value) || category.value !== 'all',
)

function clearFilters() {
  search.value = ''
  appliedSearch.value = ''
  category.value = 'all'
}

function selectCategory(slug: string) {
  category.value = slug
}

const gridClass = 'grid grid-cols-1 gap-6 @2xl:grid-cols-2 @4xl:grid-cols-3'

useSeoMeta({
  title: () => t('reviews.meta.title'),
  description: () => t('reviews.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.reviews') }]"
    />

    <section class="max-w-3xl">
      <h1 class="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        {{ t('reviews.hero.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('reviews.hero.description') }}
      </p>
    </section>

    <section
      class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
      :aria-label="t('reviews.filters.label')"
    >
      <UInput
        v-model="search"
        icon="i-lucide-search"
        type="search"
        :aria-label="t('reviews.filters.searchLabel')"
        :placeholder="t('reviews.filters.searchPlaceholder')"
        class="w-full sm:max-w-md"
      />
      <USelect
        v-model="category"
        :items="categoryItems"
        :aria-label="t('reviews.filters.categoryLabel')"
        :disabled="categoriesPending"
        class="w-full sm:w-64"
      />
      <UButton
        v-if="hasActiveFilters"
        color="neutral"
        variant="ghost"
        icon="i-lucide-x"
        class="w-full sm:ms-auto sm:w-auto"
        @click="clearFilters"
      >
        {{ t('reviews.filters.clear') }}
      </UButton>
    </section>

    <div
      class="@container mt-10 grid gap-8 @6xl:grid-cols-[minmax(0,1fr)_18rem]"
    >
      <section class="min-w-0 @container" :aria-label="t('reviews.list.label')">
        <div
          v-if="reviews?.length && !pending"
          class="mb-4 flex items-center gap-2 text-sm text-muted"
          role="status"
          aria-live="polite"
        >
          <UIcon name="i-lucide-newspaper" class="size-4" />
          {{ t('reviews.list.count', { count: n(reviews.length) }) }}
        </div>

        <div v-if="pending && !reviews?.length">
          <ul :class="gridClass" aria-busy="true">
            <li v-for="index in 6" :key="index">
              <USkeleton class="h-80 w-full rounded-lg" />
            </li>
          </ul>
          <p class="sr-only" role="status">
            {{ t('reviews.list.loading') }}
          </p>
        </div>

        <UAlert
          v-else-if="error"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :title="t('reviews.list.errorTitle')"
          :description="getErrorMessage(error)"
        >
          <template #actions>
            <UButton color="error" variant="soft" @click="refresh()">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </UAlert>

        <div
          v-else-if="reviews?.length"
          :class="gridClass"
          class="motion-stagger"
          :aria-busy="pending"
        >
          <article v-for="review in reviews" :key="review.id" class="h-full">
            <UCard
              :ui="{
                root: 'motion-card group relative flex h-full flex-col overflow-hidden transition-colors hover:bg-elevated/50 focus-within:ring-2 focus-within:ring-primary',
                body: 'flex flex-1 flex-col p-0 sm:p-0',
              }"
            >
              <div class="relative">
                <ReviewCover
                  :src="review.coverImageUrl"
                  :alt="review.coverImageAlt ?? review.title"
                />
                <UBadge
                  v-if="review.locale !== locale"
                  color="neutral"
                  variant="solid"
                  size="sm"
                  icon="i-lucide-languages"
                  class="absolute top-3 end-3"
                >
                  {{
                    t('reviews.fallbackBadge', {
                      locale: t(`locales.${review.locale}`),
                    })
                  }}
                </UBadge>
              </div>

              <div class="flex flex-1 flex-col gap-3 p-5">
                <p class="flex items-center gap-1.5 text-xs text-muted">
                  <UIcon name="i-lucide-calendar-days" class="size-3.5" />
                  <span>
                    {{
                      t('reviews.card.published', {
                        date: d(new Date(review.publishedAt), 'short'),
                      })
                    }}
                  </span>
                </p>

                <h2 class="text-lg leading-7 font-semibold text-balance">
                  <NuxtLink
                    :to="localePath(`/reviews/${review.slug}`)"
                    class="text-highlighted focus:outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {{ review.title }}
                  </NuxtLink>
                </h2>

                <p class="line-clamp-3 text-sm leading-6 text-muted">
                  {{ review.description }}
                </p>

                <ul
                  v-if="review.categories.length"
                  class="flex flex-wrap gap-1.5"
                  :aria-label="t('reviews.card.categoriesLabel')"
                >
                  <li v-for="item in review.categories" :key="item.id">
                    <UBadge color="primary" variant="subtle" size="sm">
                      {{ item.name }}
                    </UBadge>
                  </li>
                </ul>

                <span
                  class="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-primary group-hover:underline"
                >
                  {{ t('reviews.card.read') }}
                  <UIcon
                    name="i-lucide-arrow-right"
                    class="size-4 rtl:hidden"
                  />
                  <UIcon name="i-lucide-arrow-left" class="size-4 ltr:hidden" />
                </span>
              </div>
            </UCard>
          </article>
        </div>

        <div
          v-else-if="hasActiveFilters"
          class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-16 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-search-x" class="size-6" />
          </span>
          <p class="mt-4 font-medium">
            {{ t('reviews.list.noResultsTitle') }}
          </p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('reviews.list.noResultsDescription') }}
          </p>
          <UButton
            color="neutral"
            variant="soft"
            icon="i-lucide-x"
            class="mt-5"
            @click="clearFilters"
          >
            {{ t('reviews.filters.clear') }}
          </UButton>
        </div>

        <div
          v-else
          class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-16 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-newspaper" class="size-6" />
          </span>
          <p class="mt-4 font-medium">{{ t('reviews.list.emptyTitle') }}</p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('reviews.list.emptyDescription') }}
          </p>
        </div>
      </section>

      <aside class="hidden @6xl:block" :aria-label="t('reviews.sidebar.label')">
        <div class="sticky top-24 space-y-6">
          <UCard :ui="{ body: 'p-5' }">
            <div class="flex items-center gap-2">
              <span
                class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-tags" class="size-4" />
              </span>
              <h2 class="font-semibold">
                {{ t('reviews.sidebar.categoriesTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('reviews.sidebar.categoriesDescription') }}
            </p>

            <div
              v-if="categoriesPending"
              class="mt-4 space-y-2"
              aria-busy="true"
            >
              <USkeleton
                v-for="index in 4"
                :key="index"
                class="h-9 w-full rounded-md"
              />
              <p class="sr-only" role="status">{{ t('common.loading') }}</p>
            </div>

            <UAlert
              v-else-if="categoriesError"
              class="mt-4"
              color="error"
              variant="soft"
              icon="i-lucide-circle-alert"
              :description="t('reviews.sidebar.categoriesError')"
            >
              <template #actions>
                <UButton
                  color="error"
                  variant="soft"
                  size="xs"
                  @click="refreshCategories()"
                >
                  {{ t('common.retry') }}
                </UButton>
              </template>
            </UAlert>

            <ul v-else-if="categories?.length" class="mt-4 space-y-1">
              <li>
                <UButton
                  block
                  color="primary"
                  :variant="category === 'all' ? 'soft' : 'ghost'"
                  icon="i-lucide-list"
                  class="justify-start"
                  :aria-pressed="category === 'all'"
                  @click="selectCategory('all')"
                >
                  {{ t('reviews.filters.allCategories') }}
                </UButton>
              </li>
              <li v-for="item in categories" :key="item.id">
                <UButton
                  block
                  color="primary"
                  :variant="category === item.slug ? 'soft' : 'ghost'"
                  icon="i-lucide-tag"
                  class="justify-start"
                  :aria-pressed="category === item.slug"
                  @click="selectCategory(item.slug)"
                >
                  {{ item.name }}
                </UButton>
              </li>
            </ul>

            <p v-else class="mt-4 text-sm text-muted">
              {{ t('reviews.sidebar.categoriesEmpty') }}
            </p>
          </UCard>

          <UCard :ui="{ body: 'p-5' }">
            <div class="flex items-center gap-2">
              <span
                class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-compass" class="size-4" />
              </span>
              <h2 class="font-semibold">
                {{ t('reviews.sidebar.exploreTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('reviews.sidebar.exploreDescription') }}
            </p>
            <div class="mt-4 space-y-2">
              <UButton
                :to="localePath('/products')"
                color="neutral"
                variant="soft"
                block
                icon="i-lucide-package"
              >
                {{ t('navigation.items.products') }}
              </UButton>
              <UButton
                :to="localePath('/shop')"
                color="neutral"
                variant="soft"
                block
                icon="i-lucide-gift"
              >
                {{ t('navigation.items.shop') }}
              </UButton>
            </div>
          </UCard>
        </div>
      </aside>
    </div>
  </UContainer>
</template>
