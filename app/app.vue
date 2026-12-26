<script setup lang="ts">
const head = useLocaleHead({ seo: false })

useHead(() => ({
  htmlAttrs: head.value.htmlAttrs,
}))
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator color="var(--ui-primary)" :height="3" />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
