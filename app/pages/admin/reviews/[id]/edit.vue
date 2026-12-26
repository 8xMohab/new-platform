<script setup lang="ts">
import type { AdminReview, AdminReviewTranslation } from '#shared/types/reviews'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'reviews_update',
})

interface SaveReviewPayload {
  coverImageUrl: string | null
  coverMediaId: string | null
  categoryIds: string[]
  productIds: string[]
  translations: AdminReviewTranslation[]
}

const route = useRoute()
const { t, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const reviewId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminReview>(
  () => `/api/admin/reviews/${encodeURIComponent(reviewId.value)}`,
  { query: { locale } },
)
const { data: review, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !review.value) {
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

const displayTitle = computed(() => {
  if (!review.value) {
    return ''
  }

  return (
    pickTranslation(review.value.translations, locale.value)?.title ??
    t('reviews.management.untitledReview')
  )
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save(payload: SaveReviewPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const endpoint = `/api/admin/reviews/${encodeURIComponent(reviewId.value)}`

    await $fetch<AdminReview>(endpoint, {
      method: 'PUT',
      query: { locale: locale.value },
      body: payload,
    })
    await refresh()
    toast.add({
      title: t('reviews.messages.saved'),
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
  title: () => t('reviews.edit.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !review" variant="form" />
  <UContainer v-else-if="review" class="py-12">
    <UButton
      :to="localePath(`/admin/reviews/${review.id}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('reviews.actions.back') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('reviews.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
        {{ t('reviews.edit.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('reviews.edit.description') }}
      </p>
      <p class="mt-1 text-sm text-muted">{{ displayTitle }}</p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminReviewForm
            :review="review"
            :submit-label="t('reviews.edit.submit')"
            :cancel-to="localePath(`/admin/reviews/${review.id}`)"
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
