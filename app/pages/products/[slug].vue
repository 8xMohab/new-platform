<script setup lang="ts">
const route = useRoute()
const { t, locale } = useI18n()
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

const asideExploreLinks = computed(() => [
  {
    key: 'products',
    label: t('products.detail.back'),
    to: localePath('/products'),
    icon: 'i-lucide-package',
  },
  {
    key: 'reviews',
    label: t('navigation.items.reviews'),
    to: localePath('/reviews'),
    icon: 'i-lucide-newspaper',
  },
  {
    key: 'shop',
    label: t('navigation.items.shop'),
    to: localePath('/shop'),
    icon: 'i-lucide-gift',
  },
])

watch(product, () => {
  editingContent.value = false
  contentError.value = null
})

useSeoMeta({
  title: () => product.value?.name ?? t('products.meta.title'),
  description: () => product.value?.shortDescription ?? '',
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !product" variant="detail" />
  <UContainer v-else-if="product" class="py-12 sm:py-16">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.products'), to: '/products' },
        { label: product.name },
      ]"
    />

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

      <div class="mt-12 grid gap-10 @6xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div class="min-w-0 space-y-12">
          <section
            v-if="product.contentHtml || canEditContent"
            class="max-w-3xl"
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
                      <p class="sr-only" role="status">
                        {{ t('common.loading') }}
                      </p>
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

          <section
            class="@container border-t border-default pt-10"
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
                :to="
                  localePath(
                    `/categories/${product.reviewCategory.slug}#reviews`,
                  )
                "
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
        </div>

        <aside
          class="hidden @6xl:block"
          :aria-label="t('products.detail.aside.label')"
        >
          <div class="sticky top-24 space-y-6">
            <UCard :ui="{ body: 'p-5' }">
              <h2 class="flex items-center gap-2 font-semibold">
                <UIcon name="i-lucide-info" class="size-4 text-primary" />
                {{ t('products.detail.aside.detailsTitle') }}
              </h2>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex items-start justify-between gap-3">
                  <dt class="text-muted">
                    {{ t('products.detail.aside.brandLabel') }}
                  </dt>
                  <dd class="text-end font-medium text-highlighted">
                    {{ product.brand }}
                  </dd>
                </div>
                <div
                  v-if="product.categories.length"
                  class="flex items-start justify-between gap-3"
                >
                  <dt class="shrink-0 text-muted">
                    {{ t('products.detail.categoriesLabel') }}
                  </dt>
                  <dd class="min-w-0">
                    <ul class="flex flex-wrap justify-end gap-1.5">
                      <li
                        v-for="category in product.categories"
                        :key="category.id"
                      >
                        <UBadge
                          as="span"
                          color="primary"
                          variant="subtle"
                          size="sm"
                          class="transition-colors hover:bg-primary/15"
                        >
                          <NuxtLink
                            :to="localePath(`/categories/${category.slug}`)"
                          >
                            {{ category.name }}
                          </NuxtLink>
                        </UBadge>
                      </li>
                    </ul>
                  </dd>
                </div>
                <div class="flex items-start justify-between gap-3">
                  <dt class="text-muted">
                    {{ t('navigation.settings.language') }}
                  </dt>
                  <dd class="text-end font-medium text-highlighted">
                    {{ t(`locales.${product.locale}`) }}
                  </dd>
                </div>
              </dl>
            </UCard>

            <UCard :ui="{ body: 'p-5' }">
              <span
                class="flex size-9 items-center justify-center rounded-lg bg-success/10 text-success"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-shield-check" class="size-4" />
              </span>
              <h2 class="mt-3 font-semibold">
                {{ t('products.detail.aside.tipTitle') }}
              </h2>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ t('products.detail.aside.tipDescription') }}
              </p>
            </UCard>

            <UCard :ui="{ body: 'p-5' }">
              <h2 class="font-semibold">
                {{ t('products.detail.aside.exploreTitle') }}
              </h2>
              <ul class="mt-3 space-y-1 text-sm">
                <li v-for="link in asideExploreLinks" :key="link.key">
                  <NuxtLink
                    :to="link.to"
                    class="flex items-center gap-2 rounded-md px-2 py-2 font-medium text-muted transition-colors hover:bg-elevated hover:text-highlighted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <UIcon
                      :name="link.icon"
                      class="size-4 shrink-0 text-dimmed"
                    />
                    <span class="min-w-0 truncate">{{ link.label }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </UCard>
          </div>
        </aside>
      </div>
    </div>
  </UContainer>
</template>
