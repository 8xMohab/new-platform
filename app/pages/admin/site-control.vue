<script setup lang="ts">
import type {
  AdminSiteControl,
  SaveSiteControlPayload,
} from '#shared/types/site-control'

definePageMeta({
  requiredPermission: 'site_control_read',
})

const { t, d } = useI18n()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()
const { fetchSiteStatus } = useSiteStatus()

const canUpdate = computed(() => can('site_control_update'))

const pageRequest = useLazyFetch<AdminSiteControl>('/api/admin/site-control')
const { data: settings, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !settings.value) {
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

const stateColor = computed(() => {
  switch (settings.value?.state) {
    case 'live':
      return 'success'
    case 'coming_soon':
      return 'warning'
    default:
      return 'error'
  }
})

const saving = ref(false)
const savingError = ref<string | null>(null)

async function save(payload: SaveSiteControlPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  savingError.value = null

  try {
    await $fetch<AdminSiteControl>('/api/admin/site-control', {
      method: 'PUT',
      body: payload,
    })
    await refresh()
    await fetchSiteStatus(true).catch(() => {})
    toast.add({
      title: t('siteControl.messages.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    savingError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({
  title: () => t('siteControl.meta.title'),
  description: () => t('siteControl.meta.description'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !settings" variant="form" />
  <UContainer v-else-if="settings" class="py-12">
    <AppBreadcrumbs :items="[{ label: t('navigation.items.siteControl') }]" />

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('siteControl.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('siteControl.title') }}
      </h1>
      <p class="mt-2 max-w-3xl leading-7 text-muted">
        {{ t('siteControl.description') }}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <UBadge :color="stateColor" variant="subtle">
          {{ t(`siteControl.states.${settings.state}.title`) }}
        </UBadge>
        <UBadge
          :color="settings.ribbonEnabled ? 'primary' : 'neutral'"
          variant="subtle"
          icon="i-lucide-megaphone"
        >
          {{
            t(
              settings.ribbonEnabled
                ? 'siteControl.status.ribbonOn'
                : 'siteControl.status.ribbonOff',
            )
          }}
        </UBadge>
        <span class="text-xs text-muted">
          {{
            t('siteControl.updatedAt', {
              date: d(new Date(settings.updatedAt), 'short'),
            })
          }}
        </span>
      </div>

      <UAlert
        v-if="!canUpdate"
        class="mt-6"
        color="info"
        variant="soft"
        icon="i-lucide-lock"
        :title="t('siteControl.readOnlyTitle')"
        :description="t('siteControl.readOnlyDescription')"
      />

      <div class="mt-8">
        <Suspense>
          <LazyAdminSiteControlForm
            :settings="settings"
            :disabled="!canUpdate"
            :submitting="saving"
            :error-message="savingError"
            @submit="save"
          />
          <template #fallback>
            <AppFormSkeleton />
          </template>
        </Suspense>
      </div>
    </div>
  </UContainer>
</template>
