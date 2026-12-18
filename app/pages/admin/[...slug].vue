<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.admin.title')"
    :description="t('placeholders.admin.description')"
    icon="i-lucide-layout-dashboard"
  />
</template>
