<script setup lang="ts">
import type { AdminShopItem, SaveShopItemPayload } from '#shared/types/shop'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'shop_items_update',
})

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const itemId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminShopItem>(
  () => `/api/admin/shop/items/${encodeURIComponent(itemId.value)}`,
)
const { data: item, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !item.value) {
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

const displayName = computed(
  () =>
    (item.value
      ? pickTranslation(item.value.translations, locale.value)?.name
      : null) ?? t('adminShop.detail.metaTitle'),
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
  <AppPageSkeleton v-if="pending && !item" variant="form" />
  <UContainer v-else-if="item" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopItems'), to: '/admin/shop/items' },
        { label: displayName, to: `/admin/shop/items/${item.id}` },
        { label: t('adminShop.form.editTitle') },
      ]"
    />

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
        <Suspense>
          <LazyAdminShopItemForm
            :item="item"
            :submit-label="t('adminShop.form.submitEdit')"
            :cancel-to="localePath(`/admin/shop/items/${item.id}`)"
            :submitting="saving"
            :error-message="savingError"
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
