<script setup lang="ts">
import { isSupportedLocale } from '#shared/config/locales'
import type { PublicProductDetail } from '#shared/types/products'
import { isUuid } from '#shared/utils/uuid'

/**
 * Nuxt Studio opens the content document path
 * (`/products/<product-id>/<locale>`). This catch-all resolves the stable
 * product ID to its canonical localized slug so editors land on the real
 * product page. It is a sibling of `[slug].vue`, not a nested child, so the
 * product page does not need a `<NuxtPage />`.
 */
const route = useRoute()
const localePath = useLocalePath()

const parts = computed(() => {
  const path = route.params.path

  return Array.isArray(path)
    ? path.map(String).filter(Boolean)
    : String(path ?? '')
        .split('/')
        .filter(Boolean)
})
const productId = computed(() => parts.value[0] ?? '')
const contentLocale = computed(() => parts.value[1] ?? '')

const isValidPreview = computed(
  () =>
    parts.value.length === 2 &&
    isUuid(productId.value) &&
    isSupportedLocale(contentLocale.value),
)

const previewLocale = computed(() =>
  isSupportedLocale(contentLocale.value) ? contentLocale.value : undefined,
)

if (!isValidPreview.value) {
  throw createError({ statusCode: 404, fatal: true })
}

const { data: product, error } = await useFetch<PublicProductDetail>(
  () => `/api/products/${encodeURIComponent(productId.value)}`,
  { query: { locale: contentLocale.value } },
)

if (error.value || !product.value) {
  throw createError({
    statusCode: error.value?.statusCode ?? 404,
    fatal: true,
  })
}

await navigateTo(
  localePath(`/products/${product.value.slug}`, previewLocale.value),
  { redirectCode: 302, replace: true },
)
</script>

<template>
  <div />
</template>
