<script setup lang="ts">
import type { AdminShopItem, SaveShopItemPayload } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'shop_items_update',
})

const route = useRoute()
const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const itemId = computed(() => String(route.params.id ?? ''))

const {
  data: item,
  error: loadError,
  refresh,
} = await useFetch<AdminShopItem>(
  () => `/api/admin/shop/items/${encodeURIComponent(itemId.value)}`,
)

if (loadError.value || !item.value) {
  throw createError({
    statusCode: loadError.value?.statusCode ?? 500,
    fatal: true,
  })
}

watch(loadError, (value) => {
  if (value) {
    throw createError({
      statusCode: value.statusCode ?? 500,
      fatal: true,
    })
  }
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const saving = ref(false)
const savingError = ref<string | null>(null)

async function save(payload: SaveShopItemPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  savingError.value = null

  try {
    await $fetch<AdminShopItem>(
      `/api/admin/shop/items/${encodeURIComponent(itemId.value)}`,
      {
        method: 'PUT',
        body: payload,
      },
    )
    await refresh()
    toast.add({
      title: t('adminShop.messages.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    savingError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('adminShop.form.editTitle') })
</script>

<template>
  <UContainer v-if="item" class="py-12">
    <UButton
      :to="localePath(`/admin/shop/items/${item.id}`)"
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
        {{ t('adminShop.form.editTitle') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('adminShop.form.editDescription') }}
      </p>

      <div class="mt-8">
        <AdminShopItemForm
          :item="item"
          :submit-label="t('adminShop.form.submitEdit')"
          :cancel-to="localePath(`/admin/shop/items/${item.id}`)"
          :submitting="saving"
          :error-message="savingError"
          @submit="save"
        />
      </div>
    </div>
  </UContainer>
</template>
