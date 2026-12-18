<script setup lang="ts">
import { isUuid } from '#shared/utils/uuid'

const route = useRoute()
const { t, locale, localeProperties } = useI18n()
const localePath = useLocalePath()

const slug = computed(() => String(route.params.slug ?? ''))

const { data: product, error } = await useFetch(
  () => `/api/products/${encodeURIComponent(slug.value)}`,
  { query: { locale } },
)

function throwProductError() {
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (error.value || !product.value) {
  throwProductError()
}

// Nestudio can address a product by its stable ID; canonicalize it to the
// localized slug URL instead of rendering an ID-based page.
watch(
  [slug, product],
  async () => {
    if (
      product.value &&
      isUuid(slug.value) &&
      product.value.slug !== slug.value
    ) {
      await navigateTo(localePath(`/products/${product.value.slug}`), {
        redirectCode: 302,
        replace: true,
      })
    }
  },
  { immediate: true },
)

// The same page component is reused when navigating between products.
watch(error, (value) => {
  if (value) {
    throwProductError()
  }
})

const productContentPath = computed(() => product.value?.contentPath ?? null)

const { data: productContent } = await useEditorialContent(
  'products',
  productContentPath,
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({
  title: () => product.value?.name ?? t('products.meta.title'),
  description: () => product.value?.shortDescription ?? '',
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <UButton
      :to="localePath('/products')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('products.detail.back') }}
    </UButton>

    <div v-if="product" class="@container">
      <div class="mt-6 grid gap-8 @4xl:grid-cols-2 @4xl:items-start">
        <ProductImage
          :alt="product.name"
          class="rounded-lg ring ring-default"
        />

        <div>
          <p class="text-sm font-medium text-primary">{{ product.brand }}</p>
          <h1
            class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            {{ product.name }}
          </h1>

          <p
            v-if="product.locale !== locale"
            class="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"
          >
            <UIcon name="i-lucide-languages" class="mt-1 size-4 shrink-0" />
            <span>{{
              t('products.fallbackNotice', {
                locale: t(`locales.${product.locale}`),
              })
            }}</span>
          </p>

          <ul
            v-if="product.categories.length"
            class="mt-4 flex flex-wrap gap-2"
            :aria-label="t('products.detail.categoriesLabel')"
          >
            <li v-for="category in product.categories" :key="category.id">
              <UBadge color="primary" variant="subtle">
                {{ category.name }}
              </UBadge>
            </li>
          </ul>

          <p class="mt-8 max-w-3xl leading-8 whitespace-pre-line">
            {{ product.description }}
          </p>
        </div>
      </div>

      <section
        v-if="productContent"
        class="mt-12 max-w-3xl border-t border-default pt-8"
        aria-labelledby="product-content-heading"
      >
        <h2 id="product-content-heading" class="text-2xl font-semibold">
          {{ t('products.detail.content.title') }}
        </h2>
        <div class="editorial-prose mt-6">
          <ContentRenderer :value="productContent" />
        </div>
      </section>
    </div>

    <section
      class="mt-16 border-t border-default pt-10 @container"
      aria-labelledby="product-reviews-heading"
    >
      <h2 id="product-reviews-heading" class="text-2xl font-semibold">
        {{ t('products.detail.reviews.title') }}
      </h2>
      <p class="mt-2 leading-7 text-muted">
        {{ t('products.detail.reviews.description') }}
      </p>

      <ul
        v-if="product?.reviews.length"
        class="mt-8 grid gap-6 @4xl:grid-cols-2 @6xl:grid-cols-3"
      >
        <li v-for="review in product.reviews" :key="review.id">
          <UCard>
            <h3 class="font-semibold text-highlighted">
              <NuxtLink :to="localePath(`/reviews/${review.slug}`)">
                {{ review.title }}
              </NuxtLink>
            </h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ review.description }}
            </p>
          </UCard>
        </li>
      </ul>

      <div
        v-else
        class="mt-8 flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-14 text-center"
      >
        <span
          class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
          aria-hidden="true"
        >
          <UIcon name="i-lucide-newspaper" class="size-6" />
        </span>
        <p class="mt-4 font-medium">
          {{ t('products.detail.reviews.emptyTitle') }}
        </p>
        <p class="mt-1 max-w-md text-sm leading-6 text-muted">
          {{ t('products.detail.reviews.emptyDescription') }}
        </p>
      </div>
    </section>
  </UContainer>
</template>
