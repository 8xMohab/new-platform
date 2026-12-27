<script setup lang="ts">
import type { AdminCategory } from '#shared/types/categories'
import { pickTranslation } from '#shared/utils/translation'
import type { AdminResourceSearchable } from '~/types/admin-resource'

definePageMeta({
  requiredPermission: 'categories_read',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: categories,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminCategory[]>('/api/admin/categories')

const { value: queryValue } = useAdminResourceQuery()

const statusItems = computed(() => [
  { label: t('categories.management.allStatuses'), value: 'all' },
  { label: t('categories.management.active'), value: 'active' },
  { label: t('categories.management.archived'), value: 'archived' },
])

const currentFilters = computed(() => ({
  search: queryValue('search'),
  status: queryValue('status', 'all'),
}))

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    placeholder: t('categories.management.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-categories-search',
  },
  {
    type: 'select',
    key: 'status',
    ariaLabel: t('categories.management.statusFilterLabel'),
    defaultValue: 'all',
    items: statusItems.value,
    dataTestId: 'admin-categories-status',
  },
])

function displayName(category: AdminCategory): string {
  return (
    pickTranslation(category.translations, locale.value)?.name ??
    t('categories.management.noTranslations')
  )
}

const filteredCategories = computed(() => {
  const filters = currentFilters.value
  const term = filters.search.trim().toLocaleLowerCase()

  return (categories.value ?? []).filter((category) => {
    if (filters.status === 'active' && !category.status) {
      return false
    }

    if (filters.status === 'archived' && category.status) {
      return false
    }

    if (!term) {
      return true
    }

    return category.translations
      .flatMap((translation) => [
        translation.name,
        translation.slug,
        translation.description,
      ])
      .some((value) => value.toLocaleLowerCase().includes(term))
  })
})

useSeoMeta({ title: () => t('categories.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.categories') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('categories.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('categories.management.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('categories.management.description') }}
        </p>
      </div>

      <UButton
        v-if="can('categories_create')"
        :to="localePath('/admin/categories/create')"
        icon="i-lucide-plus"
      >
        {{ t('categories.actions.create') }}
      </UButton>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <div
      v-if="pending && !categories?.length"
      class="mt-8 grid gap-6 lg:grid-cols-2"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-52 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('categories.management.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!categories?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-tags" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{ t('categories.management.emptyTitle') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('categories.management.emptyDescription') }}
      </p>
      <UButton
        v-if="can('categories_create')"
        class="mt-6"
        :to="localePath('/admin/categories/create')"
        icon="i-lucide-plus"
      >
        {{ t('categories.actions.create') }}
      </UButton>
    </div>

    <div
      v-else-if="!filteredCategories.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search-x" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{ t('categories.management.noResultsTitle') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('categories.management.noResultsDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 lg:grid-cols-2">
      <li
        v-for="category in filteredCategories"
        :key="category.id"
        class="flex flex-col gap-4 rounded-lg bg-default p-5 ring ring-default"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium text-muted">
              {{
                category.status
                  ? t('categories.management.active')
                  : t('categories.management.archived')
              }}
            </p>
            <h2 class="mt-1 truncate text-lg font-semibold text-highlighted">
              <NuxtLink
                :to="localePath(`/admin/categories/${category.id}`)"
                class="hover:underline"
              >
                {{ displayName(category) }}
              </NuxtLink>
            </h2>
          </div>

          <UBadge
            :color="category.status ? 'success' : 'neutral'"
            variant="subtle"
            class="shrink-0"
          >
            {{
              category.status
                ? t('categories.management.active')
                : t('categories.management.archived')
            }}
          </UBadge>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <UBadge
            v-for="translation in category.translations"
            :key="translation.locale"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ t(`locales.${translation.locale}`) }}
          </UBadge>
          <UBadge
            v-if="!category.translations.length"
            color="warning"
            variant="subtle"
            size="sm"
          >
            {{ t('categories.management.noTranslations') }}
          </UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{
              t('categories.management.productCount', {
                count: category.productCount,
              })
            }}
          </UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{
              t('categories.management.reviewCount', {
                count: category.reviewCount,
              })
            }}
          </UBadge>
        </div>

        <div
          class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4"
        >
          <span class="text-xs text-muted">
            {{
              t('categories.management.updated', {
                date: d(new Date(category.updatedAt), 'short'),
              })
            }}
          </span>

          <div class="flex flex-wrap items-center gap-2">
            <UButton
              :to="localePath(`/admin/categories/${category.id}`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-eye"
            >
              {{ t('categories.actions.view') }}
            </UButton>
            <UButton
              v-if="can('categories_update')"
              :to="localePath(`/admin/categories/${category.id}/edit`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-pencil"
            >
              {{ t('categories.actions.edit') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
