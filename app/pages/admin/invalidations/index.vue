<script setup lang="ts">
definePageMeta({
  requiredPermission: 'verifications_read',
})

const { t } = useI18n()

useSeoMeta({ title: () => t('invalidations.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <p class="text-sm font-medium text-primary">
      {{ t('invalidations.management.eyebrow') }}
    </p>
    <h1 class="mt-1 text-3xl font-bold tracking-tight">
      {{ t('invalidations.management.title') }}
    </h1>
    <p class="mt-2 max-w-2xl leading-7 text-muted">
      {{ t('invalidations.management.description') }}
    </p>

    <div class="mt-8">
      <AdminInvalidationsList />
    </div>
  </UContainer>
</template>
