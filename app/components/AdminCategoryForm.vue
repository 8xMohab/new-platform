<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type {
  AdminCategoryDetail,
  AdminCategoryOptions,
  AdminCategoryTranslation,
} from '#shared/types/categories'

interface SaveCategoryPayload {
  translations: AdminCategoryTranslation[]
  productIds: string[]
  reviewIds: string[]
}

interface TranslationDraft {
  name: string
  slug: string
  description: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const props = withDefaults(
  defineProps<{
    category?: AdminCategoryDetail | null
    submitLabel: string
    cancelTo: string
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    category: null,
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveCategoryPayload]
}>()

const { t, locale } = useI18n()
const getErrorMessage = useApiError()

const {
  data: options,
  pending: optionsPending,
  error: optionsError,
  refresh: refreshOptions,
} = useLazyFetch<AdminCategoryOptions>('/api/admin/categories/options', {
  query: { locale },
})

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { name: '', slug: '', description: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())
const productIds = ref<string[]>([])
const reviewIds = ref<string[]>([])
const localError = ref<string | null>(null)

watch(
  () => props.category,
  (category) => {
    const next = createDrafts()

    if (category) {
      for (const translation of category.translations) {
        next[translation.locale] = {
          name: translation.name,
          slug: translation.slug,
          description: translation.description,
        }
      }
    }

    drafts.value = next
    productIds.value = category?.products.map((product) => product.id) ?? []
    reviewIds.value = category?.reviews.map((review) => review.id) ?? []
  },
  { immediate: true },
)

const collator = computed(() => new Intl.Collator(locale.value))

const productItems = computed(() => {
  const labels = new Map<string, string>()

  for (const product of options.value?.products ?? []) {
    labels.set(product.id, `${product.name} · ${product.brand}`)
  }

  for (const product of props.category?.products ?? []) {
    if (!labels.has(product.id)) {
      labels.set(product.id, `${product.name} · ${product.brand}`)
    }
  }

  return [...labels.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => collator.value.compare(first.label, second.label))
})

const reviewItems = computed(() => {
  const labels = new Map<string, string>()

  function reviewLabel(title: string, status: string): string {
    return `${title} · ${t(`reviews.status.${status}`)}`
  }

  for (const review of options.value?.reviews ?? []) {
    labels.set(review.id, reviewLabel(review.title, review.status))
  }

  for (const review of props.category?.reviews ?? []) {
    if (!labels.has(review.id)) {
      labels.set(review.id, reviewLabel(review.title, review.status))
    }
  }

  return [...labels.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => collator.value.compare(first.label, second.label))
})

const displayedError = computed(() => localError.value ?? props.errorMessage)

function buildPayload(): SaveCategoryPayload | null {
  const translations: AdminCategoryTranslation[] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const name = draft.name.trim()
    const slug = draft.slug.trim()
    const description = draft.description.trim()
    const hasAnyValue = Boolean(name || slug || description)

    if (!hasAnyValue) {
      continue
    }

    if (!name || !slug) {
      localError.value = t('categories.form.invalidTranslation', {
        locale: t(`locales.${code}`),
      })

      return null
    }

    translations.push({
      locale: code,
      name,
      slug,
      description,
    })
  }

  if (!translations.length) {
    localError.value = t('categories.form.translationRequired')

    return null
  }

  if (!translations.some((translation) => translation.locale === 'en')) {
    localError.value = t('categories.form.englishRequired')

    return null
  }

  return {
    translations,
    productIds: Array.isArray(productIds.value) ? [...productIds.value] : [],
    reviewIds: Array.isArray(reviewIds.value) ? [...reviewIds.value] : [],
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
      :title="t('categories.errors.optionsUnavailable')"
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

    <UCard v-for="{ code } in supportedLocales" :key="code">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-semibold">
              {{ t(`locales.${code}`) }}
            </h2>
            <p class="mt-1 text-sm text-muted">
              {{ t('categories.fields.translationHint') }}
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
            :label="t('categories.fields.name')"
            :name="`${code}-name`"
          >
            <UInput
              v-model="drafts[code].name"
              class="w-full"
              :data-testid="`category-${code}-name`"
            />
          </UFormField>

          <UFormField
            :label="t('categories.fields.slug')"
            :name="`${code}-slug`"
          >
            <UInput
              v-model="drafts[code].slug"
              dir="ltr"
              class="w-full"
              :data-testid="`category-${code}-slug`"
            />
          </UFormField>
        </div>

        <UFormField
          :label="t('categories.fields.description')"
          :name="`${code}-description`"
        >
          <UTextarea
            v-model="drafts[code].description"
            :rows="3"
            class="w-full"
            :data-testid="`category-${code}-description`"
          />
        </UFormField>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('categories.fields.associationsTitle') }}
          </h2>
          <p class="mt-1 text-sm text-muted">
            {{ t('categories.fields.associationsHint') }}
          </p>
        </div>
      </template>

      <div
        v-if="optionsPending"
        class="grid gap-5 sm:grid-cols-2"
        role="status"
        :aria-label="t('common.loading')"
        aria-busy="true"
      >
        <div class="space-y-2">
          <USkeleton class="h-4 w-24 rounded-md" />
          <USkeleton class="h-10 w-full rounded-md" />
        </div>
        <div class="space-y-2">
          <USkeleton class="h-4 w-24 rounded-md" />
          <USkeleton class="h-10 w-full rounded-md" />
        </div>
      </div>
      <div v-else class="grid gap-5 sm:grid-cols-2">
        <UFormField :label="t('categories.fields.products')" name="productIds">
          <USelectMenu
            v-model="productIds"
            :items="productItems"
            value-key="value"
            multiple
            class="w-full"
            :placeholder="t('categories.fields.productsPlaceholder')"
            :search-input="{
              placeholder: t('categories.fields.productsSearch'),
            }"
            data-testid="category-products"
          />
        </UFormField>

        <UFormField :label="t('categories.fields.reviews')" name="reviewIds">
          <USelectMenu
            v-model="reviewIds"
            :items="reviewItems"
            value-key="value"
            multiple
            class="w-full"
            :placeholder="t('categories.fields.reviewsPlaceholder')"
            :search-input="{
              placeholder: t('categories.fields.reviewsSearch'),
            }"
            data-testid="category-reviews"
          />
        </UFormField>
      </div>
    </UCard>

    <div class="flex flex-wrap gap-3">
      <UButton
        type="submit"
        icon="i-lucide-save"
        :loading="submitting"
        data-testid="save-category"
      >
        {{ submitLabel }}
      </UButton>

      <UButton :to="cancelTo" color="neutral" variant="ghost">
        {{ t('categories.actions.cancel') }}
      </UButton>
    </div>
  </form>
</template>
