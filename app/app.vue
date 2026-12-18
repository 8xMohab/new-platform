<script setup lang="ts">
const head = useLocaleHead({ seo: false })

useHead(() => ({
  htmlAttrs: head.value.htmlAttrs,
}))
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
