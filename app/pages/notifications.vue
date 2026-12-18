<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { t } = useI18n()

useSeoMeta({
  title: () => t('placeholders.notifications.title'),
  description: () => t('placeholders.notifications.description'),
})
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.notifications.title')"
    :description="t('placeholders.notifications.description')"
    icon="i-lucide-bell"
  />
</template>
