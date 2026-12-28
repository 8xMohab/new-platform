<script setup lang="ts">
const { t, localeProperties } = useI18n()

const contentAlign = computed(() =>
  localeProperties.value.dir === 'rtl' ? 'start' : 'end',
)
</script>

<template>
  <UPopover
    :content="{ align: contentAlign, sideOffset: 8 }"
    :ui="{ content: 'w-80 max-w-[calc(100vw-2rem)] p-4' }"
  >
    <UButton
      icon="i-lucide-palette"
      color="neutral"
      variant="ghost"
      square
      :aria-label="t('appearance.open')"
    />

    <template #content>
      <div class="space-y-4">
        <div>
          <p class="text-sm font-semibold text-highlighted">
            {{ t('appearance.title') }}
          </p>
          <p class="mt-0.5 text-xs text-muted">
            {{ t('appearance.description') }}
          </p>
        </div>
        <AppearanceControls />
      </div>
    </template>
  </UPopover>
</template>
