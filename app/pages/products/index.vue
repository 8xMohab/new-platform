<script setup lang="ts">
const { t } = useI18n()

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

useSeoMeta({
  title: () => t('products.meta.title'),
  description: () => t('products.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <section class="max-w-3xl">
      <h1 class="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        {{ t('products.hero.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('products.hero.description') }}
      </p>
    </section>

    <section class="mt-10 @container" :aria-label="t('products.list.label')">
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
  </UContainer>
</template>
