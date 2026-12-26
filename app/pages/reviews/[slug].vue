<script setup lang="ts">
import type { PublicReviewDetail } from '#shared/types/reviews'

const route = useRoute()
const { t, d, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()

const slug = computed(() => String(route.params.slug ?? ''))

const pageRequest = useLazyFetch<PublicReviewDetail>(
  () => `/api/reviews/${encodeURIComponent(slug.value)}`,
  { query: { locale } },
)
const { data: review, error, pending } = pageRequest

function throwReviewError() {
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (import.meta.server) {
  await pageRequest
  if (error.value || !review.value) {
    throwReviewError()
  }
}

watch(
  error,
  (value) => {
    if (value) {
      throwReviewError()
    }
  },
  { immediate: true },
)

const canEditReview = computed(() => can('reviews_update'))

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({
  title: () => review.value?.title ?? t('reviews.meta.title'),
  description: () => review.value?.description ?? '',
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !review" variant="detail" />
  <UContainer v-else-if="review" class="py-12 sm:py-16">
    <UButton
      :to="localePath('/reviews')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('reviews.detail.back') }}
    </UButton>

    <article class="mt-6">
      <header class="max-w-3xl">
        <ul
          v-if="review.categories.length"
          class="flex flex-wrap gap-1.5"
          :aria-label="t('reviews.detail.categoriesLabel')"
        >
          <li v-for="item in review.categories" :key="item.id">
            <UBadge
              as="span"
              color="primary"
              variant="subtle"
              class="transition-colors hover:bg-primary/15"
            >
              <NuxtLink :to="localePath(`/categories/${item.slug}`)">
                {{ item.name }}
              </NuxtLink>
            </UBadge>
          </li>
        </ul>

        <div class="mt-4 flex items-start justify-between gap-4">
          <h1
            class="text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            {{ review.title }}
          </h1>
          <UButton
            v-if="canEditReview"
            :to="localePath(`/admin/reviews/${review.id}/edit`)"
            icon="i-lucide-pen"
            color="neutral"
            variant="ghost"
            size="sm"
            class="shrink-0"
            :aria-label="t('reviews.detail.edit')"
            :title="t('reviews.detail.edit')"
            data-testid="review-admin-edit"
          />
        </div>

        <p class="mt-3 flex items-center gap-1.5 text-sm text-muted">
          <UIcon name="i-lucide-calendar-days" class="size-4" />
          <span>
            {{
              t('reviews.detail.published', {
                date: d(new Date(review.publishedAt), 'short'),
              })
            }}
          </span>
        </p>

        <p
          v-if="review.locale !== locale"
          class="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"
        >
          <UIcon name="i-lucide-languages" class="mt-1 size-4 shrink-0" />
          <span>{{
            t('reviews.fallbackNotice', {
              locale: t(`locales.${review.locale}`),
            })
          }}</span>
        </p>

        <p class="mt-6 text-lg leading-8 text-muted text-pretty">
          {{ review.description }}
        </p>
      </header>

      <div
        v-if="review.coverImageUrl"
        class="mt-8 max-w-4xl overflow-hidden rounded-lg ring ring-default"
      >
        <ReviewCover
          :src="review.coverImageUrl"
          :alt="review.coverImageAlt ?? review.title"
        />
      </div>

      <!-- eslint-disable vue/no-v-html -- rendered server-side from Markdown with raw HTML disabled -->
      <div
        class="editorial-prose mt-8 max-w-3xl"
        data-testid="review-content"
        v-html="review.contentHtml"
      />
      <!-- eslint-enable vue/no-v-html -->
    </article>

    <section
      v-if="review?.products.length"
      class="mt-16 max-w-4xl border-t border-default pt-10"
      aria-labelledby="review-products-heading"
    >
      <h2 id="review-products-heading" class="text-2xl font-semibold">
        {{ t('reviews.detail.relatedProducts.title') }}
      </h2>
      <p class="mt-2 leading-7 text-muted">
        {{ t('reviews.detail.relatedProducts.description') }}
      </p>

      <ul class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="product in review.products" :key="product.id">
          <UCard
            :ui="{ body: 'flex h-full flex-col gap-2' }"
            class="h-full transition-colors hover:bg-elevated/50"
          >
            <p class="text-xs font-medium tracking-wide text-muted uppercase">
              {{ product.brand }}
            </p>
            <h3 class="font-semibold text-highlighted">
              <NuxtLink
                :to="localePath(`/products/${product.slug}`)"
                class="hover:underline"
              >
                {{ product.name }}
              </NuxtLink>
            </h3>
            <UBadge
              v-if="product.locale !== locale"
              color="neutral"
              variant="subtle"
              size="sm"
              icon="i-lucide-languages"
              class="w-fit"
            >
              {{
                t('reviews.fallbackBadge', {
                  locale: t(`locales.${product.locale}`),
                })
              }}
            </UBadge>
            <span
              class="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-primary"
            >
              {{ t('reviews.detail.relatedProducts.browse') }}
              <UIcon name="i-lucide-arrow-right" class="size-4 rtl:hidden" />
              <UIcon name="i-lucide-arrow-left" class="size-4 ltr:hidden" />
            </span>
          </UCard>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
