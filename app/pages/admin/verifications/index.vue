<script setup lang="ts">
definePageMeta({
  requiredPermission: 'verifications_read',
})

const { t } = useI18n()

useSeoMeta({ title: () => t('verifications.meta.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.verifications') }]"
    />

    <p class="text-sm font-medium text-primary">
      {{ t('verifications.management.eyebrow') }}
    </p>
    <h1 class="mt-1 text-3xl font-bold tracking-tight">
      {{ t('verifications.management.title') }}
    </h1>
    <p class="mt-2 max-w-2xl leading-7 text-muted">
      {{ t('verifications.management.description') }}
    </p>

    <div class="mt-8">
      <AdminVerificationsList />
    </div>
  </UContainer>
</template>
