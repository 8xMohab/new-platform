<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type {
  AdminCategoryDetail,
  AdminCategoryTranslation,
} from '#shared/types/categories'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'categories_read',
})

const route = useRoute()
const { t, d, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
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

const publicSlug = computed(() => {
  if (!category.value || !category.value.status) {
    return null
  }

  return (
    pickTranslation(category.value.translations, locale.value)?.slug ?? null
  )
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

function translationFor(
  code: SupportedLocale,
): AdminCategoryTranslation | undefined {
  return category.value?.translations.find(
    (translation) => translation.locale === code,
  )
}

const archiveOpen = ref(false)
const archiving = ref(false)
const archiveError = ref<string | null>(null)

function askArchive() {
  archiveError.value = null
  archiveOpen.value = true
}

async function confirmArchive() {
  if (!category.value || archiving.value) {
    return
  }

  archiving.value = true
  archiveError.value = null

  try {
    await $fetch(
      `/api/admin/categories/${encodeURIComponent(category.value.id)}/archive`,
      { method: 'POST' },
    )
    archiveOpen.value = false
    await refresh()
    toast.add({
      title: t('categories.messages.archived'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    archiveError.value = getErrorMessage(error)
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
  if (!category.value || deleting.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    const endpoint = `/api/admin/categories/${encodeURIComponent(category.value.id)}`

    await $fetch(endpoint, { method: 'DELETE' })
    deleteOpen.value = false
    await navigateTo(localePath('/admin/categories'))
    toast.add({
      title: t('categories.messages.deleted'),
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
  title: () => displayName.value,
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !category" variant="detail" />
  <UContainer v-else-if="category" class="py-12">
    <UButton
      :to="localePath('/admin/categories')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('categories.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('categories.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ displayName }}
        </h1>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge
            :color="category.status ? 'success' : 'neutral'"
            variant="subtle"
          >
            {{
              category.status
                ? t('categories.management.active')
                : t('categories.management.archived')
            }}
          </UBadge>
          <UBadge
            v-for="translation in category.translations"
            :key="translation.locale"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ t(`locales.${translation.locale}`) }}
          </UBadge>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-if="publicSlug"
          :to="localePath(`/categories/${publicSlug}`)"
          color="neutral"
          variant="soft"
          icon="i-lucide-external-link"
        >
          {{ t('categories.actions.viewPublic') }}
        </UButton>
        <UButton
          v-if="can('categories_update')"
          :to="localePath(`/admin/categories/${category.id}/edit`)"
          icon="i-lucide-pencil"
        >
          {{ t('categories.actions.edit') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('categories.management.detail.statusTitle') }}
        </h2>

        <div class="mt-4 flex flex-wrap items-center gap-2">
          <UButton
            v-if="can('categories_archive') && category.status"
            color="neutral"
            variant="soft"
            icon="i-lucide-archive"
            data-testid="archive-category"
            @click="askArchive"
          >
            {{ t('categories.actions.archive') }}
          </UButton>
          <UButton
            v-if="can('categories_delete')"
            color="error"
            variant="soft"
            icon="i-lucide-trash-2"
            data-testid="delete-category"
            @click="askDelete"
          >
            {{ t('categories.actions.delete') }}
          </UButton>
        </div>

        <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('categories.management.detail.created') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(category.createdAt), 'short') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium uppercase text-muted">
              {{ t('categories.management.detail.updated') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(category.updatedAt), 'short') }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('categories.management.detail.productsTitle') }}
        </h2>
        <p class="mt-1 text-sm text-muted">
          {{ t('categories.management.detail.productsDescription') }}
        </p>

        <ul v-if="category.products.length" class="mt-4 space-y-2">
          <li
            v-for="product in category.products"
            :key="product.id"
            class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-default px-3 py-2 text-sm"
          >
            <span class="min-w-0">
              <span class="font-medium">{{ product.name }}</span>
              <span class="text-muted"> · {{ product.brand }}</span>
              <span class="ms-1 text-xs text-muted">({{ product.sku }})</span>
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
        <p v-else class="mt-4 text-sm text-muted">
          {{ t('categories.management.detail.noProducts') }}
        </p>
      </UCard>
    </div>

    <UCard class="mt-6">
      <h2 class="text-lg font-semibold">
        {{ t('categories.management.detail.reviewsTitle') }}
      </h2>
      <p class="mt-1 text-sm text-muted">
        {{ t('categories.management.detail.reviewsDescription') }}
      </p>

      <ul v-if="category.reviews.length" class="mt-4 space-y-2">
        <li
          v-for="review in category.reviews"
          :key="review.id"
          class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-default px-3 py-2 text-sm"
        >
          <NuxtLink
            v-if="can('reviews_read')"
            :to="localePath(`/admin/reviews/${review.id}`)"
            class="min-w-0 font-medium hover:underline"
          >
            {{ review.title }}
          </NuxtLink>
          <span v-else class="min-w-0 font-medium">{{ review.title }}</span>
          <UBadge
            :color="
              review.status === 'published'
                ? 'success'
                : review.status === 'draft'
                  ? 'warning'
                  : 'neutral'
            "
            variant="subtle"
            size="sm"
          >
            {{ t(`reviews.status.${review.status}`) }}
          </UBadge>
        </li>
      </ul>
      <p v-else class="mt-4 text-sm text-muted">
        {{ t('categories.management.detail.noReviews') }}
      </p>
    </UCard>

    <UCard class="mt-6">
      <h2 class="text-lg font-semibold">
        {{ t('categories.management.detail.translationsTitle') }}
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
                  {{ t('categories.fields.name') }}
                </dt>
                <dd class="mt-1 font-medium">
                  {{ translationFor(code)?.name }}
                </dd>
              </div>
              <div>
                <dt class="text-xs font-medium uppercase text-muted">
                  {{ t('categories.fields.slug') }}
                </dt>
                <dd class="mt-1 font-medium" dir="ltr">
                  {{ translationFor(code)?.slug }}
                </dd>
              </div>
              <div class="sm:col-span-2">
                <dt class="text-xs font-medium uppercase text-muted">
                  {{ t('categories.fields.description') }}
                </dt>
                <dd class="mt-1 leading-6 whitespace-pre-line">
                  {{ translationFor(code)?.description }}
                </dd>
              </div>
            </dl>
          </div>

          <p v-else class="mt-3 text-sm text-muted">
            {{
              t('categories.management.detail.noTranslation', {
                locale: t(`locales.${code}`),
              })
            }}
          </p>
        </section>
      </div>
    </UCard>

    <UModal
      v-model:open="archiveOpen"
      :title="t('categories.archive.title')"
      :description="t('categories.archive.description', { name: displayName })"
    >
      <template #body>
        <UAlert
          v-if="archiveError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="archiveError"
        />
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="archiveOpen = false">
            {{ t('categories.actions.cancel') }}
          </UButton>
          <UButton
            color="neutral"
            :loading="archiving"
            data-testid="confirm-archive-category"
            @click="confirmArchive"
          >
            {{ t('categories.archive.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="deleteOpen"
      :title="t('categories.delete.title')"
      :description="t('categories.delete.description', { name: displayName })"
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
            {{ t('categories.actions.cancel') }}
          </UButton>
          <UButton
            color="error"
            :loading="deleting"
            data-testid="confirm-delete-category"
            @click="confirmDelete"
          >
            {{ t('categories.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
