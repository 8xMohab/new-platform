<script setup lang="ts">
import type { AdminAnnouncement } from '#shared/types/announcements'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'announcements_read',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: announcements,
  pending,
  error,
  refresh,
} = useLazyFetch<AdminAnnouncement[]>('/api/admin/announcements')

function displayTitle(announcement: AdminAnnouncement): string {
  return (
    pickTranslation(announcement.translations, locale.value)?.title ??
    t('announcements.management.noTranslations')
  )
}

function audienceLabel(announcement: AdminAnnouncement): string {
  return t(`announcements.audience.${announcement.audience}`)
}

useSeoMeta({ title: () => t('announcements.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.announcements') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('announcements.management.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('announcements.management.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('announcements.management.description') }}
        </p>
      </div>

      <UButton
        v-if="can('announcements_create')"
        :to="localePath('/admin/announcements/create')"
        icon="i-lucide-plus"
      >
        {{ t('announcements.actions.create') }}
      </UButton>
    </div>

    <div
      v-if="pending && !announcements?.length"
      class="mt-8 grid gap-6 lg:grid-cols-2"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-40 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('announcements.management.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!announcements?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-megaphone" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{ t('announcements.management.emptyTitle') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('announcements.management.emptyDescription') }}
      </p>
      <UButton
        v-if="can('announcements_create')"
        class="mt-6"
        :to="localePath('/admin/announcements/create')"
        icon="i-lucide-plus"
      >
        {{ t('announcements.actions.create') }}
      </UButton>
    </div>

    <ul v-else class="mt-8 grid gap-6 lg:grid-cols-2">
      <li
        v-for="announcement in announcements"
        :key="announcement.id"
        class="flex flex-col gap-4 rounded-lg bg-default p-5 ring ring-default"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="truncate text-lg font-semibold text-highlighted">
              {{ displayTitle(announcement) }}
            </h2>
            <p class="mt-1 text-xs text-muted">
              {{
                t('announcements.management.sentAt', {
                  date: d(new Date(announcement.createdAt), 'short'),
                })
              }}
            </p>
          </div>

          <UBadge color="primary" variant="subtle" class="shrink-0">
            {{ audienceLabel(announcement) }}
          </UBadge>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <UBadge
            v-for="translation in announcement.translations"
            :key="translation.locale"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ t(`locales.${translation.locale}`) }}
          </UBadge>
          <UBadge
            v-if="!announcement.translations.length"
            color="warning"
            variant="subtle"
            size="sm"
          >
            {{ t('announcements.management.noTranslations') }}
          </UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{
              t('announcements.management.recipients', {
                count: announcement.recipientCount,
              })
            }}
          </UBadge>
        </div>

        <a
          v-if="announcement.ctaUrl"
          :href="announcement.ctaUrl"
          dir="ltr"
          target="_blank"
          rel="noopener noreferrer"
          class="truncate text-sm font-medium text-primary hover:underline"
        >
          {{ announcement.ctaUrl }}
        </a>
      </li>
    </ul>
  </UContainer>
</template>
