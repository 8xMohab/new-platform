<script setup lang="ts">
definePageMeta({
  requiredPermission: ['users_update', 'users_assign_role', 'users_suspend'],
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
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

interface AdminRoleOption {
  id: string
  label: string
  level: number
}

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { user: currentUser, isRoot, can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const userId = computed(() => String(route.params.id ?? ''))
const actorLevel = computed(() => currentUser.value?.role?.level ?? 0)

const pageRequest = useLazyFetch<AdminUser>(
  () => `/api/admin/users/${encodeURIComponent(userId.value)}`,
)
const { data: targetUser, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !targetUser.value) {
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

const canManageUser = computed(() => {
  if (!targetUser.value) {
    return false
  }

  if (isRoot.value) {
    return true
  }

  const current = currentUser.value
  const target = targetUser.value

  if (!current?.staff || target.isRoot || target.id === current.id) {
    return false
  }

  const targetLevel = target.staff ? (target.role?.level ?? 0) : -1

  return (current.role?.level ?? 0) > targetLevel
})

const canEditProfile = computed(
  () => canManageUser.value && can('users_update'),
)
const canEditRole = computed(
  () =>
    canManageUser.value &&
    can('users_assign_role') &&
    Boolean(targetUser.value?.staff) &&
    !targetUser.value?.isRoot,
)
const canEditStatus = computed(
  () =>
    canManageUser.value &&
    can('users_suspend') &&
    targetUser.value?.id !== currentUser.value?.id,
)
const hasEditableFields = computed(
  () => canEditProfile.value || canEditRole.value || canEditStatus.value,
)

const canAssignRole = computed(() => can('users_assign_role'))
const { data: roleOptionsData, pending: roleOptionsPending } = useLazyFetch<
  AdminRoleOption[]
>('/api/admin/roles/options', {
  immediate: canAssignRole.value,
})
const roleOptions = computed(() => roleOptionsData.value ?? [])

// USelect items cannot use an empty string as a value.
const NO_ROLE = 'none'

const roleSelectItems = computed(() => [
  { label: t('users.fields.noRole'), value: NO_ROLE },
  ...roleOptions.value
    .filter((role) => isRoot.value || role.level <= actorLevel.value)
    .map((role) => ({
      label: `${role.label} · ${t('roles.card.level', { level: role.level })}`,
      value: role.id,
    })),
])

const statusOptions = computed(() => [
  { label: t('auth.status.active'), value: 'active' },
  { label: t('auth.status.suspended'), value: 'suspended' },
  { label: t('auth.status.disabled'), value: 'disabled' },
])

const fullName = ref('')
const email = ref('')
const jobTitle = ref('')
const roleId = ref('')
const status = ref<UserStatus>('active')
const saving = ref(false)
const errorMessage = ref<string | null>(null)

watch(
  targetUser,
  (value) => {
    if (!value) {
      return
    }

    fullName.value = value.fullName ?? ''
    email.value = value.email ?? ''
    jobTitle.value = value.jobTitle ?? ''
    roleId.value = value.role?.id ?? NO_ROLE
    status.value = value.status
  },
  { immediate: true },
)

async function save() {
  if (saving.value || !hasEditableFields.value) {
    return
  }

  const body: {
    fullName?: string
    email?: string
    jobTitle?: string | null
    roleId?: string | null
    status?: UserStatus
  } = {}

  if (canEditProfile.value) {
    const trimmedFullName = fullName.value.trim()

    if (!trimmedFullName) {
      errorMessage.value = t(
        targetUser.value?.staff
          ? 'users.form.invalid'
          : 'users.form.invalidCustomer',
      )

      return
    }

    body.fullName = trimmedFullName

    if (targetUser.value?.staff) {
      const trimmedEmail = email.value.trim()

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        errorMessage.value = t('users.form.invalid')

        return
      }

      body.email = trimmedEmail
    }

    body.jobTitle = jobTitle.value.trim() || null
  }

  if (canEditRole.value) {
    body.roleId = roleId.value === NO_ROLE ? null : roleId.value
  }

  if (canEditStatus.value) {
    body.status = status.value
  }

  if (!Object.keys(body).length) {
    errorMessage.value = t('users.detail.noEditableFields')

    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    await $fetch(`/api/admin/users/${encodeURIComponent(userId.value)}`, {
      method: 'PUT',
      body,
    })

    await refresh()
    toast.add({
      title: t('users.messages.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({
  title: () => t('users.edit.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !targetUser" variant="form" />
  <UContainer v-else-if="targetUser" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.users'), to: '/admin/users' },
        {
          label:
            targetUser.fullName ||
            targetUser.email ||
            targetUser.phone ||
            t('navigation.user'),
          to: '/admin/users/' + targetUser.id,
        },
        { label: t('users.edit.title') },
      ]"
    />

    <div class="mt-6 max-w-3xl">
      <p class="text-sm font-medium text-primary">{{ t('users.eyebrow') }}</p>
      <h1 class="mt-1 text-2xl font-bold tracking-tight">
        {{ t('users.edit.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('users.edit.description') }}
      </p>

      <UAlert
        v-if="!hasEditableFields"
        class="mt-6"
        color="warning"
        variant="soft"
        icon="i-lucide-lock"
        :description="t('users.detail.noEditableFields')"
      />

      <form v-else class="mt-8 space-y-6" novalidate @submit.prevent="save">
        <UCard v-if="canEditProfile">
          <div class="grid gap-5 sm:grid-cols-2">
            <UFormField :label="t('users.fields.fullName')" name="fullName">
              <UInput
                v-model="fullName"
                class="w-full"
                :placeholder="t('users.fields.fullNamePlaceholder')"
              />
            </UFormField>

            <UFormField
              v-if="targetUser.staff"
              :label="t('users.fields.email')"
              name="email"
            >
              <UInput
                v-model="email"
                type="email"
                dir="ltr"
                class="w-full"
                placeholder="name@example.com"
              />
            </UFormField>

            <UFormField
              :label="t('users.fields.jobTitle')"
              name="jobTitle"
              class="sm:col-span-2"
            >
              <UInput
                v-model="jobTitle"
                class="w-full"
                :placeholder="t('users.fields.jobTitlePlaceholder')"
              />
            </UFormField>
          </div>
        </UCard>

        <UCard v-if="canEditRole || canEditStatus">
          <div class="grid gap-5 sm:grid-cols-2">
            <UFormField
              v-if="canEditRole"
              :label="t('users.fields.role')"
              name="roleId"
            >
              <USkeleton
                v-if="roleOptionsPending"
                class="h-10 w-full rounded-md"
                role="status"
                :aria-label="t('common.loading')"
              />
              <USelect
                v-else
                v-model="roleId"
                :items="roleSelectItems"
                class="w-full"
              />
            </UFormField>

            <UFormField
              v-if="canEditStatus"
              :label="t('users.fields.status')"
              name="status"
            >
              <USelect v-model="status" :items="statusOptions" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
        />

        <div class="flex flex-wrap gap-3">
          <UButton type="submit" icon="i-lucide-save" :loading="saving">
            {{ t('users.actions.save') }}
          </UButton>

          <UButton
            :to="localePath(`/admin/users/${targetUser.id}`)"
            color="neutral"
            variant="ghost"
          >
            {{ t('users.actions.cancel') }}
          </UButton>
        </div>
      </form>
    </div>
  </UContainer>
</template>
