<script setup lang="ts">
import type { PublicCategory } from '#shared/types/categories'

const { t, locale } = useI18n()
const localePath = useLocalePath()

const gridClass =
  'grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3 @6xl:grid-cols-4'

const sentinel = useTemplateRef<HTMLElement>('sentinel')

const feed = usePublicProducts()

useInfiniteScroll({
  sentinel,
  canLoad: () =>
    feed.hasMore.value &&
    !feed.loadingFirstPage.value &&
    !feed.loadMoreFailed.value,
  onLoadMore: feed.loadMore,
})

const {
  items,
  hasMore,
  isEmpty,
  loadingFirstPage,
  firstPageError,
  loadingMore,
  loadMoreFailed,
  retry,
} = feed

const {
  data: categories,
  pending: categoriesPending,
  error: categoriesError,
  refresh: refreshCategories,
} = useLazyFetch<PublicCategory[]>('/api/categories', {
  query: { locale },
})

useSeoMeta({
  title: () => t('products.meta.title'),
  description: () => t('products.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.products') }]"
    />

    <section class="max-w-3xl">
      <h1 class="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        {{ t('products.hero.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('products.hero.description') }}
      </p>
    </section>

    <div
      class="@container mt-10 grid gap-8 @6xl:grid-cols-[minmax(0,1fr)_18rem]"
    >
      <section
        class="min-w-0 @container"
        :aria-label="t('products.list.label')"
      >
        <div v-if="loadingFirstPage && !items.length">
          <ul :class="gridClass" aria-busy="true">
            <li v-for="index in 8" :key="index">
              <USkeleton class="aspect-3/4 w-full rounded-lg" />
            </li>
          </ul>
          <p class="sr-only" role="status">
            {{ t('products.list.loading') }}
          </p>
        </div>

        <UAlert
          v-else-if="firstPageError && !items.length"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :title="t('products.list.errorTitle')"
          :description="t('products.list.errorDescription')"
        >
          <template #actions>
            <UButton color="error" variant="soft" @click="retry">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </UAlert>

        <div
          v-else-if="isEmpty"
          class="rounded-lg border border-dashed border-default px-6 py-16 text-center"
        >
          <span
            class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-package" class="size-6" />
          </span>
          <p class="mt-4 font-medium">{{ t('products.list.emptyTitle') }}</p>
          <p class="mt-1 text-sm leading-6 text-muted">
            {{ t('products.list.emptyDescription') }}
          </p>
        </div>

        <template v-else>
          <ul :class="gridClass" class="motion-stagger">
            <li v-for="product in items" :key="product.id" class="min-w-0">
              <ProductCard :product="product" />
            </li>
          </ul>

          <div
            ref="sentinel"
            class="mt-12 flex min-h-10 justify-center"
            aria-live="polite"
          >
            <p v-if="loadingMore" class="text-sm text-muted">
              {{ t('products.list.loading') }}
            </p>

            <UAlert
              v-else-if="loadMoreFailed"
              color="error"
              variant="soft"
              icon="i-lucide-circle-alert"
              :title="t('products.list.loadErrorTitle')"
            >
              <template #actions>
                <UButton color="error" variant="soft" @click="retry">
                  {{ t('common.retry') }}
                </UButton>
              </template>
            </UAlert>

            <p v-else-if="!hasMore" class="text-sm text-muted">
              {{ t('products.list.end') }}
            </p>
          </div>
        </template>
      </section>

      <aside
        class="hidden @6xl:block"
        :aria-label="t('products.sidebar.label')"
      >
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
                {{ t('products.sidebar.categoriesTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('products.sidebar.categoriesDescription') }}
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
              :description="t('products.sidebar.categoriesError')"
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
              <li v-for="category in categories" :key="category.id">
                <NuxtLink
                  :to="localePath(`/categories/${category.slug}`)"
                  class="group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-highlighted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span class="flex min-w-0 items-center gap-2">
                    <UIcon
                      name="i-lucide-tag"
                      class="size-4 shrink-0 text-dimmed"
                    />
                    <span class="truncate">{{ category.name }}</span>
                  </span>
                  <UIcon
                    name="i-lucide-chevron-right"
                    class="motion-arrow size-4 shrink-0 text-dimmed rtl:hidden"
                  />
                  <UIcon
                    name="i-lucide-chevron-left"
                    class="motion-arrow size-4 shrink-0 text-dimmed ltr:hidden"
                  />
                </NuxtLink>
              </li>
            </ul>

            <p v-else class="mt-4 text-sm text-muted">
              {{ t('products.sidebar.categoriesEmpty') }}
            </p>
          </UCard>

          <UCard :ui="{ body: 'p-5' }">
            <div class="flex items-center gap-2">
              <span
                class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-newspaper" class="size-4" />
              </span>
              <h2 class="font-semibold">
                {{ t('products.sidebar.reviewsTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('products.sidebar.reviewsDescription') }}
            </p>
            <UButton
              :to="localePath('/reviews')"
              color="neutral"
              variant="soft"
              block
              icon="i-lucide-newspaper"
              class="mt-4"
            >
              {{ t('products.sidebar.reviewsAction') }}
            </UButton>
          </UCard>

          <UCard :ui="{ body: 'p-5' }">
            <div class="flex items-center gap-2">
              <span
                class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-gift" class="size-4" />
              </span>
              <h2 class="font-semibold">
                {{ t('products.sidebar.shopTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('products.sidebar.shopDescription') }}
            </p>
            <UButton
              :to="localePath('/shop')"
              color="neutral"
              variant="soft"
              block
              icon="i-lucide-shopping-bag"
              class="mt-4"
            >
              {{ t('products.sidebar.shopAction') }}
            </UButton>
          </UCard>
        </div>
      </aside>
    </div>
  </UContainer>
</template>
