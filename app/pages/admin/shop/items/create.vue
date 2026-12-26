<script setup lang="ts">
import type { SaveShopItemPayload } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'shop_items_create',
})

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const saving = ref(false)
const errorMessage = ref<string | null>(null)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function save(payload: SaveShopItemPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string }>('/api/admin/shop/items', {
      method: 'POST',
      body: payload,
    })

    await navigateTo(localePath(`/admin/shop/items/${created.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('adminShop.form.createTitle') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/shop/items')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('adminShop.navigation.backToItems') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('adminShop.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('adminShop.form.createTitle') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('adminShop.form.createDescription') }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminShopItemForm
            :submit-label="t('adminShop.form.submitCreate')"
            :cancel-to="localePath('/admin/shop/items')"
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
