<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.account.title')"
    :description="t('placeholders.account.description')"
    icon="i-lucide-user-round"
  />
</template>
