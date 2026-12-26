<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => t('placeholders.contact.title'),
  description: () => t('placeholders.contact.description'),
})
</script>

<template>
  <PagePlaceholder
    :title="t('placeholders.contact.title')"
    :description="t('placeholders.contact.description')"
    :eyebrow="t('placeholders.contact.eyebrow')"
    icon="i-lucide-mail"
    :breadcrumbs="[{ label: t('navigation.items.contact') }]"
  />
</template>
