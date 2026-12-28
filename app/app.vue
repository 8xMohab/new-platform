<script setup lang="ts">
const head = useLocaleHead({ seo: false })
const { theme } = useThemePreset()

useHead(() => ({
  htmlAttrs: {
    ...head.value.htmlAttrs,
    'data-theme': theme.value,
  },
}))
</script>

<template>
  <UApp>
    <SiteRibbon />
    <NuxtLoadingIndicator color="var(--ui-primary)" :height="3" />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
