<script setup lang="ts">
import type { AdminResourceSearchable } from '~/types/admin-resource'
definePageMeta({
  requiredPermission: 'users_read',
})

type UserStatus = 'active' | 'suspended' | 'disabled'

interface AdminUserRole {
  id: string
  label: string
  level: number
}

interface AdminUser {
  id: string
  email: string | null
  phone: string | null
  fullName: string | null
  jobTitle: string | null
  staff: boolean
  isRoot: boolean
  status: UserStatus
  registrationStatus: 'provisional' | 'registered'
  availablePoints: number
  role: AdminUserRole | null
  createdAt: string
  updatedAt: string
}

const { t, d, n } = useI18n()
const localePath = useLocalePath()
const { user, isRoot, can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: users,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminUser[]>('/api/admin/users')

const { value: queryValue } = useAdminResourceQuery()
const currentFilters = computed(() => ({
  search: queryValue('search'),
  type: queryValue('type', 'all'),
  status: queryValue('status', 'all'),
  role: queryValue('role', 'all'),
}))
const updatingUserId = ref<string | null>(null)
const actionError = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const actorLevel = computed(() => user.value?.role?.level ?? 0)

const typeOptions = computed(() => [
  { label: t('users.filters.allTypes'), value: 'all' },
  { label: t('users.types.staff'), value: 'staff' },
  { label: t('users.types.customer'), value: 'customer' },
  { label: t('users.types.root'), value: 'root' },
])

const statusOptions = computed(() => [
  { label: t('users.filters.allStatuses'), value: 'all' },
  { label: t('auth.status.active'), value: 'active' },
  { label: t('auth.status.suspended'), value: 'suspended' },
  { label: t('auth.status.disabled'), value: 'disabled' },
])

const roleOptions = computed(() => {
  const roleLabels = new Map<string, string>()

  for (const item of users.value ?? []) {
    if (item.role) {
      roleLabels.set(item.role.id, item.role.label)
    }
  }

  return [
    { label: t('users.filters.allRoles'), value: 'all' },
    { label: t('users.filters.noRole'), value: 'none' },
    ...[...roleLabels.entries()]
      .sort(([, first], [, second]) => first.localeCompare(second))
      .map(([value, label]) => ({ label, value })),
  ]
})

const searchables = computed<AdminResourceSearchable[]>(() => [
  {
    type: 'text',
    key: 'search',
    placeholder: t('users.list.searchPlaceholder'),
    debounce: 300,
    dataTestId: 'admin-users-search',
  },
  {
    type: 'select',
    key: 'type',
    ariaLabel: t('users.filters.accountType'),
    defaultValue: 'all',
    items: typeOptions.value,
    dataTestId: 'admin-users-type',
  },
  {
    type: 'select',
    key: 'status',
    ariaLabel: t('users.filters.status'),
    defaultValue: 'all',
    items: statusOptions.value,
    dataTestId: 'admin-users-status',
  },
  {
    type: 'select',
    key: 'role',
    ariaLabel: t('users.filters.role'),
    defaultValue: 'all',
    items: roleOptions.value,
    dataTestId: 'admin-users-role',
  },
])

function accountType(target: AdminUser): 'root' | 'staff' | 'customer' {
  if (target.isRoot) {
    return 'root'
  }

  return target.staff ? 'staff' : 'customer'
}

function canManageUser(target: AdminUser): boolean {
  if (isRoot.value) {
    return true
  }

  if (!user.value?.staff || target.isRoot || target.id === user.value.id) {
    return false
  }

  const targetLevel = target.staff ? (target.role?.level ?? 0) : -1

  return actorLevel.value > targetLevel
}

function canEditUser(target: AdminUser): boolean {
  return (
    canManageUser(target) &&
    (can('users_update') || can('users_assign_role') || can('users_suspend'))
  )
}

function statusActions(target: AdminUser): UserStatus[] {
  if (
    !can('users_suspend') ||
    !canManageUser(target) ||
    target.id === user.value?.id
  ) {
    return []
  }

  return (['active', 'suspended', 'disabled'] as UserStatus[]).filter(
    (status) => status !== target.status,
  )
}

function statusColor(status: UserStatus): 'success' | 'warning' | 'neutral' {
  if (status === 'active') {
    return 'success'
  }

  return status === 'suspended' ? 'warning' : 'neutral'
}

const filteredUsers = computed(() => {
  const filters = currentFilters.value
  const term = filters.search.trim().toLocaleLowerCase()

  return (users.value ?? []).filter((item) => {
    if (filters.type !== 'all' && accountType(item) !== filters.type) {
      return false
    }

    if (filters.status !== 'all' && item.status !== filters.status) {
      return false
    }

    if (filters.role === 'none' && item.role) {
      return false
    }

    if (
      filters.role !== 'all' &&
      filters.role !== 'none' &&
      item.role?.id !== filters.role
    ) {
      return false
    }

    if (!term) {
      return true
    }

    return [
      item.fullName,
      item.email,
      item.phone,
      item.jobTitle,
      item.role?.label,
    ].some((value) => value?.toLocaleLowerCase().includes(term))
  })
})

async function changeStatus(target: AdminUser, status: UserStatus) {
  if (updatingUserId.value) {
    return
  }

  updatingUserId.value = target.id
  actionError.value = null
  successMessage.value = null

  try {
    await $fetch(`/api/admin/users/${encodeURIComponent(target.id)}`, {
      method: 'PUT',
      body: { status },
    })
    await refresh()
    successMessage.value = t('users.messages.statusUpdated')
  } catch (error) {
    actionError.value = getErrorMessage(error)
  } finally {
    updatingUserId.value = null
  }
}

useSeoMeta({ title: () => t('users.list.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.users') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">{{ t('users.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('users.list.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('users.list.description') }}
        </p>
      </div>

      <UButton
        v-if="can('users_create')"
        :to="localePath('/admin/users/create')"
        icon="i-lucide-user-plus"
      >
        {{ t('users.actions.create') }}
      </UButton>
    </div>

    <AdminResourceFilters class="mt-6" :searchables="searchables" />

    <UAlert
      v-if="successMessage"
      class="mt-6"
      color="success"
      variant="soft"
      icon="i-lucide-circle-check"
      :description="successMessage"
    />

    <UAlert
      v-if="actionError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="actionError"
    />

    <div
      v-if="pending && !users?.length"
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
      :title="t('users.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!users?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-users" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('users.list.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('users.list.emptyDescription') }}
      </p>

      <UButton
        v-if="can('users_create')"
        class="mt-6"
        :to="localePath('/admin/users/create')"
        icon="i-lucide-user-plus"
      >
        {{ t('users.actions.create') }}
      </UButton>
    </div>

    <div
      v-else-if="!filteredUsers.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search-x" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('users.list.noResultsTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('users.list.noResultsDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 lg:grid-cols-2">
      <li
        v-for="item in filteredUsers"
        :key="item.id"
        class="flex flex-col gap-4 rounded-lg bg-default p-5 ring ring-default"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 items-start gap-3">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-full bg-elevated text-sm font-semibold text-toned"
              aria-hidden="true"
            >
              {{
                (item.fullName || item.email || item.phone || '?')
                  .charAt(0)
                  .toUpperCase()
              }}
            </span>
            <div class="min-w-0">
              <h2 class="truncate text-lg font-semibold text-highlighted">
                {{ item.fullName || item.email || item.phone }}
              </h2>
              <p
                v-if="item.email"
                class="truncate text-sm text-muted"
                dir="ltr"
              >
                {{ item.email }}
              </p>
              <p
                v-if="item.phone"
                class="truncate text-sm text-muted"
                dir="ltr"
              >
                {{ item.phone }}
              </p>
            </div>
          </div>

          <UBadge
            :color="statusColor(item.status)"
            variant="subtle"
            class="shrink-0"
          >
            {{ t(`auth.status.${item.status}`) }}
          </UBadge>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            :color="item.isRoot ? 'primary' : 'neutral'"
            variant="subtle"
            size="sm"
          >
            {{ t(`users.types.${accountType(item)}`) }}
          </UBadge>
          <UBadge v-if="item.role" color="neutral" variant="subtle" size="sm">
            {{ item.role.label }}
          </UBadge>
          <UBadge v-else color="neutral" variant="subtle" size="sm">
            {{ t('users.card.none') }}
          </UBadge>
          <UBadge v-if="!item.staff" color="neutral" variant="subtle" size="sm">
            {{ t('users.fields.points') }}: {{ n(item.availablePoints) }}
          </UBadge>
        </div>

        <p class="text-xs text-muted">
          {{
            t('users.card.created', {
              date: d(new Date(item.createdAt), 'short'),
            })
          }}
        </p>

        <div
          class="mt-auto flex flex-wrap items-center gap-2 border-t border-default pt-4"
        >
          <UButton
            :to="localePath(`/admin/users/${item.id}`)"
            size="sm"
            color="neutral"
            variant="soft"
            icon="i-lucide-eye"
          >
            {{ t('users.actions.view') }}
          </UButton>
          <UButton
            v-if="canEditUser(item)"
            :to="localePath(`/admin/users/${item.id}/edit`)"
            size="sm"
            color="neutral"
            variant="soft"
            icon="i-lucide-pencil"
          >
            {{ t('users.actions.edit') }}
          </UButton>

          <UButton
            v-for="status in statusActions(item)"
            :key="status"
            size="sm"
            :color="statusColor(status)"
            variant="soft"
            :loading="updatingUserId === item.id"
            :disabled="Boolean(updatingUserId)"
            @click="changeStatus(item, status)"
          >
            {{
              t('users.actions.setStatus', {
                status: t(`auth.status.${status}`),
              })
            }}
          </UButton>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
