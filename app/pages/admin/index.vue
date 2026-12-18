<script setup lang="ts">
const { t } = useI18n()
const { user } = usePermissions()
const { displayName, roleLabel } = useAuthDisplay()

useSeoMeta({
  title: () => t('admin.meta.title'),
  description: () => t('admin.meta.description'),
})
</script>

<template>
  <UContainer class="py-12">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">{{ t('admin.eyebrow') }}</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('admin.title', { name: displayName }) }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('admin.description') }}
        </p>
      </div>
      <UBadge color="primary" variant="soft" size="lg">
        <UIcon name="i-lucide-shield-check" class="size-4" />
        {{ roleLabel }}
      </UBadge>
    </div>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.status') }}</p>
        <p class="mt-2 text-lg font-semibold">
          {{ user ? t(`auth.status.${user.status}`) : '' }}
        </p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.role') }}</p>
        <p class="mt-2 text-lg font-semibold">{{ roleLabel }}</p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">{{ t('admin.labels.permissions') }}</p>
        <p class="mt-2 text-lg font-semibold">
          {{
            user?.isRoot
              ? t('admin.values.allPermissions')
              : (user?.permissions.length ?? 0)
          }}
        </p>
      </UCard>
    </div>

    <UAlert
      class="mt-8"
      color="neutral"
      variant="soft"
      icon="i-lucide-construction"
      :title="t('admin.next.title')"
      :description="t('admin.next.description')"
    />
  </UContainer>
</template>
