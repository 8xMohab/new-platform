<script setup lang="ts">
import type {
  AdminProduct,
  SaveAdminProductInput,
} from '#shared/types/products'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'products_update',
})

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const productId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminProduct>(
  () => `/api/admin/products/${encodeURIComponent(productId.value)}`,
  { query: { locale } },
)
const { data: product, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !product.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 500,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const displayName = computed(() => {
  if (!product.value) {
    return ''
  }

  return (
    pickTranslation(product.value.translations, locale.value)?.name ??
    product.value.brand
  )
})

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save(payload: SaveAdminProductInput) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const endpoint = `/api/admin/products/${encodeURIComponent(productId.value)}`

    await $fetch<AdminProduct>(endpoint, {
      method: 'PUT',
      query: { locale: locale.value },
      body: payload,
    })
    await refresh()
    toast.add({
      title: t('products.management.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('products.edit.title') })
</script>

<template>
  <AppPageSkeleton v-if="pending && !product" variant="form" />
  <UContainer v-else-if="product" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.products'), to: '/admin/products' },
        { label: displayName },
      ]"
    />

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('products.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
        {{ t('products.edit.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('products.edit.description') }}
      </p>
      <p class="mt-1 text-sm text-muted">
        {{ t('products.management.sku') }}: {{ product.sku }} ·
        {{ product.brand }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminProductForm
            :product="product"
            :submit-label="t('products.edit.submit')"
            :cancel-to="localePath('/admin/products')"
            :submitting="saving"
            :error-message="errorMessage"
            @submit="save"
          />
          <template #fallback>
            <AppFormSkeleton />
          </template>
        </Suspense>
      </div>
    </div>
  </UContainer>
</template>
