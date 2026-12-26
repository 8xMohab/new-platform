<script setup lang="ts">
import type { Permission } from '#shared/permissions'

definePageMeta({
  requiredPermission: 'roles_update',
})

interface AdminRoleDetail {
  id: string
  label: string
  level: number
  permissions: Permission[]
}

const route = useRoute()
const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const { user, isRoot } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const roleId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminRoleDetail>(
  () => `/api/admin/roles/${encodeURIComponent(roleId.value)}`,
)
const { data: role, pending, error: loadError, refresh } = pageRequest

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

const canManageRole = computed(() => {
  if (isRoot.value) {
    return true
  }

  return Boolean(
    role.value && user.value?.role && role.value.level < user.value.role.level,
  )
})

const label = ref('')
const level = ref('0')
const permissions = ref<Permission[]>([])
const saving = ref(false)
const errorMessage = ref<string | null>(null)

watch(
  role,
  (value) => {
    if (!value) {
      return
    }

    label.value = value.label
    level.value = String(value.level)
    permissions.value = [...value.permissions]
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function save() {
  if (saving.value) {
    return
  }

  const parsedLevel = Number(level.value)

  if (
    !label.value.trim() ||
    !Number.isInteger(parsedLevel) ||
    parsedLevel < 0
  ) {
    errorMessage.value = t('roles.form.invalid')

    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const endpoint = `/api/admin/roles/${encodeURIComponent(roleId.value)}`

    await $fetch(endpoint, {
      method: 'PUT',
      body: {
        label: label.value.trim(),
        level: parsedLevel,
        permissions: permissions.value,
      },
    })

    await refresh()
    toast.add({
      title: t('roles.messages.saved'),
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
  title: () => t('roles.edit.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !role" variant="form" />
  <UContainer v-else-if="role" class="py-12">
    <UButton
      :to="localePath(`/admin/roles/${roleId}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('roles.actions.back') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">{{ t('roles.eyebrow') }}</p>
      <h1 class="mt-1 text-2xl font-bold tracking-tight">
        {{ t('roles.edit.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('roles.edit.description') }}
      </p>

      <UAlert
        v-if="!canManageRole"
        class="mt-8"
        color="warning"
        variant="soft"
        icon="i-lucide-lock"
        :description="t('roles.edit.noPermission')"
      />

      <form v-else class="mt-8 space-y-6" @submit.prevent="save">
        <UCard>
          <div class="grid gap-5 sm:grid-cols-2">
            <UFormField :label="t('roles.fields.label')" name="label">
              <UInput v-model="label" class="w-full" autofocus />
            </UFormField>

            <UFormField
              :label="t('roles.fields.level')"
              :hint="t('roles.fields.levelHint')"
              name="level"
            >
              <UInput
                v-model="level"
                type="number"
                min="0"
                step="1"
                class="w-full"
              />
            </UFormField>
          </div>
        </UCard>

        <section>
          <h2 class="text-lg font-semibold">
            {{ t('roles.fields.permissions') }}
          </h2>
          <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
            {{ t('roles.fields.permissionsDescription') }}
          </p>

          <div class="mt-4">
            <Suspense>
              <LazyRolePermissionsEditor v-model="permissions" />
              <template #fallback>
                <div aria-busy="true">
                  <USkeleton class="h-56 w-full rounded-lg" />
                  <p class="sr-only" role="status">{{ t('common.loading') }}</p>
                </div>
              </template>
            </Suspense>
          </div>
        </section>

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
        />

        <div class="flex gap-3">
          <UButton type="submit" icon="i-lucide-save" :loading="saving">
            {{ t('roles.edit.submit') }}
          </UButton>

          <UButton
            :to="localePath(`/admin/roles/${roleId}`)"
            color="neutral"
            variant="ghost"
          >
            {{ t('roles.actions.cancel') }}
          </UButton>
        </div>
      </form>
    </div>
  </UContainer>
</template>
