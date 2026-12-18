<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => t('placeholders.reviews.title'),
  description: () => t('placeholders.reviews.description'),
})
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.reviews.title')"
    :description="t('placeholders.reviews.description')"
    icon="i-lucide-newspaper"
  />
</template>
