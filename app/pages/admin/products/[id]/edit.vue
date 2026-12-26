<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type { MediaSelection } from '#shared/types/media'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'products_update',
})

interface AdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  content: string | null
}

interface AdminProduct {
  id: string
  sku: string
  brand: string
  status: boolean
  imageMediaId: string | null
  imageUrl: string | null
  imageAlt: string | null
  createdAt: string
  updatedAt: string
  translations: AdminProductTranslation[]
}

interface TranslationDraft {
  name: string
  slug: string
  description: string
  content: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const route = useRoute()
const { t, locale, localeProperties, d } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const productId = computed(() => String(route.params.id ?? ''))

const displayName = computed(() => {
  const value = product.value

  if (!value) {
    return ''
  }

  return pickTranslation(value.translations, locale.value)?.name ?? value.brand
})

const pageRequest = useLazyFetch<AdminProduct>(
  () => `/api/admin/products/${encodeURIComponent(productId.value)}`,
)
const { data: product, pending, error: loadError, refresh } = pageRequest

function throwProductError() {
  throw createError({
    statusCode: loadError.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !product.value) {
    throwProductError()
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throwProductError()
    }
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { name: '', slug: '', description: '', content: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())
const imageSelection = ref<MediaSelection | null>(null)

const imagePickerValue = computed({
  get: () => imageSelection.value,
  set: (value: MediaSelection | null) => {
    imageSelection.value = value
  },
})

watch(
  product,
  (value) => {
    if (!value) {
      return
    }

    const next = createDrafts()

    for (const translation of value.translations) {
      next[translation.locale] = {
        name: translation.name,
        slug: translation.slug,
        description: translation.description,
        content: translation.content ?? '',
      }
    }

    drafts.value = next
    imageSelection.value = value.imageUrl
      ? {
          id: value.imageMediaId,
          url: value.imageUrl,
          alt: value.imageAlt,
        }
      : null
  },
  { immediate: true },
)

const saving = ref(false)
const errorMessage = ref<string | null>(null)

async function save() {
  if (saving.value) {
    return
  }

  errorMessage.value = null
  const translations: AdminProductTranslation[] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const hasAnyValue =
      draft.name.trim() ||
      draft.slug.trim() ||
      draft.description.trim() ||
      draft.content.trim()

    if (!hasAnyValue) {
      continue
    }

    if (!draft.name.trim() || !draft.slug.trim() || !draft.description.trim()) {
      errorMessage.value = t('products.management.required')

      return
    }

    translations.push({
      locale: code,
      name: draft.name.trim(),
      slug: draft.slug.trim(),
      description: draft.description.trim(),
      content: draft.content.trim() ? draft.content : null,
    })
  }

  saving.value = true

  try {
    await $fetch(`/api/admin/products/${encodeURIComponent(productId.value)}`, {
      method: 'PUT',
      body: {
        translations,
        imageMediaId: imageSelection.value?.id ?? null,
      },
    })
    await refresh()
    toast.add({
      title: t('products.management.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('products.management.editTitle') })
</script>

<template>
  <AppPageSkeleton v-if="pending && !product" variant="form" />
  <UContainer v-else-if="product" class="py-12">
    <UButton
      :to="localePath('/admin/products')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('products.management.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('products.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ displayName }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ t('products.management.sku') }}: {{ product.sku }} ·
          {{ product.brand }}
        </p>
      </div>

      <UBadge :color="product.status ? 'success' : 'neutral'" variant="subtle">
        {{
          product.status
            ? t('products.management.active')
            : t('products.management.archived')
        }}
      </UBadge>
    </div>

    <div class="mt-8 grid gap-6">
      <UCard>
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('products.management.productInfo') }}
          </h2>
          <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <div>
              <dt class="text-muted">
                {{ t('products.management.brand') }}
              </dt>
              <dd class="font-medium">{{ product.brand }}</dd>
            </div>
            <div>
              <dt class="text-muted">
                {{ t('products.management.sku') }}
              </dt>
              <dd class="font-medium">{{ product.sku }}</dd>
            </div>
            <div>
              <dt class="text-muted">
                {{ t('products.management.status') }}
              </dt>
              <dd class="font-medium">
                {{
                  product.status
                    ? t('products.management.active')
                    : t('products.management.archived')
                }}
              </dd>
            </div>
          </dl>
        </div>
      </UCard>

      <UCard>
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('products.management.imageTitle') }}
          </h2>
          <p class="mt-1 text-sm text-muted">
            {{ t('products.management.imageDescription') }}
          </p>
          <div class="mt-4">
            <Suspense>
              <LazyMediaPicker
                v-model="imagePickerValue"
                test-id="product-image"
              />
              <template #fallback>
                <div aria-busy="true">
                  <USkeleton class="h-10 w-full rounded-md" />
                  <p class="sr-only" role="status">{{ t('common.loading') }}</p>
                </div>
              </template>
            </Suspense>
          </div>
        </div>
      </UCard>

      <UAlert
        v-if="errorMessage"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :description="errorMessage"
      />

      <UCard v-for="{ code } in supportedLocales" :key="code">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-semibold">
              {{ t(`locales.${code}`) }}
            </h2>
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ code }}
            </UBadge>
          </div>
        </template>

        <div class="grid gap-5">
          <UFormField
            :label="t('products.management.name')"
            :name="`${code}-name`"
          >
            <UInput
              v-model="drafts[code].name"
              :data-testid="`${code}-name`"
              class="w-full"
            />
          </UFormField>

          <UFormField
            :label="t('products.management.slug')"
            :name="`${code}-slug`"
          >
            <UInput
              v-model="drafts[code].slug"
              :data-testid="`${code}-slug`"
              class="w-full"
            />
          </UFormField>

          <UFormField
            :label="t('products.management.shortDescription')"
            :name="`${code}-description`"
          >
            <UTextarea
              v-model="drafts[code].description"
              :data-testid="`${code}-description`"
              :rows="3"
              class="w-full"
            />
          </UFormField>

          <div>
            <p class="text-sm font-medium text-highlighted">
              {{ t('products.management.detailedContent') }}
            </p>
            <p class="mt-1 text-sm text-muted">
              {{ t('products.management.detailedContentHint') }}
            </p>

            <div class="mt-3">
              <Suspense>
                <LazyMarkdownEditor
                  v-model="drafts[code].content"
                  :placeholder="t('products.detail.content.placeholder')"
                  :test-id="`${code}-content-editor`"
                />
                <template #fallback>
                  <div aria-busy="true">
                    <USkeleton class="h-64 w-full rounded-lg" />
                    <p class="sr-only" role="status">
                      {{ t('common.loading') }}
                    </p>
                  </div>
                </template>
              </Suspense>
            </div>
          </div>
        </div>
      </UCard>

      <div class="flex flex-wrap items-center justify-between gap-4">
        <p class="text-xs text-muted">
          {{
            t('products.management.updated', {
              date: d(new Date(product.updatedAt), 'short'),
            })
          }}
        </p>

        <UButton
          icon="i-lucide-save"
          :loading="saving"
          data-testid="save-product"
          @click="save"
        >
          {{ t('products.management.save') }}
        </UButton>
      </div>
    </div>
  </UContainer>
</template>
