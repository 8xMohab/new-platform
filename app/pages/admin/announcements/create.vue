<script setup lang="ts">
import type {
  AnnouncementAudience,
  AnnouncementTranslation,
} from '#shared/types/announcements'

definePageMeta({
  requiredPermission: 'announcements_create',
})

interface SaveAnnouncementPayload {
  audience: AnnouncementAudience
  ctaUrl: string | null
  translations: AnnouncementTranslation[]
}

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const saving = ref(false)
const errorMessage = ref<string | null>(null)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function save(payload: SaveAnnouncementPayload) {
  if (saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const created = await $fetch<{ id: string; recipients: number }>(
      '/api/admin/announcements',
      { method: 'POST', body: payload },
    )

    await navigateTo(localePath('/admin/announcements'))
    toast.add({
      title: t('announcements.messages.sent', {
        count: created.recipients,
      }),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: () => t('announcements.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/announcements')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('announcements.actions.back') }}
    </UButton>

    <div class="mt-6 max-w-4xl">
      <p class="text-sm font-medium text-primary">
        {{ t('announcements.management.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('announcements.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('announcements.create.description') }}
      </p>

      <div class="mt-8">
        <Suspense>
          <LazyAdminAnnouncementForm
            :submit-label="t('announcements.create.submit')"
            :cancel-to="localePath('/admin/announcements')"
            :submitting="saving"
            :error-message="errorMessage"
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
