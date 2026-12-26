<script setup lang="ts">
import type { PublicCategoryDetail } from '#shared/types/categories'

const route = useRoute()
const { t, d, locale, localeProperties } = useI18n()
const localePath = useLocalePath()

const slug = computed(() => String(route.params.slug ?? ''))

const pageRequest = useLazyFetch<PublicCategoryDetail>(
  () => `/api/categories/${encodeURIComponent(slug.value)}`,
  { query: { locale } },
)
const { data: category, error, pending } = pageRequest

function throwCategoryError() {
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (import.meta.server) {
  await pageRequest
  if (error.value || !category.value) {
    throwCategoryError()
  }
}

watch(
  error,
  (value) => {
    if (value) {
      throwCategoryError()
    }
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({
  title: () => category.value?.name ?? t('categories.meta.title'),
  description: () =>
    category.value?.description || t('categories.meta.description'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !category" variant="detail" />
  <UContainer v-else-if="category" class="py-12 sm:py-16">
    <UButton
      :to="localePath('/products')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('categories.detail.back') }}
    </UButton>

    <div>
      <header class="mt-6 max-w-3xl">
        <h1 class="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {{ category.name }}
        </h1>

        <p
          v-if="category.locale !== locale"
          class="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"
        >
          <UIcon name="i-lucide-languages" class="mt-1 size-4 shrink-0" />
          <span>{{
            t('categories.detail.fallbackNotice', {
              locale: t(`locales.${category.locale}`),
            })
          }}</span>
        </p>

        <p
          v-if="category.description"
          class="mt-4 text-lg leading-8 whitespace-pre-line text-muted text-pretty"
        >
          {{ category.description }}
        </p>
      </header>

      <section
        class="mt-12 @container"
        aria-labelledby="category-products-heading"
      >
        <h2 id="category-products-heading" class="text-2xl font-semibold">
          {{ t('categories.detail.productsTitle') }}
        </h2>
        <p class="mt-2 leading-7 text-muted">
          {{ t('categories.detail.productsDescription') }}
        </p>

        <ul
          v-if="category.products.length"
          class="motion-stagger mt-8 grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3 @6xl:grid-cols-4"
        >
          <li v-for="product in category.products" :key="product.id">
            <ProductCard :product="product" />
          </li>
        </ul>

        <div
          v-else
          class="mt-8 flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-16 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-package-open" class="size-6" />
          </span>
          <p class="mt-4 font-medium">
            {{ t('categories.detail.emptyProductsTitle') }}
          </p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('categories.detail.emptyProductsDescription') }}
          </p>
        </div>
      </section>

      <section
        id="reviews"
        class="mt-16 scroll-mt-24 border-t border-default pt-10 @container"
        aria-labelledby="category-reviews-heading"
      >
        <h2 id="category-reviews-heading" class="text-2xl font-semibold">
          {{ t('categories.detail.reviewsTitle') }}
        </h2>
        <p class="mt-2 leading-7 text-muted">
          {{ t('categories.detail.reviewsDescription') }}
        </p>

        <div
          v-if="category.reviews.length"
          class="mt-8 grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3 @6xl:grid-cols-4"
        >
          <article
            v-for="review in category.reviews"
            :key="review.id"
            class="h-full"
          >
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
          v-else
          class="mt-8 flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-16 text-center"
        >
          <span
            class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-newspaper" class="size-6" />
          </span>
          <p class="mt-4 font-medium">
            {{ t('categories.detail.emptyReviewsTitle') }}
          </p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted">
            {{ t('categories.detail.emptyReviewsDescription') }}
          </p>
        </div>
      </section>
    </div>
  </UContainer>
</template>
