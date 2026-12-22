<script setup lang="ts">
definePageMeta({
  requiredPermission: 'users_read',
})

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
  status: 'active' | 'suspended' | 'disabled'
  registrationStatus: 'provisional' | 'registered'
  availablePoints: number
  emailVerified: boolean
  phoneVerified: boolean
  role: AdminUserRole | null
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

const route = useRoute()
const { t, d, n, localeProperties } = useI18n()
const localePath = useLocalePath()
const { user: currentUser, isRoot, can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const userId = computed(() => String(route.params.id ?? ''))

const { data: user, error: loadError } = await useFetch<AdminUser>(
  () => `/api/admin/users/${encodeURIComponent(userId.value)}`,
)

if (loadError.value || !user.value) {
  throw createError({
    statusCode: loadError.value?.statusCode ?? 500,
    fatal: true,
  })
}

watch(loadError, (value) => {
  if (value) {
    throw createError({
      statusCode: value.statusCode ?? 500,
      fatal: true,
    })
  }
})

const displayName = computed(
  () =>
    user.value?.fullName ||
    user.value?.email ||
    user.value?.phone ||
    t('navigation.user'),
)

const accountType = computed(() => {
  if (!user.value) {
    return 'staff'
  }

  if (user.value.isRoot) {
    return 'root'
  }

  return user.value.staff ? 'staff' : 'customer'
})

const canManageUser = computed(() => {
  if (!user.value) {
    return false
  }

  if (isRoot.value) {
    return true
  }

  if (
    !currentUser.value?.staff ||
    user.value.isRoot ||
    user.value.id === currentUser.value.id
  ) {
    return false
  }

  const targetLevel = user.value.staff ? (user.value.role?.level ?? 0) : -1

  return (currentUser.value.role?.level ?? 0) > targetLevel
})

const canEditUser = computed(
  () =>
    canManageUser.value &&
    (can('users_update') || can('users_assign_role') || can('users_suspend')),
)

const canDeleteUser = computed(
  () =>
    canManageUser.value &&
    can('users_delete') &&
    user.value?.id !== currentUser.value?.id,
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

function askDelete() {
  deleteError.value = null
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!user.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    await $fetch(`/api/admin/users/${encodeURIComponent(userId.value)}`, {
      method: 'DELETE',
    })
    deleteOpen.value = false
    await navigateTo(localePath('/admin/users'))
    toast.add({
      title: t('users.messages.deleted'),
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
  title: () => displayName.value,
})
</script>

<template>
  <UContainer v-if="user" class="py-12">
    <UButton
      :to="localePath('/admin/users')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('users.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">{{ t('users.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ displayName }}
        </h1>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge :color="user.isRoot ? 'primary' : 'neutral'" variant="subtle">
            {{ t(`users.types.${accountType}`) }}
          </UBadge>
          <UBadge
            :color="user.status === 'active' ? 'success' : 'neutral'"
            variant="subtle"
          >
            {{ t(`auth.status.${user.status}`) }}
          </UBadge>
          <UBadge v-if="user.jobTitle" color="neutral" variant="subtle">
            {{ user.jobTitle }}
          </UBadge>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-if="canEditUser"
          :to="localePath(`/admin/users/${user.id}/edit`)"
          icon="i-lucide-pencil"
        >
          {{ t('users.actions.edit') }}
        </UButton>
        <UButton
          v-if="canDeleteUser"
          color="error"
          variant="soft"
          icon="i-lucide-trash-2"
          @click="askDelete"
        >
          {{ t('users.actions.delete') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('users.detail.detailsTitle') }}
        </h2>

        <dl class="mt-4 grid gap-4 sm:grid-cols-2">
          <div v-if="user.staff">
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.email') }}
            </dt>
            <dd class="mt-1 break-all font-medium" dir="ltr">
              {{ user.email ?? '—' }}
            </dd>
            <dd v-if="user.email" class="mt-1 text-xs text-muted">
              {{
                user.emailVerified
                  ? t('users.fields.verified')
                  : t('users.fields.notVerified')
              }}
            </dd>
          </div>

          <div>
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.phone') }}
            </dt>
            <dd class="mt-1 font-medium" dir="ltr">
              {{ user.phone ?? '—' }}
            </dd>
            <dd v-if="user.phone" class="mt-1 text-xs text-muted">
              {{
                user.phoneVerified
                  ? t('users.fields.verified')
                  : t('users.fields.notVerified')
              }}
            </dd>
          </div>

          <div>
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.jobTitle') }}
            </dt>
            <dd class="mt-1 font-medium">{{ user.jobTitle ?? '—' }}</dd>
          </div>

          <div>
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.registration') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ t(`auth.registrationStatus.${user.registrationStatus}`) }}
            </dd>
          </div>

          <div v-if="!user.staff">
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.points') }}
            </dt>
            <dd class="mt-1 text-xl font-bold text-primary">
              {{ n(user.availablePoints) }}
            </dd>
          </div>

          <div>
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.created') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(user.createdAt), 'short') }}
            </dd>
          </div>

          <div>
            <dt class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.updated') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(user.updatedAt), 'short') }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('users.detail.accessTitle') }}
        </h2>

        <div class="mt-4 space-y-4">
          <div v-if="user.isRoot">
            <UBadge color="primary" variant="subtle">
              {{ t('users.types.root') }}
            </UBadge>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('users.detail.rootNotice') }}
            </p>
          </div>

          <div v-else-if="!user.staff">
            <p class="text-sm font-medium text-highlighted">
              {{ t('users.fields.noRole') }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('users.detail.customerNotice') }}
            </p>
          </div>

          <div v-else-if="user.role">
            <p class="text-xs font-medium text-muted uppercase">
              {{ t('users.fields.role') }}
            </p>
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <NuxtLink
                v-if="can('roles_read')"
                :to="localePath(`/admin/roles/${user.role.id}`)"
                class="font-semibold text-primary hover:underline"
              >
                {{ user.role.label }}
              </NuxtLink>
              <span v-else class="font-semibold text-highlighted">
                {{ user.role.label }}
              </span>
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ t('roles.card.level', { level: user.role.level }) }}
              </UBadge>
            </div>
          </div>

          <div v-else>
            <p class="text-sm text-muted">{{ t('users.fields.noRole') }}</p>
          </div>
        </div>
      </UCard>
    </div>

    <UModal
      v-model:open="deleteOpen"
      :title="t('users.delete.title')"
      :description="t('users.delete.description', { name: displayName })"
    >
      <template #body>
        <UAlert
          v-if="deleteError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="deleteError"
        />
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="deleteOpen = false">
            {{ t('users.actions.cancel') }}
          </UButton>
          <UButton color="error" :loading="deleting" @click="confirmDelete">
            {{ t('users.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
