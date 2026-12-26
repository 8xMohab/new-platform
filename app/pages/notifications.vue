<script setup lang="ts">
import { getNotificationType } from '#shared/config/notifications'
import type { UserNotification } from '#shared/types/notifications'

definePageMeta({
  middleware: 'auth',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const {
  data: notifications,
  pending,
  error,
  refresh,
} = useLazyFetch<UserNotification[]>('/api/notifications', {
  query: { locale },
})

const unseenCount = computed(
  () => (notifications.value ?? []).filter((item) => !item.seen).length,
)

const marking = ref<string | null>(null)
const markingAll = ref(false)
const actionError = ref<string | null>(null)

function interpolationData(
  notification: UserNotification,
): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(notification.data).map(([key, value]) => [
      key,
      typeof value === 'number' ? value : String(value ?? ''),
    ]),
  )
}

function notificationTitle(notification: UserNotification): string {
  if (notification.type === 'announcement') {
    return (
      notification.announcement?.title ??
      t('notifications.types.announcement.title')
    )
  }

  return getNotificationType(notification.type)
    ? t(`notifications.types.${notification.type}.title`)
    : t('notifications.types.unknown.title')
}

function notificationDescription(notification: UserNotification): string {
  if (notification.type === 'announcement') {
    return (
      notification.announcement?.description ??
      t('notifications.types.announcement.description')
    )
  }

  if (!getNotificationType(notification.type)) {
    return t('notifications.types.unknown.description')
  }

  const points = Number(notification.data.points ?? 0)

  if (notification.type === 'claim.created' && points <= 0) {
    return t('notifications.types.claim.created.descriptionNoPoints')
  }

  if (notification.type === 'claim.revoked' && points <= 0) {
    return t('notifications.types.claim.revoked.descriptionNoPoints')
  }

  if (notification.type === 'claim.unrevoked' && points <= 0) {
    return t('notifications.types.claim.unrevoked.descriptionNoPoints')
  }

  return t(
    `notifications.types.${notification.type}.description`,
    interpolationData(notification),
  )
}

async function markSeen(notification: UserNotification) {
  if (notification.seen || marking.value === notification.id) {
    return
  }

  marking.value = notification.id
  actionError.value = null

  try {
    await $fetch(
      `/api/notifications/${encodeURIComponent(notification.id)}/seen`,
      { method: 'POST' },
    )
    await refresh()
    await refreshNuxtData('notification-unread-count')
  } catch (error) {
    actionError.value = getErrorMessage(error)
  } finally {
    marking.value = null
  }
}

async function markAllSeen() {
  if (markingAll.value || unseenCount.value === 0) {
    return
  }

  markingAll.value = true
  actionError.value = null

  try {
    await $fetch('/api/notifications/seen', { method: 'POST' })
    await refresh()
    await refreshNuxtData('notification-unread-count')
  } catch (error) {
    actionError.value = getErrorMessage(error)
  } finally {
    markingAll.value = false
  }
}

useSeoMeta({
  title: () => t('notifications.meta.title'),
  description: () => t('notifications.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('notifications.title') }]"
    />

    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('notifications.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          {{ t('notifications.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('notifications.description') }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <UBadge v-if="unseenCount" color="primary" variant="subtle">
          {{ t('notifications.unseenCount', { count: unseenCount }) }}
        </UBadge>
        <UBadge v-else color="neutral" variant="subtle">
          {{ t('notifications.allSeen') }}
        </UBadge>

        <UButton
          color="neutral"
          variant="soft"
          icon="i-lucide-check-check"
          :disabled="unseenCount === 0"
          :loading="markingAll"
          data-testid="mark-all-notifications-seen"
          @click="markAllSeen"
        >
          {{ t('notifications.actions.markAllSeen') }}
        </UButton>
      </div>
    </div>

    <UAlert
      v-if="actionError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="actionError"
    />

    <section class="mt-10" :aria-label="t('notifications.list.label')">
      <div
        v-if="pending && !notifications?.length"
        class="space-y-4"
        aria-busy="true"
      >
        <USkeleton
          v-for="index in 3"
          :key="index"
          class="h-28 w-full rounded-lg"
        />
        <p class="sr-only" role="status">
          {{ t('notifications.list.loading') }}
        </p>
      </div>

      <UAlert
        v-else-if="error"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        :title="t('notifications.list.errorTitle')"
        :description="getErrorMessage(error)"
      >
        <template #actions>
          <UButton color="error" variant="soft" @click="refresh()">
            {{ t('common.retry') }}
          </UButton>
        </template>
      </UAlert>

      <ul v-else-if="notifications?.length" class="space-y-4">
        <li v-for="notification in notifications" :key="notification.id">
          <UCard
            :ui="{ body: 'flex flex-col gap-4 sm:flex-row sm:items-start' }"
            :class="notification.seen ? undefined : 'ring-primary/40'"
          >
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-full"
              :class="
                notification.seen
                  ? 'bg-elevated text-dimmed'
                  : 'bg-primary/10 text-primary'
              "
              aria-hidden="true"
            >
              <UIcon
                :name="
                  getNotificationType(notification.type)?.icon ??
                  'i-lucide-bell'
                "
                class="size-5"
              />
            </span>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="font-semibold text-highlighted">
                  {{ notificationTitle(notification) }}
                </h2>
                <UBadge
                  :color="notification.seen ? 'neutral' : 'primary'"
                  variant="subtle"
                  size="sm"
                >
                  {{
                    notification.seen
                      ? t('notifications.status.seen')
                      : t('notifications.status.new')
                  }}
                </UBadge>
              </div>

              <p class="mt-1.5 leading-6 text-muted">
                {{ notificationDescription(notification) }}
              </p>

              <p
                v-if="
                  notification.announcement &&
                  notification.announcement.locale !== locale
                "
                class="mt-1.5 flex items-center gap-1.5 text-xs text-muted"
              >
                <UIcon name="i-lucide-languages" class="size-3.5 shrink-0" />
                <span>
                  {{
                    t('notifications.types.announcement.fallbackNotice', {
                      locale: t(`locales.${notification.announcement.locale}`),
                    })
                  }}
                </span>
              </p>

              <p class="mt-2 text-xs text-muted">
                {{ d(new Date(notification.createdAt), 'short') }}
              </p>
            </div>

            <div class="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col">
              <UButton
                v-if="
                  notification.announcement?.ctaUrl &&
                  notification.announcement?.ctaLabel
                "
                :to="notification.announcement.ctaUrl"
                :external="notification.announcement.ctaUrl.startsWith('http')"
                size="sm"
                color="primary"
                variant="soft"
                trailing-icon="i-lucide-arrow-up-right"
                data-testid="announcement-cta"
              >
                {{ notification.announcement.ctaLabel }}
              </UButton>

              <UButton
                v-if="getNotificationType(notification.type)?.to"
                :to="localePath(getNotificationType(notification.type)!.to!)"
                size="sm"
                color="neutral"
                variant="soft"
                trailing-icon="i-lucide-arrow-right"
              >
                {{ t('notifications.actions.open') }}
              </UButton>

              <UButton
                v-if="!notification.seen"
                size="sm"
                color="neutral"
                variant="ghost"
                icon="i-lucide-check"
                :loading="marking === notification.id"
                data-testid="mark-notification-seen"
                @click="markSeen(notification)"
              >
                {{ t('notifications.actions.markSeen') }}
              </UButton>
            </div>
          </UCard>
        </li>
      </ul>

      <div
        v-else
        class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-16 text-center"
      >
        <span
          class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
          aria-hidden="true"
        >
          <UIcon name="i-lucide-bell-off" class="size-6" />
        </span>
        <p class="mt-4 font-medium">
          {{ t('notifications.list.emptyTitle') }}
        </p>
        <p class="mt-1 max-w-md text-sm leading-6 text-muted">
          {{ t('notifications.list.emptyDescription') }}
        </p>
      </div>
    </section>
  </UContainer>
</template>
