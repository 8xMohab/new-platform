<script setup lang="ts">
import type { Permission } from '#shared/permissions'

definePageMeta({
  requiredPermission: 'roles_create',
})

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const label = ref('')
const level = ref('0')
const permissions = ref<Permission[]>([])
const saving = ref(false)
const errorMessage = ref<string | null>(null)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function submit() {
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
    const role = await $fetch<{ id: string }>('/api/admin/roles', {
      method: 'POST',
      body: {
        label: label.value.trim(),
        level: parsedLevel,
        permissions: permissions.value,
      },
    })

    await navigateTo(localePath(`/admin/roles/${role.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('roles.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/roles')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('roles.actions.back') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <h1 class="text-2xl font-bold tracking-tight">
        {{ t('roles.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('roles.create.description') }}
      </p>

      <form class="mt-8 space-y-6" @submit.prevent="submit">
        <UCard>
          <div class="grid gap-5 sm:grid-cols-2">
            <UFormField :label="t('roles.fields.label')" name="label">
              <UInput
                v-model="label"
                class="w-full"
                :placeholder="t('roles.fields.labelPlaceholder')"
                autofocus
              />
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
          <UButton type="submit" icon="i-lucide-plus" :loading="saving">
            {{ t('roles.create.submit') }}
          </UButton>

          <UButton
            :to="localePath('/admin/roles')"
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
