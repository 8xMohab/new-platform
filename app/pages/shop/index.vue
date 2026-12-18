<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.shop.title')"
    :description="t('placeholders.shop.description')"
    icon="i-lucide-shopping-bag"
  />
</template>
