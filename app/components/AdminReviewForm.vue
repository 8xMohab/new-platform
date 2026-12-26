<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type { MediaSelection } from '#shared/types/media'
import type {
  AdminReview,
  AdminReviewOptions,
  AdminReviewTranslation,
} from '#shared/types/reviews'

interface SaveReviewPayload {
  coverImageUrl: string | null
  coverMediaId: string | null
  categoryIds: string[]
  productIds: string[]
  translations: AdminReviewTranslation[]
}

interface TranslationDraft {
  title: string
  slug: string
  description: string
  content: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const props = withDefaults(
  defineProps<{
    review?: AdminReview | null
    submitLabel: string
    cancelTo: string
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    review: null,
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveReviewPayload]
}>()

const { t, locale } = useI18n()
const getErrorMessage = useApiError()

const {
  data: options,
  pending: optionsPending,
  error: optionsError,
  refresh: refreshOptions,
} = useLazyFetch<AdminReviewOptions>('/api/admin/reviews/options', {
  query: { locale },
})

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { title: '', slug: '', description: '', content: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())
const coverSelection = ref<MediaSelection | null>(null)
const coverPickerValue = computed({
  get: () => coverSelection.value,
  set: (value: MediaSelection | null) => {
    coverSelection.value = value
  },
})
const categoryIds = ref<string[]>([])
const productIds = ref<string[]>([])
const localError = ref<string | null>(null)

watch(
  () => props.review,
  (review) => {
    const next = createDrafts()

    if (review) {
      for (const translation of review.translations) {
        next[translation.locale] = {
          title: translation.title,
          slug: translation.slug,
          description: translation.description,
          content: translation.content,
        }
      }
    }

    drafts.value = next
    coverSelection.value = review?.coverImageUrl
      ? {
          id: review.coverMediaId,
          url: review.coverImageUrl,
          alt: review.coverImageAlt,
        }
      : null
    categoryIds.value = review?.categories.map((category) => category.id) ?? []
    productIds.value = review?.products.map((product) => product.id) ?? []
  },
  { immediate: true },
)

const collator = computed(() => new Intl.Collator(locale.value))

const categoryItems = computed(() => {
  const labels = new Map<string, string>()

  for (const category of options.value?.categories ?? []) {
    labels.set(category.id, category.name)
  }

  for (const category of props.review?.categories ?? []) {
    if (!labels.has(category.id)) {
      labels.set(category.id, category.name)
    }
  }

  return [...labels.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => collator.value.compare(first.label, second.label))
})

const productItems = computed(() => {
  const labels = new Map<string, string>()

  for (const product of options.value?.products ?? []) {
    labels.set(product.id, `${product.name} · ${product.brand}`)
  }

  for (const product of props.review?.products ?? []) {
    if (!labels.has(product.id)) {
      labels.set(product.id, `${product.name} · ${product.brand}`)
    }
  }

  return [...labels.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => collator.value.compare(first.label, second.label))
})

const displayedError = computed(() => localError.value ?? props.errorMessage)

function buildPayload(): SaveReviewPayload | null {
  const translations: AdminReviewTranslation[] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const title = draft.title.trim()
    const slug = draft.slug.trim()
    const description = draft.description.trim()
    const content = draft.content.trim()
    const hasAnyValue = Boolean(title || slug || description || content)

    if (!hasAnyValue) {
      continue
    }

    if (!title || !slug || !description || !content) {
      localError.value = t('reviews.form.invalidTranslation', {
        locale: t(`locales.${code}`),
      })

      return null
    }

    translations.push({
      locale: code,
      title,
      slug,
      description,
      content: draft.content,
    })
  }

  if (!translations.length) {
    localError.value = t('reviews.form.translationRequired')

    return null
  }

  const coverSelectionValue = coverSelection.value
  const legacyCoverUrl =
    coverSelectionValue && !coverSelectionValue.id
      ? coverSelectionValue.url?.trim() || null
      : null

  if (legacyCoverUrl) {
    try {
      const url = new URL(legacyCoverUrl)

      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Invalid protocol')
      }
    } catch {
      localError.value = t('reviews.form.invalidCoverImage')

      return null
    }
  }

  return {
    coverMediaId: coverSelectionValue?.id ?? null,
    coverImageUrl: legacyCoverUrl,
    categoryIds: Array.isArray(categoryIds.value) ? [...categoryIds.value] : [],
    productIds: Array.isArray(productIds.value) ? [...productIds.value] : [],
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
      :title="t('reviews.errors.optionsUnavailable')"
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
        <UFormField
          :label="t('reviews.fields.coverImageUrl')"
          name="coverMediaId"
          class="sm:col-span-2"
        >
          <Suspense>
            <LazyMediaPicker
              v-model="coverPickerValue"
              test-id="review-cover-image"
            />
            <template #fallback>
              <div aria-busy="true">
                <USkeleton class="h-10 w-full rounded-md" />
                <p class="sr-only" role="status">{{ t('common.loading') }}</p>
              </div>
            </template>
          </Suspense>
        </UFormField>

        <template v-if="optionsPending">
          <div
            class="space-y-2 sm:col-span-2"
            role="status"
            :aria-label="t('common.loading')"
            aria-busy="true"
          >
            <USkeleton class="h-4 w-24 rounded-md" />
            <USkeleton class="h-10 w-full rounded-md" />
          </div>
        </template>
        <template v-else>
          <UFormField
            :label="t('reviews.fields.categories')"
            name="categoryIds"
          >
            <USelectMenu
              v-model="categoryIds"
              :items="categoryItems"
              value-key="value"
              multiple
              class="w-full"
              :placeholder="t('reviews.fields.categoriesPlaceholder')"
              :search-input="{
                placeholder: t('reviews.fields.categoriesSearch'),
              }"
              data-testid="review-categories"
            />
          </UFormField>

          <UFormField :label="t('reviews.fields.products')" name="productIds">
            <USelectMenu
              v-model="productIds"
              :items="productItems"
              value-key="value"
              multiple
              class="w-full"
              :placeholder="t('reviews.fields.productsPlaceholder')"
              :search-input="{
                placeholder: t('reviews.fields.productsSearch'),
              }"
              data-testid="review-products"
            />
          </UFormField>
        </template>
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
              {{ t('reviews.fields.translationHint') }}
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
            :label="t('reviews.fields.title')"
            :name="`${code}-title`"
          >
            <UInput
              v-model="drafts[code].title"
              class="w-full"
              :data-testid="`review-${code}-title`"
            />
          </UFormField>

          <UFormField :label="t('reviews.fields.slug')" :name="`${code}-slug`">
            <UInput
              v-model="drafts[code].slug"
              class="w-full"
              :data-testid="`review-${code}-slug`"
            />
          </UFormField>
        </div>

        <UFormField
          :label="t('reviews.fields.description')"
          :name="`${code}-description`"
        >
          <UTextarea
            v-model="drafts[code].description"
            :rows="3"
            class="w-full"
            :data-testid="`review-${code}-description`"
          />
        </UFormField>

        <div>
          <p class="text-sm font-medium text-highlighted">
            {{ t('reviews.fields.content') }}
          </p>

          <div class="mt-3">
            <Suspense>
              <LazyMarkdownEditor
                v-model="drafts[code].content"
                :placeholder="t('reviews.fields.contentPlaceholder')"
                :test-id="`review-${code}-content-editor`"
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
        data-testid="save-review"
      >
        {{ submitLabel }}
      </UButton>

      <UButton :to="cancelTo" color="neutral" variant="ghost">
        {{ t('reviews.actions.cancel') }}
      </UButton>
    </div>
  </form>
</template>
