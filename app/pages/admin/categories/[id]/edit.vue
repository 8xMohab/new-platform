<script setup lang="ts">
import type {
  AdminCategoryDetail,
  AdminCategoryTranslation,
} from '#shared/types/categories'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'categories_update',
})

interface SaveCategoryPayload {
  translations: AdminCategoryTranslation[]
  productIds: string[]
  reviewIds: string[]
}

const route = useRoute()
const { t, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const categoryId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminCategoryDetail>(
  () => `/api/admin/categories/${encodeURIComponent(categoryId.value)}`,
  { query: { locale } },
)
const { data: category, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !category.value) {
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
  if (!category.value) {
    return ''
  }

  return (
    pickTranslation(category.value.translations, locale.value)?.name ??
    t('categories.management.noTranslations')
  )
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save(payload: SaveCategoryPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const endpoint = `/api/admin/categories/${encodeURIComponent(categoryId.value)}`

    await $fetch<AdminCategoryDetail>(endpoint, {
      method: 'PUT',
      query: { locale: locale.value },
      body: payload,
    })
    await refresh()
    toast.add({
      title: t('categories.messages.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({
  title: () => t('categories.edit.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !category" variant="form" />
  <UContainer v-else-if="category" class="py-12">
    <UButton
      :to="localePath(`/admin/categories/${category.id}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('categories.actions.back') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('categories.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
        {{ t('categories.edit.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('categories.edit.description') }}
      </p>
      <p class="mt-1 text-sm text-muted">{{ displayName }}</p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminCategoryForm
            :category="category"
            :submit-label="t('categories.edit.submit')"
            :cancel-to="localePath(`/admin/categories/${category.id}`)"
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
