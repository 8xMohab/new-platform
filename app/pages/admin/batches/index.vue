<script setup lang="ts">
definePageMeta({
  requiredPermission: 'batches_read',
})

const { t, d, n } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: batches,
  pending,
  error,
  refresh,
} = useLazyFetch('/api/admin/batches')

function cardStats(batch: NonNullable<typeof batches.value>[number]) {
  return [
    { label: t('batches.card.items'), value: n(batch.itemCount) },
    { label: t('batches.card.units'), value: n(batch.unitQuantity) },
    { label: t('batches.card.segments'), value: n(batch.segmentCount) },
  ]
}

useSeoMeta({ title: () => t('batches.list.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.batches') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('batches.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('batches.list.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('batches.list.description') }}
        </p>
      </div>

      <UButton
        v-if="can('batches_create')"
        :to="localePath('/admin/batches/create')"
        icon="i-lucide-plus"
      >
        {{ t('batches.actions.create') }}
      </UButton>
    </div>

    <div
      v-if="pending && !batches?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-48 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('batches.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!batches?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-boxes" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('batches.list.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('batches.list.emptyDescription') }}
      </p>

      <UButton
        v-if="can('batches_create')"
        class="mt-6"
        :to="localePath('/admin/batches/create')"
        icon="i-lucide-plus"
      >
        {{ t('batches.actions.create') }}
      </UButton>
    </div>

    <ul v-else class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="batch in batches" :key="batch.id">
        <NuxtLink
          :to="localePath(`/admin/batches/${batch.id}`)"
          class="motion-card group flex h-full flex-col gap-4 rounded-lg bg-default p-5 ring ring-default transition-colors hover:bg-elevated/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="text-xs font-medium text-muted">
                {{ t('batches.card.number', { number: n(batch.batchNumber) }) }}
              </p>
              <h2 class="mt-1 truncate text-lg font-semibold text-highlighted">
                {{ batch.label }}
              </h2>
            </div>

            <UBadge
              :color="batch.status ? 'success' : 'neutral'"
              variant="subtle"
              class="shrink-0"
            >
              {{
                batch.status
                  ? t('batches.status.active')
                  : t('batches.status.archived')
              }}
            </UBadge>
          </div>

          <dl
            class="mt-auto grid grid-cols-3 gap-3 border-t border-default pt-4"
          >
            <div v-for="stat in cardStats(batch)" :key="stat.label">
              <dt class="text-xs text-muted">{{ stat.label }}</dt>
              <dd class="mt-1 font-semibold text-highlighted">
                {{ stat.value }}
              </dd>
            </div>
          </dl>

          <p class="text-xs text-muted">
            {{
              t('batches.card.created', {
                date: d(new Date(batch.createdAt), 'short'),
              })
            }}
          </p>
        </NuxtLink>
      </li>
    </ul>
  </UContainer>
</template>
