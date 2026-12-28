<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-default text-default">
    <a
      href="#main-content"
      class="fixed inset-block-start-2 inset-inline-start-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted transition-transform focus:translate-y-0"
    >
      {{ t('navigation.skipToContent') }}
    </a>

    <header class="border-b border-default">
      <UContainer class="flex h-16 items-center justify-between gap-4">
        <AppBrand />

        <div class="flex items-center gap-1">
          <LocaleSwitcher />
          <UColorModeButton :aria-label="t('navigation.toggleTheme')" />
        </div>
      </UContainer>
    </header>

    <main id="main-content" class="flex flex-1 items-center">
      <slot />
    </main>
  </div>
</template>
