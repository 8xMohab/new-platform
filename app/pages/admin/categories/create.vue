<script setup lang="ts">
import type { AdminCategoryTranslation } from '#shared/types/categories'

definePageMeta({
  requiredPermission: 'categories_create',
})

interface SaveCategoryPayload {
  translations: AdminCategoryTranslation[]
  productIds: string[]
  reviewIds: string[]
}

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

async function save(payload: SaveCategoryPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string }>('/api/admin/categories', {
      method: 'POST',
      body: payload,
    })

    await navigateTo(localePath(`/admin/categories/${created.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('categories.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/categories')"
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
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('categories.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('categories.create.description') }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminCategoryForm
            :submit-label="t('categories.create.submit')"
            :cancel-to="localePath('/admin/categories')"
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
