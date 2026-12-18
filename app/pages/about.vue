<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.about.title')"
    :description="t('placeholders.about.description')"
    icon="i-lucide-info"
  />
</template>
