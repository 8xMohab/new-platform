<script setup lang="ts">
import { allPermissions, type Permission } from '#shared/permissions'

definePageMeta({
  requiredPermission: 'roles_read',
})

interface AdminRoleAssignedUser {
  id: string
  email: string | null
  fullName: string | null
  staff: boolean
  isRoot: boolean
  status: 'active' | 'suspended' | 'disabled'
}

interface AdminRoleDetail {
  id: string
  label: string
  level: number
  permissions: Permission[]
  permissionCount: number
  userCount: number
  createdAt: string
  updatedAt: string
  assignedUsers: AdminRoleAssignedUser[]
}

const route = useRoute()
const { t, d } = useI18n()
const localePath = useLocalePath()
const { user, isRoot, can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const roleId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminRoleDetail>(
  () => `/api/admin/roles/${encodeURIComponent(roleId.value)}`,
)
const { data: role, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !role.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 500,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const actorLevel = computed(() => user.value?.role?.level ?? 0)

const totalPermissions = allPermissions.length

const canManageCurrentRole = computed(() => {
  if (isRoot.value) {
    return true
  }

  const currentRole = role.value

  return Boolean(
    currentRole && user.value?.role && currentRole.level < actorLevel.value,
  )
})

const canEditRole = computed(
  () => can('roles_update') && canManageCurrentRole.value,
)
const canDeleteRole = computed(
  () => can('roles_delete') && canManageCurrentRole.value,
)

const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)
const deleteBlocked = computed(() => (role.value?.userCount ?? 0) > 0)

function askDelete() {
  deleteError.value = null
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!role.value || deleteBlocked.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    const endpoint = `/api/admin/roles/${encodeURIComponent(roleId.value)}`

    await $fetch(endpoint, {
      method: 'DELETE',
    })
    deleteOpen.value = false
    await navigateTo(localePath('/admin/roles'))
    toast.add({
      title: t('roles.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deleteError.value = getErrorMessage(error)
  } finally {
    deleting.value = false
  }
}

useSeoMeta({
  title: () => role.value?.label ?? t('roles.list.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !role" variant="detail" />
  <UContainer v-else-if="role" class="py-12">
    <UButton
      :to="localePath('/admin/roles')"
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="link"
      class="ps-0 rtl:hidden"
    >
      {{ t('roles.actions.back') }}
    </UButton>
    <UButton
      :to="localePath('/admin/roles')"
      icon="i-lucide-arrow-right"
      color="neutral"
      variant="link"
      class="hidden ps-0 rtl:inline-flex"
    >
      {{ t('roles.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">{{ t('roles.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ role.label }}
        </h1>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">
            {{ t('roles.card.level', { level: role.level }) }}
          </UBadge>
          <UBadge color="neutral" variant="subtle">
            {{
              t('roles.card.permissions', {
                count: role.permissionCount,
              })
            }}
          </UBadge>
          <UBadge color="neutral" variant="subtle">
            {{
              t('roles.card.assignedUsers', {
                count: role.userCount,
              })
            }}
          </UBadge>
        </div>
        <p class="mt-2 text-xs text-muted">
          {{
            t('roles.detail.created', {
              date: d(new Date(role.createdAt), 'short'),
            })
          }}
          ·
          {{
            t('roles.detail.updated', {
              date: d(new Date(role.updatedAt), 'short'),
            })
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-if="canEditRole"
          :to="localePath(`/admin/roles/${role.id}/edit`)"
          icon="i-lucide-pencil"
        >
          {{ t('roles.actions.edit') }}
        </UButton>
        <UButton
          v-if="canDeleteRole"
          color="error"
          variant="soft"
          icon="i-lucide-trash-2"
          @click="askDelete"
        >
          {{ t('roles.actions.delete') }}
        </UButton>
      </div>
    </div>

    <section class="mt-10" aria-labelledby="role-permissions-heading">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="role-permissions-heading" class="text-xl font-semibold">
          {{ t('roles.detail.permissionsTitle') }}
        </h2>
        <p class="text-sm text-muted">
          {{
            t('roles.detail.permissionsSummary', {
              enabled: role.permissionCount,
              total: totalPermissions,
            })
          }}
        </p>
      </div>

      <div class="mt-4">
        <Suspense>
          <LazyRolePermissionsEditor :model-value="role.permissions" disabled />
          <template #fallback>
            <div aria-busy="true">
              <USkeleton class="h-56 w-full rounded-lg" />
              <p class="sr-only" role="status">{{ t('common.loading') }}</p>
            </div>
          </template>
        </Suspense>
      </div>
    </section>

    <section class="mt-10" aria-labelledby="role-users-heading">
      <h2 id="role-users-heading" class="text-xl font-semibold">
        {{ t('roles.detail.assignedUsersTitle') }}
      </h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ t('roles.detail.assignedUsersDescription') }}
      </p>

      <div
        v-if="!role.assignedUsers.length"
        class="mt-4 rounded-lg border border-dashed border-default px-6 py-10 text-center text-sm text-muted"
      >
        {{ t('roles.detail.noAssignedUsers') }}
      </div>

      <ul v-else class="mt-4 space-y-3">
        <li
          v-for="assigned in role.assignedUsers"
          :key="assigned.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-default p-4 ring ring-default"
        >
          <div class="min-w-0">
            <NuxtLink
              v-if="can('users_read')"
              :to="localePath(`/admin/users/${assigned.id}`)"
              class="font-medium text-primary hover:underline"
            >
              {{ assigned.fullName || assigned.email }}
            </NuxtLink>
            <span v-else class="font-medium text-highlighted">
              {{ assigned.fullName || assigned.email }}
            </span>
            <p class="mt-0.5 text-sm text-muted">{{ assigned.email }}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              v-if="assigned.isRoot"
              color="primary"
              variant="subtle"
              size="sm"
            >
              {{ t('users.types.root') }}
            </UBadge>
            <UBadge
              :color="assigned.status === 'active' ? 'success' : 'neutral'"
              variant="subtle"
              size="sm"
            >
              {{ t(`auth.status.${assigned.status}`) }}
            </UBadge>
          </div>
        </li>
      </ul>
    </section>

    <UModal
      v-model:open="deleteOpen"
      :title="t('roles.delete.title')"
      :description="t('roles.delete.description', { label: role.label })"
    >
      <template #body>
        <div class="space-y-4">
          <UAlert
            v-if="deleteBlocked"
            color="warning"
            variant="soft"
            icon="i-lucide-lock"
            :description="t('roles.delete.inUse')"
          />

          <UAlert
            v-if="deleteError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="deleteError"
          />
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="deleteOpen = false">
            {{ t('roles.actions.cancel') }}
          </UButton>
          <UButton
            color="error"
            :loading="deleting"
            :disabled="deleteBlocked"
            @click="confirmDelete"
          >
            {{ t('roles.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
