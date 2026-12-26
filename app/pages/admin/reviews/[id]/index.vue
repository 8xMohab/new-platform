<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type {
  AdminReview,
  AdminReviewTranslation,
  ReviewStatus,
} from '#shared/types/reviews'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'reviews_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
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

const publicSlug = computed(() => {
  if (!review.value || review.value.status !== 'published') {
    return null
  }

  return pickTranslation(review.value.translations, locale.value)?.slug ?? null
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

function statusColor(status: ReviewStatus): 'success' | 'warning' | 'neutral' {
  if (status === 'published') {
    return 'success'
  }

  return status === 'draft' ? 'warning' : 'neutral'
}

function translationFor(
  code: SupportedLocale,
): AdminReviewTranslation | undefined {
  return review.value?.translations.find(
    (translation) => translation.locale === code,
  )
}

const publishing = ref(false)
const archiving = ref(false)
const actionError = ref<string | null>(null)

async function publish() {
  if (!review.value || publishing.value || archiving.value) {
    return
  }

  publishing.value = true
  actionError.value = null

  try {
    await $fetch(
      `/api/admin/reviews/${encodeURIComponent(review.value.id)}/publish`,
      { method: 'POST' },
    )
    await refresh()
    toast.add({
      title: t('reviews.messages.published'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    actionError.value = getErrorMessage(error)
  } finally {
    publishing.value = false
  }
}

async function archive() {
  if (!review.value || publishing.value || archiving.value) {
    return
  }

  archiving.value = true
  actionError.value = null

  try {
    await $fetch(
      `/api/admin/reviews/${encodeURIComponent(review.value.id)}/archive`,
      { method: 'POST' },
    )
    await refresh()
    toast.add({
      title: t('reviews.messages.archived'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    actionError.value = getErrorMessage(error)
  } finally {
    archiving.value = false
  }
}

const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

function askDelete() {
  deleteError.value = null
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!review.value || deleting.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    const endpoint = `/api/admin/reviews/${encodeURIComponent(review.value.id)}`

    await $fetch(endpoint, {
      method: 'DELETE',
    })
    deleteOpen.value = false
    await navigateTo(localePath('/admin/reviews'))
    toast.add({
      title: t('reviews.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deleteError.value = getErrorMessage(error)
  } finally {
    deleting.value = false
  }
}

useSeoMeta({
  title: () => displayTitle.value,
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !review" variant="detail" />
  <UContainer v-else-if="review" class="py-12">
    <UButton
      :to="localePath('/admin/reviews')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('reviews.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('reviews.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ displayTitle }}
        </h1>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge :color="statusColor(review.status)" variant="subtle">
            {{ t(`reviews.status.${review.status}`) }}
          </UBadge>
          <UBadge
            v-for="translation in review.translations"
            :key="translation.locale"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ t(`locales.${translation.locale}`) }}
          </UBadge>
        </div>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-muted">
          {{ t(`reviews.statusDescription.${review.status}`) }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-if="publicSlug"
          :to="localePath(`/reviews/${publicSlug}`)"
          color="neutral"
          variant="soft"
          icon="i-lucide-external-link"
        >
          {{ t('reviews.actions.viewPublic') }}
        </UButton>
        <UButton
          v-if="can('reviews_update')"
          :to="localePath(`/admin/reviews/${review.id}/edit`)"
          icon="i-lucide-pencil"
        >
          {{ t('reviews.actions.edit') }}
        </UButton>
      </div>
    </div>

    <UAlert
      v-if="actionError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="actionError"
    />

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('reviews.management.detail.publishingTitle') }}
        </h2>

        <div class="mt-4 flex flex-wrap items-center gap-2">
          <UButton
            v-if="can('reviews_update') && review.status !== 'published'"
            icon="i-lucide-send"
            :loading="publishing"
            :disabled="archiving"
            data-testid="publish-review"
            @click="publish"
          >
            {{ t('reviews.actions.publish') }}
          </UButton>
          <UButton
            v-if="can('reviews_archive') && review.status !== 'archived'"
            color="neutral"
            variant="soft"
            icon="i-lucide-archive"
            :loading="archiving"
            :disabled="publishing"
            data-testid="archive-review"
            @click="archive"
          >
            {{ t('reviews.actions.archive') }}
          </UButton>
          <UButton
            v-if="can('reviews_delete')"
            color="error"
            variant="soft"
            icon="i-lucide-trash-2"
            @click="askDelete"
          >
            {{ t('reviews.actions.delete') }}
          </UButton>
        </div>

        <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.created') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(review.createdAt), 'short') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.updated') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(review.updatedAt), 'short') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.published') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{
                review.publishedAt
                  ? d(new Date(review.publishedAt), 'long')
                  : t('reviews.management.detail.notPublished')
              }}
            </dd>
          </div>
          <div v-if="review.coverImageUrl">
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.coverImage') }}
            </dt>
            <dd class="mt-1">
              <a
                :href="review.coverImageUrl"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                class="break-all text-sm font-medium text-primary hover:underline"
              >
                {{ review.coverImageUrl }}
              </a>
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('reviews.management.detail.taxonomyTitle') }}
        </h2>

        <div class="mt-4 space-y-5">
          <div>
            <h3 class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.categoriesTitle') }}
            </h3>
            <ul
              v-if="review.categories.length"
              class="mt-2 flex flex-wrap gap-1.5"
            >
              <li v-for="category in review.categories" :key="category.id">
                <UBadge color="primary" variant="subtle" size="sm">
                  {{ category.name }}
                </UBadge>
              </li>
            </ul>
            <p v-else class="mt-2 text-sm text-muted">
              {{ t('reviews.management.detail.noCategories') }}
            </p>
          </div>

          <div>
            <h3 class="text-xs font-medium uppercase text-muted">
              {{ t('reviews.management.detail.productsTitle') }}
            </h3>
            <ul v-if="review.products.length" class="mt-2 space-y-2">
              <li
                v-for="product in review.products"
                :key="product.id"
                class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-default px-3 py-2 text-sm"
              >
                <span class="min-w-0">
                  <span class="font-medium">{{ product.name }}</span>
                  <span class="text-muted"> · {{ product.brand }}</span>
                  <span class="ms-1 text-xs text-muted"
                    >({{ product.sku }})</span
                  >
                </span>
                <UBadge
                  v-if="!product.status"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                >
                  {{ t('products.management.archived') }}
                </UBadge>
              </li>
            </ul>
            <p v-else class="mt-2 text-sm text-muted">
              {{ t('reviews.management.detail.noProducts') }}
            </p>
          </div>
        </div>
      </UCard>
    </div>

    <UCard class="mt-6">
      <h2 class="text-lg font-semibold">
        {{ t('reviews.management.detail.translationsTitle') }}
      </h2>

      <div class="mt-4 divide-y divide-default">
        <section
          v-for="{ code } in supportedLocales"
          :key="code"
          class="py-5 first:pt-0 last:pb-0"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-semibold">
              {{ t(`locales.${code}`) }}
            </h3>
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ code }}
            </UBadge>
          </div>

          <div v-if="translationFor(code)" class="mt-3 grid gap-3 text-sm">
            <dl class="grid gap-3 sm:grid-cols-2">
              <div>
                <dt class="text-xs font-medium uppercase text-muted">
                  {{ t('reviews.fields.title') }}
                </dt>
                <dd class="mt-1 font-medium">
                  {{ translationFor(code)?.title }}
                </dd>
              </div>
              <div>
                <dt class="text-xs font-medium uppercase text-muted">
                  {{ t('reviews.fields.slug') }}
                </dt>
                <dd class="mt-1 font-medium" dir="ltr">
                  {{ translationFor(code)?.slug }}
                </dd>
              </div>
              <div class="sm:col-span-2">
                <dt class="text-xs font-medium uppercase text-muted">
                  {{ t('reviews.fields.description') }}
                </dt>
                <dd class="mt-1 leading-6">
                  {{ translationFor(code)?.description }}
                </dd>
              </div>
            </dl>
            <p class="text-xs text-muted">
              {{
                t('reviews.management.detail.contentLength', {
                  count: n(translationFor(code)?.content.length ?? 0),
                })
              }}
            </p>
          </div>

          <p v-else class="mt-3 text-sm text-muted">
            {{
              t('reviews.management.detail.noTranslation', {
                locale: t(`locales.${code}`),
              })
            }}
          </p>
        </section>
      </div>
    </UCard>

    <UModal
      v-model:open="deleteOpen"
      :title="t('reviews.delete.title')"
      :description="t('reviews.delete.description', { title: displayTitle })"
    >
      <template #body>
        <UAlert
          v-if="deleteError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="deleteError"
        />
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="deleteOpen = false">
            {{ t('reviews.actions.cancel') }}
          </UButton>
          <UButton color="error" :loading="deleting" @click="confirmDelete">
            {{ t('reviews.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
