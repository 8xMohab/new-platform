<script setup lang="ts">
definePageMeta({
  requiredPermission: 'users_create',
})

interface AdminRoleOption {
  id: string
  label: string
  level: number
}

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const { user, isRoot, can } = usePermissions()
const getErrorMessage = useApiError()

const canAssignRole = computed(() => can('users_assign_role'))

const { data: roleOptionsData, pending: roleOptionsPending } = useLazyFetch<
  AdminRoleOption[]
>('/api/admin/roles/options', {
  immediate: canAssignRole.value,
})
const roleOptions = computed(() => roleOptionsData.value ?? [])

const actorLevel = computed(() => user.value?.role?.level ?? 0)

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

const fullName = ref('')
const email = ref('')
const jobTitle = ref('')
const roleId = ref(NO_ROLE)
const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function submit() {
  if (submitting.value) {
    return
  }

  if (
    !fullName.value.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
  ) {
    errorMessage.value = t('users.form.invalid')

    return
  }

  submitting.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string }>('/api/admin/users', {
      method: 'POST',
      body: {
        email: email.value.trim(),
        fullName: fullName.value.trim(),
        jobTitle: jobTitle.value.trim() || null,
        ...(canAssignRole.value
          ? { roleId: roleId.value === NO_ROLE ? null : roleId.value }
          : {}),
      },
    })

    await navigateTo(localePath(`/admin/users/${created.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    submitting.value = false
  }
}

useSeoMeta({ title: () => t('users.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/users')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('users.actions.back') }}
    </UButton>

    <UCard class="mx-auto mt-6 max-w-xl" :ui="{ body: 'sm:p-8' }">
      <p class="text-sm font-medium text-primary">{{ t('users.eyebrow') }}</p>
      <h1 class="mt-1 text-2xl font-bold tracking-tight">
        {{ t('users.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('users.create.description') }}
      </p>

      <UAlert
        class="mt-5"
        color="neutral"
        variant="soft"
        icon="i-lucide-info"
        :description="t('users.create.staffNotice')"
      />

      <form class="mt-6 space-y-5" @submit.prevent="submit">
        <UFormField :label="t('users.fields.fullName')" name="fullName">
          <UInput
            v-model="fullName"
            class="w-full"
            :placeholder="t('users.fields.fullNamePlaceholder')"
            autofocus
          />
        </UFormField>

        <UFormField :label="t('users.fields.email')" name="email">
          <UInput
            v-model="email"
            type="email"
            dir="ltr"
            class="w-full"
            placeholder="name@example.com"
          />
        </UFormField>

        <UFormField :label="t('users.fields.jobTitle')" name="jobTitle">
          <UInput
            v-model="jobTitle"
            class="w-full"
            :placeholder="t('users.fields.jobTitlePlaceholder')"
          />
        </UFormField>

        <UFormField
          v-if="canAssignRole"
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

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
        />

        <div class="flex gap-3">
          <UButton
            type="submit"
            icon="i-lucide-user-plus"
            :loading="submitting"
          >
            {{ t('users.create.submit') }}
          </UButton>

          <UButton
            :to="localePath('/admin/users')"
            color="neutral"
            variant="ghost"
          >
            {{ t('users.actions.cancel') }}
          </UButton>
        </div>
      </form>
    </UCard>
  </UContainer>
</template>
