<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.products.title')"
    :description="t('placeholders.products.description')"
    icon="i-lucide-package"
  />
</template>
