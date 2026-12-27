<script setup lang="ts">
import type { AdminResourceSearchable } from '~/types/admin-resource'
definePageMeta({
  requiredPermission: 'roles_read',
})

interface AdminRole {
  id: string
  label: string
  level: number
  permissions: string[]
  permissionCount: number
  userCount: number
  createdAt: string
  updatedAt: string
}

const { t, d } = useI18n()
const localePath = useLocalePath()
const { user, isRoot, can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: roles,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminRole[]>('/api/admin/roles')

const { value: queryValue } = useAdminResourceQuery()
const searchTerm = computed(() => queryValue('search'))
const actorLevel = computed(() => user.value?.role?.level ?? 0)

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    placeholder: t('roles.list.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-roles-search',
  },
])

function canManageRole(role: AdminRole): boolean {
  return (
    isRoot.value || (Boolean(user.value?.role) && role.level < actorLevel.value)
  )
}

function canEditRole(role: AdminRole): boolean {
  return can('roles_update') && canManageRole(role)
}

const filteredRoles = computed(() => {
  const term = searchTerm.value.trim().toLocaleLowerCase()

  if (!term) {
    return roles.value ?? []
  }

  return (roles.value ?? []).filter((role) =>
    role.label.toLocaleLowerCase().includes(term),
  )
})

useSeoMeta({ title: () => t('roles.list.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.roles') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">{{ t('roles.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('roles.list.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('roles.list.description') }}
        </p>
      </div>

      <UButton
        v-if="can('roles_create')"
        :to="localePath('/admin/roles/create')"
        icon="i-lucide-plus"
      >
        {{ t('roles.actions.create') }}
      </UButton>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <div
      v-if="pending && !roles?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-44 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('roles.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!roles?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-key-round" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('roles.list.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('roles.list.emptyDescription') }}
      </p>

      <UButton
        v-if="can('roles_create')"
        class="mt-6"
        :to="localePath('/admin/roles/create')"
        icon="i-lucide-plus"
      >
        {{ t('roles.actions.create') }}
      </UButton>
    </div>

    <div
      v-else-if="!filteredRoles.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search-x" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('roles.list.noResultsTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('roles.list.noResultsDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="role in filteredRoles" :key="role.id">
        <article
          class="flex h-full flex-col gap-4 rounded-lg bg-default p-5 ring ring-default"
        >
          <div class="flex items-start justify-between gap-3">
            <h2 class="min-w-0 truncate text-lg font-semibold text-highlighted">
              {{ role.label }}
            </h2>
            <UBadge color="primary" variant="subtle" class="shrink-0">
              {{ t('roles.card.level', { level: role.level }) }}
            </UBadge>
          </div>

          <div class="flex flex-wrap gap-2">
            <UBadge color="neutral" variant="subtle" size="sm">
              {{
                t('roles.card.permissions', {
                  count: role.permissionCount,
                })
              }}
            </UBadge>
            <UBadge color="neutral" variant="subtle" size="sm">
              {{
                t('roles.card.assignedUsers', {
                  count: role.userCount,
                })
              }}
            </UBadge>
          </div>

          <p class="text-xs text-muted">
            {{
              t('roles.card.updated', {
                date: d(new Date(role.updatedAt), 'short'),
              })
            }}
          </p>

          <div
            class="mt-auto flex flex-wrap gap-2 border-t border-default pt-4"
          >
            <UButton
              :to="localePath(`/admin/roles/${role.id}`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-eye"
            >
              {{ t('roles.actions.view') }}
            </UButton>
            <UButton
              v-if="canEditRole(role)"
              :to="localePath(`/admin/roles/${role.id}/edit`)"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-pencil"
            >
              {{ t('roles.actions.edit') }}
            </UButton>
          </div>
        </article>
      </li>
    </ul>
  </UContainer>
</template>
