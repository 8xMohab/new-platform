<script setup lang="ts">
import type { AdminReviewTranslation } from '#shared/types/reviews'

definePageMeta({
  requiredPermission: 'reviews_create',
})

interface SaveReviewPayload {
  coverImageUrl: string | null
  coverMediaId: string | null
  categoryIds: string[]
  productIds: string[]
  translations: AdminReviewTranslation[]
}

const { t } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save(payload: SaveReviewPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string }>('/api/admin/reviews', {
      method: 'POST',
      body: payload,
    })

    await navigateTo(localePath(`/admin/reviews/${created.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('reviews.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.reviews'), to: '/admin/reviews' },
        { label: t('reviews.create.title') },
      ]"
    />

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('reviews.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('reviews.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('reviews.create.description') }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminReviewForm
            :submit-label="t('reviews.create.submit')"
            :cancel-to="localePath('/admin/reviews')"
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
