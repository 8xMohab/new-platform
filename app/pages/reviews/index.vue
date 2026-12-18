<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.reviews.title')"
    :description="t('placeholders.reviews.description')"
    icon="i-lucide-newspaper"
  />
</template>
