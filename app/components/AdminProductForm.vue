<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type { MediaSelection } from '#shared/types/media'
import type {
  AdminProduct,
  AdminProductOptions,
  SaveAdminProductInput,
  SaveAdminProductTranslation,
} from '#shared/types/products'

interface TranslationDraft {
  name: string
  slug: string
  description: string
  content: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const props = withDefaults(
  defineProps<{
    product?: AdminProduct | null
    submitLabel: string
    cancelTo: string
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    product: null,
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveAdminProductInput]
}>()

const { t, locale } = useI18n()
const getErrorMessage = useApiError()
const { can } = usePermissions()

const canArchive = computed(() => can('products_archive'))

const optionsRequest = useLazyFetch<AdminProductOptions>(
  '/api/admin/products/options',
  {
    query: { locale },
  },
)
const {
  data: options,
  error: optionsError,
  refresh: refreshOptions,
} = optionsRequest

if (import.meta.server) {
  await optionsRequest
}

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { name: '', slug: '', description: '', content: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())
const sku = ref('')
const brand = ref('')
const status = ref(true)
const imageSelection = ref<MediaSelection | null>(null)
const categoryIds = ref<string[]>([])
const localError = ref<string | null>(null)

const imagePickerValue = computed({
  get: () => imageSelection.value,
  set: (value: MediaSelection | null) => {
    imageSelection.value = value
  },
})

const statusValue = computed({
  get: () => (status.value ? 'active' : 'archived'),
  set: (value: string | number | undefined) => {
    status.value = value === 'active'
  },
})

watch(
  () => props.product,
  (product) => {
    const next = createDrafts()

    if (product) {
      for (const translation of product.translations) {
        next[translation.locale] = {
          name: translation.name,
          slug: translation.slug,
          description: translation.description,
          content: translation.content ?? '',
        }
      }
    }

    drafts.value = next
    sku.value = product?.sku ?? ''
    brand.value = product?.brand ?? ''
    status.value = product?.status ?? true
    imageSelection.value = product?.imageUrl
      ? {
          id: product.imageMediaId,
          url: product.imageUrl,
          alt: product.imageAlt,
        }
      : null
    categoryIds.value = product?.categories.map((category) => category.id) ?? []
  },
  { immediate: true },
)

const collator = computed(() => new Intl.Collator(locale.value))

const categoryItems = computed(() => {
  const labels = new Map<string, string>()

  for (const category of options.value?.categories ?? []) {
    labels.set(category.id, category.name)
  }

  for (const category of props.product?.categories ?? []) {
    if (!labels.has(category.id)) {
      labels.set(category.id, category.name)
    }
  }

  return [...labels.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => collator.value.compare(first.label, second.label))
})

const brandItems = computed(() => {
  const brands = new Set(options.value?.brands ?? [])

  if (props.product?.brand) {
    brands.add(props.product.brand)
  }

  return [...brands].sort((first, second) =>
    collator.value.compare(first, second),
  )
})

const statusItems = computed(() => [
  { label: t('products.management.active'), value: 'active' },
  { label: t('products.management.archived'), value: 'archived' },
])

const displayedError = computed(() => localError.value ?? props.errorMessage)

function buildPayload(): SaveAdminProductInput | null {
  const skuValue = sku.value.trim()
  const brandValue = brand.value.trim()

  if (!skuValue || !brandValue) {
    localError.value = t('products.form.invalidBase')

    return null
  }

  const translations: SaveAdminProductTranslation[] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const name = draft.name.trim()
    const slug = draft.slug.trim()
    const description = draft.description.trim()
    const hasAnyValue = Boolean(
      name || slug || description || draft.content.trim(),
    )

    if (!hasAnyValue) {
      continue
    }

    if (!name || !slug || !description) {
      localError.value = t('products.form.invalidTranslation', {
        locale: t(`locales.${code}`),
      })

      return null
    }

    translations.push({
      locale: code,
      name,
      slug,
      description,
      content: draft.content.trim() ? draft.content : null,
    })
  }

  if (!translations.length) {
    localError.value = t('products.form.translationRequired')

    return null
  }

  if (!translations.some((translation) => translation.locale === 'en')) {
    localError.value = t('products.form.englishRequired')

    return null
  }

  return {
    sku: skuValue,
    brand: brandValue,
    status: status.value,
    imageMediaId: imageSelection.value?.id ?? null,
    categoryIds: Array.isArray(categoryIds.value) ? [...categoryIds.value] : [],
    translations,
  }
}

function handleSubmit() {
  if (props.submitting) {
    return
  }

  localError.value = null
  const payload = buildPayload()

  if (payload) {
    emit('submit', payload)
  }
}
</script>

<template>
  <form class="space-y-6" novalidate @submit.prevent="handleSubmit">
    <UAlert
      v-if="optionsError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('products.errors.optionsUnavailable')"
      :description="getErrorMessage(optionsError)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refreshOptions()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <UAlert
      v-if="displayedError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="displayedError"
    />

    <UCard>
      <div class="grid gap-5 sm:grid-cols-2">
        <UFormField :label="t('products.management.sku')" name="sku">
          <UInput
            v-model="sku"
            dir="ltr"
            class="w-full"
            data-testid="product-sku"
          />
        </UFormField>

        <UFormField :label="t('products.management.brand')" name="brand">
          <UInputMenu
            v-model="brand"
            :items="brandItems"
            create-item
            open-on-click
            class="w-full"
            :placeholder="t('products.fields.brandPlaceholder')"
            data-testid="product-brand"
          />
        </UFormField>

        <UFormField :label="t('products.management.status')" name="status">
          <USelect
            v-model="statusValue"
            :items="statusItems"
            class="w-full"
            :disabled="!canArchive"
            data-testid="product-status"
          />
        </UFormField>

        <UFormField :label="t('products.fields.categories')" name="categoryIds">
          <USelectMenu
            v-model="categoryIds"
            :items="categoryItems"
            value-key="value"
            multiple
            class="w-full"
            :placeholder="t('products.fields.categoriesPlaceholder')"
            :search-input="{
              placeholder: t('products.fields.categoriesSearch'),
            }"
            data-testid="product-categories"
          />
        </UFormField>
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

    <UCard v-for="{ code } in supportedLocales" :key="code">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-semibold">
              {{ t(`locales.${code}`) }}
            </h2>
            <p class="mt-1 text-sm text-muted">
              {{ t('products.fields.translationHint') }}
            </p>
          </div>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{ code }}
          </UBadge>
        </div>
      </template>

      <div class="grid gap-5">
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField
            :label="t('products.management.name')"
            :name="`${code}-name`"
          >
            <UInput
              v-model="drafts[code].name"
              class="w-full"
              :data-testid="`product-${code}-name`"
            />
          </UFormField>

          <UFormField
            :label="t('products.management.slug')"
            :name="`${code}-slug`"
          >
            <UInput
              v-model="drafts[code].slug"
              dir="ltr"
              class="w-full"
              :data-testid="`product-${code}-slug`"
            />
          </UFormField>
        </div>

        <UFormField
          :label="t('products.management.shortDescription')"
          :name="`${code}-description`"
        >
          <UTextarea
            v-model="drafts[code].description"
            :rows="3"
            class="w-full"
            :data-testid="`product-${code}-description`"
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
                :placeholder="t('products.fields.contentPlaceholder')"
                :test-id="`product-${code}-content-editor`"
              />
              <template #fallback>
                <div aria-busy="true">
                  <USkeleton class="h-64 w-full rounded-lg" />
                  <p class="sr-only" role="status">{{ t('common.loading') }}</p>
                </div>
              </template>
            </Suspense>
          </div>
        </div>
      </div>
    </UCard>

    <div class="flex flex-wrap gap-3">
      <UButton
        type="submit"
        icon="i-lucide-save"
        :loading="submitting"
        data-testid="save-product"
      >
        {{ submitLabel }}
      </UButton>

      <UButton :to="cancelTo" color="neutral" variant="ghost">
        {{ t('products.actions.cancel') }}
      </UButton>
    </div>
  </form>
</template>
