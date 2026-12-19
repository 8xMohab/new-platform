<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import { buildContentPath } from '#shared/utils/content'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'products_update',
})

interface AdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  contentPath: string | null
}

interface AdminProduct {
  id: string
  sku: string
  brand: string
  status: boolean
  createdAt: string
  updatedAt: string
  translations: AdminProductTranslation[]
}

interface TranslationDraft {
  name: string
  slug: string
  description: string
  contentEnabled: boolean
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
const isDev = import.meta.dev

const {
  data: product,
  error: loadError,
  refresh,
} = await useFetch<AdminProduct>(
  () => `/api/admin/products/${encodeURIComponent(productId.value)}`,
)

function throwProductError() {
  throw createError({
    statusCode: loadError.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (loadError.value || !product.value) {
  throwProductError()
}

watch(loadError, (value) => {
  if (value) {
    throwProductError()
  }
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { name: '', slug: '', description: '', contentEnabled: false },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())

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
        contentEnabled: Boolean(translation.contentPath),
      }
    }

    drafts.value = next
  },
  { immediate: true },
)

const contentPaths = computed(
  () =>
    Object.fromEntries(
      supportedLocales.map(({ code }) => [
        code,
        drafts.value[code].contentEnabled
          ? buildContentPath('products', productId.value, code)
          : null,
      ]),
    ) as Record<SupportedLocale, string | null>,
)

const enContentPath = computed(() => contentPaths.value.en)
const arContentPath = computed(() => contentPaths.value.ar)

const { data: enContent } = await useEditorialContent(
  'products',
  enContentPath,
  'admin-product-content-en',
)
const { data: arContent } = await useEditorialContent(
  'products',
  arContentPath,
  'admin-product-content-ar',
)

const contentPreviews = computed<Record<SupportedLocale, unknown>>(() => ({
  en: enContent.value,
  ar: arContent.value,
}))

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
      draft.contentEnabled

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
      contentPath: draft.contentEnabled
        ? buildContentPath('products', productId.value, code)
        : null,
    })
  }

  saving.value = true

  try {
    await $fetch(`/api/admin/products/${encodeURIComponent(productId.value)}`, {
      method: 'PUT',
      body: { translations },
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
  <UContainer v-if="product" class="py-12">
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
        <div class="flex flex-wrap items-start justify-between gap-4">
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

          <div class="max-w-xs">
            <a
              v-if="!isDev"
              :href="`/_studio?redirect=${encodeURIComponent(route.fullPath)}`"
              class="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <UIcon name="i-lucide-pen-line" class="size-4" />
              {{ t('products.management.openStudio') }}
            </a>
            <p v-else class="flex items-start gap-2 text-sm text-muted">
              <UIcon name="i-lucide-pen-line" class="mt-0.5 size-4 shrink-0" />
              {{ t('products.management.studioDevHint') }}
            </p>
            <p class="mt-2 text-xs text-muted">
              {{ t('products.management.studioPermissionHint') }}
            </p>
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

          <div class="rounded-lg border border-default p-4">
            <USwitch
              v-model="drafts[code].contentEnabled"
              :data-testid="`${code}-content`"
              :label="t('products.management.contentEnabled')"
            />

            <template v-if="drafts[code].contentEnabled">
              <p class="mt-3 text-sm text-muted">
                {{ t('products.management.contentHint') }}
              </p>
              <code
                class="mt-2 block overflow-x-auto rounded bg-elevated px-3 py-2 text-xs"
              >
                content/{{ contentPaths[code] }}
              </code>

              <div class="mt-4">
                <p
                  class="text-xs font-medium tracking-wide text-muted uppercase"
                >
                  {{ t('products.management.contentPreview') }}
                </p>
                <div v-if="contentPreviews[code]" class="editorial-prose mt-3">
                  <ContentRenderer :value="contentPreviews[code]" />
                </div>
                <p v-else class="mt-2 text-sm text-muted">
                  {{ t('products.management.contentMissing') }}
                </p>
              </div>
            </template>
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

        <UButton icon="i-lucide-save" :loading="saving" @click="save">
          {{ t('products.management.save') }}
        </UButton>
      </div>
    </div>
  </UContainer>
</template>
