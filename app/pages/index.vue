<script setup lang="ts">
import type { PublicCategory } from '#shared/types/categories'
import type { PublicProductPage } from '#shared/types/products'
import type { PublicReviewSummary } from '#shared/types/reviews'

definePageMeta({
  middleware: 'home',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()

const highlightKeys = ['verify', 'claim', 'redeem'] as const
const highlightIcons: Record<(typeof highlightKeys)[number], string> = {
  verify: 'i-lucide-shield-check',
  claim: 'i-lucide-coins',
  redeem: 'i-lucide-gift',
}

const exploreEntries = [
  { key: 'products', to: '/products', icon: 'i-lucide-package' },
  { key: 'reviews', to: '/reviews', icon: 'i-lucide-newspaper' },
  { key: 'shop', to: '/shop', icon: 'i-lucide-shopping-bag' },
  { key: 'account', to: '/account', icon: 'i-lucide-user-round' },
] as const

const productGridClass =
  'grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3'

const {
  data: categories,
  pending: categoriesPending,
  error: categoriesError,
  refresh: refreshCategories,
} = useLazyFetch<PublicCategory[]>('/api/categories', {
  query: { locale },
})

const {
  data: featuredProducts,
  pending: productsPending,
  error: productsError,
  refresh: refreshProducts,
} = useLazyFetch<PublicProductPage>('/api/products', {
  query: { locale, limit: 6 },
})

const {
  data: latestReviews,
  pending: reviewsPending,
  error: reviewsError,
  refresh: refreshReviews,
} = useLazyFetch<PublicReviewSummary[]>('/api/reviews', {
  query: { locale },
})

const homeProducts = computed(() => featuredProducts.value?.items ?? [])
const homeReviews = computed(() => (latestReviews.value ?? []).slice(0, 3))

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16 lg:py-20">
    <section
      class="motion-rise relative overflow-hidden rounded-3xl border border-default bg-elevated/40 px-6 py-14 text-center sm:px-10 sm:py-20"
      aria-labelledby="home-hero-heading"
    >
      <div
        class="pointer-events-none absolute -top-24 -end-24 size-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-28 -start-20 size-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative mx-auto max-w-3xl">
        <UBadge color="primary" variant="soft" size="lg">
          <UIcon name="i-lucide-shield-check" class="size-4" />
          {{ t('home.hero.eyebrow') }}
        </UBadge>

        <h1
          id="home-hero-heading"
          class="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl"
        >
          {{ t('home.hero.title') }}
        </h1>
        <p
          class="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted text-pretty"
        >
          {{ t('home.hero.description') }}
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <UButton
            :to="localePath('/products')"
            size="lg"
            icon="i-lucide-package"
          >
            {{ t('home.hero.primaryAction') }}
          </UButton>
          <UButton
            :to="localePath('/reviews')"
            size="lg"
            color="neutral"
            variant="soft"
            icon="i-lucide-newspaper"
          >
            {{ t('home.hero.secondaryAction') }}
          </UButton>
        </div>
      </div>
    </section>

    <section class="mt-14" aria-labelledby="home-highlights-heading">
      <div class="mx-auto max-w-3xl text-center">
        <h2
          id="home-highlights-heading"
          class="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {{ t('home.highlights.title') }}
        </h2>
        <p class="mt-3 leading-7 text-muted">
          {{ t('home.highlights.description') }}
        </p>
      </div>

      <ul class="motion-stagger mt-8 grid gap-6 md:grid-cols-3">
        <li v-for="key in highlightKeys" :key="key" class="h-full">
          <UCard
            class="motion-card h-full"
            :ui="{ body: 'flex h-full flex-col p-5 sm:p-6' }"
          >
            <span
              class="motion-icon flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"
              aria-hidden="true"
            >
              <UIcon :name="highlightIcons[key]" class="size-5" />
            </span>
            <h3 class="mt-4 text-lg font-semibold">
              {{ t(`home.highlights.items.${key}.title`) }}
            </h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t(`home.highlights.items.${key}.description`) }}
            </p>
          </UCard>
        </li>
      </ul>
    </section>

    <section
      v-if="categoriesPending || categoriesError || categories?.length"
      class="mt-14"
      aria-labelledby="home-categories-heading"
    >
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="home-categories-heading" class="text-2xl font-semibold">
            {{ t('home.categories.title') }}
          </h2>
          <p class="mt-2 max-w-2xl leading-7 text-muted">
            {{ t('home.categories.description') }}
          </p>
        </div>
        <UButton :to="localePath('/products')" color="neutral" variant="link">
          {{ t('home.categories.browseAll') }}
        </UButton>
      </div>

      <UAlert
        v-if="categoriesError"
        class="mt-6"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :title="t('home.categories.errorTitle')"
        :description="t('home.categories.errorDescription')"
      >
        <template #actions>
          <UButton color="error" variant="soft" @click="refreshCategories()">
            {{ t('common.retry') }}
          </UButton>
        </template>
      </UAlert>

      <ul
        v-else-if="categoriesPending"
        class="mt-6 flex flex-wrap gap-3"
        aria-busy="true"
      >
        <li v-for="index in 4" :key="index">
          <USkeleton class="h-9 w-32 rounded-md" />
        </li>
        <li class="sr-only" role="status">{{ t('common.loading') }}</li>
      </ul>

      <ul v-else class="motion-stagger mt-6 flex flex-wrap gap-3">
        <li v-for="category in categories" :key="category.id">
          <UButton
            :to="localePath(`/categories/${category.slug}`)"
            color="neutral"
            variant="soft"
            size="lg"
            icon="i-lucide-tag"
          >
            {{ category.name }}
          </UButton>
        </li>
      </ul>
    </section>

    <section class="mt-14" aria-labelledby="home-products-heading">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="home-products-heading" class="text-2xl font-semibold">
            {{ t('home.products.title') }}
          </h2>
          <p class="mt-2 max-w-2xl leading-7 text-muted">
            {{ t('home.products.description') }}
          </p>
        </div>
        <UButton
          :to="localePath('/products')"
          color="neutral"
          variant="link"
          class="hidden sm:inline-flex"
        >
          {{ t('home.products.viewAll') }}
        </UButton>
      </div>

      <div class="mt-8 @container">
        <div v-if="productsPending">
          <ul :class="productGridClass" aria-busy="true">
            <li
              v-for="index in 3"
              :key="index"
              class="overflow-hidden rounded-lg bg-default ring ring-default"
            >
              <USkeleton class="aspect-4/3 w-full rounded-none" />
              <div class="space-y-3 p-4">
                <USkeleton class="h-4 w-1/3 rounded-md" />
                <USkeleton class="h-5 w-2/3 rounded-md" />
                <USkeleton class="h-4 w-full rounded-md" />
                <USkeleton class="h-4 w-4/5 rounded-md" />
              </div>
            </li>
          </ul>
          <p class="sr-only" role="status">
            {{ t('products.list.loading') }}
          </p>
        </div>

        <UAlert
          v-else-if="productsError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :title="t('products.list.errorTitle')"
          :description="t('products.list.errorDescription')"
        >
          <template #actions>
            <UButton color="error" variant="soft" @click="refreshProducts()">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </UAlert>

        <ul
          v-else-if="homeProducts.length"
          :class="productGridClass"
          class="motion-stagger"
        >
          <li v-for="product in homeProducts" :key="product.id" class="min-w-0">
            <ProductCard :product="product" />
          </li>
        </ul>

        <div
          v-else
          class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-12 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-package" class="size-6" />
          </span>
          <p class="mt-4 font-medium">
            {{ t('products.list.emptyTitle') }}
          </p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('products.list.emptyDescription') }}
          </p>
        </div>
      </div>

      <UButton
        :to="localePath('/products')"
        color="neutral"
        variant="soft"
        block
        icon="i-lucide-package"
        class="mt-6 sm:hidden"
      >
        {{ t('home.products.viewAll') }}
      </UButton>
    </section>

    <section class="mt-14" aria-labelledby="home-reviews-heading">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="home-reviews-heading" class="text-2xl font-semibold">
            {{ t('home.reviews.title') }}
          </h2>
          <p class="mt-2 max-w-2xl leading-7 text-muted">
            {{ t('home.reviews.description') }}
          </p>
        </div>
        <UButton
          :to="localePath('/reviews')"
          color="neutral"
          variant="link"
          class="hidden sm:inline-flex"
        >
          {{ t('home.reviews.viewAll') }}
        </UButton>
      </div>

      <div class="mt-8 @container">
        <div v-if="reviewsPending">
          <ul :class="productGridClass" aria-busy="true">
            <li
              v-for="index in 3"
              :key="index"
              class="overflow-hidden rounded-lg bg-default ring ring-default"
            >
              <USkeleton class="aspect-16/9 w-full rounded-none" />
              <div class="space-y-3 p-5">
                <USkeleton class="h-3 w-28 rounded-md" />
                <USkeleton class="h-5 w-3/4 rounded-md" />
                <USkeleton class="h-4 w-full rounded-md" />
                <USkeleton class="h-4 w-4/5 rounded-md" />
              </div>
            </li>
          </ul>
          <p class="sr-only" role="status">
            {{ t('reviews.list.loading') }}
          </p>
        </div>

        <UAlert
          v-else-if="reviewsError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :title="t('reviews.list.errorTitle')"
          :description="t('reviews.list.errorDescription')"
        >
          <template #actions>
            <UButton color="error" variant="soft" @click="refreshReviews()">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </UAlert>

        <ul
          v-else-if="homeReviews.length"
          :class="productGridClass"
          class="motion-stagger"
        >
          <li v-for="review in homeReviews" :key="review.id" class="h-full">
            <article class="h-full">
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

                  <h3 class="text-lg leading-7 font-semibold text-balance">
                    <NuxtLink
                      :to="localePath(`/reviews/${review.slug}`)"
                      class="text-highlighted focus:outline-none after:absolute after:inset-0 after:content-['']"
                    >
                      {{ review.title }}
                    </NuxtLink>
                  </h3>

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
                    <UIcon
                      name="i-lucide-arrow-left"
                      class="size-4 ltr:hidden"
                    />
                  </span>
                </div>
              </UCard>
            </article>
          </li>
        </ul>

        <div
          v-else
          class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-12 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-newspaper" class="size-6" />
          </span>
          <p class="mt-4 font-medium">
            {{ t('reviews.list.emptyTitle') }}
          </p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('reviews.list.emptyDescription') }}
          </p>
        </div>
      </div>

      <UButton
        :to="localePath('/reviews')"
        color="neutral"
        variant="soft"
        block
        icon="i-lucide-newspaper"
        class="mt-6 sm:hidden"
      >
        {{ t('home.reviews.viewAll') }}
      </UButton>
    </section>

    <section class="mt-14" aria-labelledby="home-explore-heading">
      <div class="max-w-2xl">
        <h2 id="home-explore-heading" class="text-2xl font-semibold">
          {{ t('home.explore.title') }}
        </h2>
        <p class="mt-2 leading-7 text-muted">
          {{ t('home.explore.description') }}
        </p>
      </div>

      <div class="motion-stagger mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="entry in exploreEntries"
          :key="entry.key"
          :to="localePath(entry.to)"
          class="group"
        >
          <UCard
            class="motion-card h-full transition-colors group-hover:bg-elevated/50"
          >
            <div
              class="motion-icon mb-4 w-fit rounded-lg bg-primary/10 p-3 text-primary"
            >
              <UIcon :name="entry.icon" class="block size-6" />
            </div>
            <h3 class="text-lg font-semibold">
              {{ t(`home.explore.items.${entry.key}.title`) }}
            </h3>
            <p class="mt-2 leading-7 text-muted">
              {{ t(`home.explore.items.${entry.key}.description`) }}
            </p>
            <span
              class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline"
            >
              {{ t('home.explore.open') }}
              <UIcon
                name="i-lucide-arrow-right"
                class="motion-arrow size-4 rtl:hidden"
              />
              <UIcon
                name="i-lucide-arrow-left"
                class="motion-arrow size-4 ltr:hidden"
              />
            </span>
          </UCard>
        </NuxtLink>
      </div>
    </section>
  </UContainer>
</template>
