<script setup lang="ts">
const route = useRoute()
const { t, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()
const { can } = usePermissions()

const slug = computed(() => String(route.params.slug ?? ''))

const pageRequest = useLazyFetch(
  () => `/api/products/${encodeURIComponent(slug.value)}`,
  {
    query: { locale },
  },
)
const { data: product, pending, error, refresh } = pageRequest

function throwProductError() {
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    fatal: true,
  })
}

if (import.meta.server) {
  await pageRequest
  if (error.value || !product.value) {
    throwProductError()
  }
}

// The same page component is reused when navigating between products.
watch(
  error,
  (value) => {
    if (value) {
      throwProductError()
    }
  },
  { immediate: true },
)

const canEditContent = computed(() => can('products_update'))

const editingContent = ref(false)
const loadingContent = ref(false)
const savingContent = ref(false)
const contentDraft = ref('')
const contentError = ref<string | null>(null)

async function startEditingContent() {
  const current = product.value

  if (!current || loadingContent.value) {
    return
  }

  loadingContent.value = true
  contentError.value = null

  try {
    const result = await $fetch<{ locale: string; content: string | null }>(
      `/api/admin/products/${encodeURIComponent(current.id)}/content`,
      { query: { locale: current.locale } },
    )

    contentDraft.value = result.content ?? ''
    editingContent.value = true
  } catch (error) {
    toast.add({
      title: t('products.detail.content.loadError'),
      description: getErrorMessage(error),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  } finally {
    loadingContent.value = false
  }
}

async function saveContent() {
  const current = product.value

  if (!current || savingContent.value) {
    return
  }

  savingContent.value = true
  contentError.value = null

  try {
    await $fetch(
      `/api/admin/products/${encodeURIComponent(current.id)}/content`,
      {
        method: 'PUT',
        body: { locale: current.locale, content: contentDraft.value },
      },
    )
    await refresh()
    editingContent.value = false
    toast.add({
      title: t('products.detail.content.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    contentError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    savingContent.value = false
  }
}

function cancelEditingContent() {
  editingContent.value = false
  contentError.value = null
}

watch(product, () => {
  editingContent.value = false
  contentError.value = null
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({
  title: () => product.value?.name ?? t('products.meta.title'),
  description: () => product.value?.shortDescription ?? '',
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !product" variant="detail" />
  <UContainer v-else-if="product" class="py-12 sm:py-16">
    <UButton
      :to="localePath('/products')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('products.detail.back') }}
    </UButton>

    <div class="@container">
      <div class="mt-6 grid gap-8 @4xl:grid-cols-2 @4xl:items-start">
        <ProductImage
          :src="product.imageUrl"
          :alt="product.imageAlt ?? product.name"
          class="rounded-lg ring ring-default"
        />

        <div>
          <p class="text-sm font-medium text-primary">{{ product.brand }}</p>
          <h1
            class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            {{ product.name }}
          </h1>

          <p
            v-if="product.locale !== locale"
            class="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"
          >
            <UIcon name="i-lucide-languages" class="mt-1 size-4 shrink-0" />
            <span>{{
              t('products.fallbackNotice', {
                locale: t(`locales.${product.locale}`),
              })
            }}</span>
          </p>

          <ul
            v-if="product.categories.length"
            class="mt-4 flex flex-wrap gap-2"
            :aria-label="t('products.detail.categoriesLabel')"
          >
            <li v-for="category in product.categories" :key="category.id">
              <UBadge
                as="span"
                color="primary"
                variant="subtle"
                class="transition-colors hover:bg-primary/15"
              >
                <NuxtLink :to="localePath(`/categories/${category.slug}`)">
                  {{ category.name }}
                </NuxtLink>
              </UBadge>
            </li>
          </ul>

          <p class="mt-8 max-w-3xl leading-8 whitespace-pre-line">
            {{ product.description }}
          </p>
        </div>
      </div>

      <section
        v-if="product.contentHtml || canEditContent"
        class="mt-12 max-w-3xl border-t border-default pt-8"
        aria-labelledby="product-content-heading"
      >
        <div class="flex items-center justify-between gap-4">
          <h2 id="product-content-heading" class="text-2xl font-semibold">
            {{ t('products.detail.content.title') }}
          </h2>
          <UButton
            v-if="canEditContent && !editingContent"
            icon="i-lucide-pen"
            color="neutral"
            variant="ghost"
            size="sm"
            :loading="loadingContent"
            :aria-label="t('products.detail.content.edit')"
            :title="t('products.detail.content.edit')"
            data-testid="product-content-edit"
            @click="startEditingContent"
          />
        </div>

        <div v-if="editingContent" class="mt-6">
          <p class="text-sm font-medium text-muted">
            {{ t('products.detail.content.editorLabel') }}
          </p>

          <UAlert
            v-if="contentError"
            class="mt-4"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="contentError"
          />

          <div class="mt-3">
            <Suspense>
              <LazyMarkdownEditor
                v-model="contentDraft"
                :placeholder="t('products.detail.content.placeholder')"
                test-id="product-content-editor"
              />
              <template #fallback>
                <div aria-busy="true">
                  <USkeleton class="h-64 w-full rounded-lg" />
                  <p class="sr-only" role="status">{{ t('common.loading') }}</p>
                </div>
              </template>
            </Suspense>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <UButton
              icon="i-lucide-save"
              :loading="savingContent"
              data-testid="product-content-save"
              @click="saveContent"
            >
              {{ t('products.detail.content.save') }}
            </UButton>
            <UButton
              color="neutral"
              variant="ghost"
              :disabled="savingContent"
              data-testid="product-content-cancel"
              @click="cancelEditingContent"
            >
              {{ t('products.detail.content.cancel') }}
            </UButton>
          </div>
        </div>

        <!-- eslint-disable vue/no-v-html -- rendered server-side from Markdown with raw HTML disabled -->
        <div
          v-else-if="product.contentHtml"
          class="editorial-prose mt-6"
          data-testid="product-content"
          v-html="product.contentHtml"
        />
        <!-- eslint-enable vue/no-v-html -->
      </section>
    </div>

    <section
      class="mt-16 border-t border-default pt-10 @container"
      aria-labelledby="product-reviews-heading"
    >
      <div
        class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h2 id="product-reviews-heading" class="text-2xl font-semibold">
            {{ t('products.detail.reviews.title') }}
          </h2>
          <p class="mt-2 leading-7 text-muted">
            {{ t('products.detail.reviews.description') }}
          </p>
        </div>
        <UButton
          v-if="product?.reviewCategory"
          :to="localePath(`/categories/${product.reviewCategory.slug}#reviews`)"
          color="neutral"
          variant="link"
          trailing-icon="i-lucide-arrow-right"
          class="shrink-0 self-start sm:self-auto"
        >
          {{ t('products.detail.reviews.viewMore') }}
        </UButton>
      </div>

      <ul
        v-if="product?.reviews.length"
        class="mt-8 grid gap-6 @4xl:grid-cols-2 @6xl:grid-cols-3"
      >
        <li v-for="review in product.reviews" :key="review.id">
          <UCard
            :ui="{
              root: 'h-full overflow-hidden',
              body: 'flex h-full flex-col p-0 sm:p-0',
            }"
          >
            <NuxtLink
              :to="localePath(`/reviews/${review.slug}`)"
              class="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              tabindex="-1"
              aria-hidden="true"
            >
              <ReviewCover
                :src="review.coverImageUrl"
                :alt="review.coverImageAlt ?? review.title"
              />
            </NuxtLink>

            <div class="flex flex-1 flex-col gap-2 p-4">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-semibold text-highlighted">
                  <NuxtLink :to="localePath(`/reviews/${review.slug}`)">
                    {{ review.title }}
                  </NuxtLink>
                </h3>
                <UBadge
                  v-if="review.locale !== locale"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                  icon="i-lucide-languages"
                  class="shrink-0"
                >
                  {{
                    t('reviews.fallbackBadge', {
                      locale: t(`locales.${review.locale}`),
                    })
                  }}
                </UBadge>
              </div>
              <p class="text-sm leading-6 text-muted">
                {{ review.description }}
              </p>
            </div>
          </UCard>
        </li>
      </ul>

      <div
        v-else
        class="mt-8 flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-14 text-center"
      >
        <span
          class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
          aria-hidden="true"
        >
          <UIcon name="i-lucide-newspaper" class="size-6" />
        </span>
        <p class="mt-4 font-medium">
          {{ t('products.detail.reviews.emptyTitle') }}
        </p>
        <p class="mt-1 max-w-md text-sm leading-6 text-muted">
          {{ t('products.detail.reviews.emptyDescription') }}
        </p>
      </div>
    </section>
  </UContainer>
</template>
