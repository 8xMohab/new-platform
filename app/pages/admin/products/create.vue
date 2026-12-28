<script setup lang="ts">
import type { SaveAdminProductInput } from '#shared/types/products'

definePageMeta({
  requiredPermission: 'products_create',
})

const { t } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save(payload: SaveAdminProductInput) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string }>('/api/admin/products', {
      method: 'POST',
      body: payload,
    })

    await navigateTo(localePath(`/admin/products/${created.id}/edit`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('products.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.products'), to: '/admin/products' },
        { label: t('products.create.title') },
      ]"
    />

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('products.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('products.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('products.create.description') }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminProductForm
            :submit-label="t('products.create.submit')"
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
