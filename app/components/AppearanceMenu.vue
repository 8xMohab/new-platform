<script setup lang="ts">
withDefaults(
  defineProps<{
    align?: 'start' | 'end'
  }>(),
  {
    align: 'end',
  },
)

const { t } = useI18n()
</script>

<template>
  <UPopover
    :content="{ align, sideOffset: 8 }"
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
          <h2 class="text-sm font-semibold text-highlighted">
            {{ t('appearance.title') }}
          </h2>
          <p class="mt-0.5 text-xs text-muted">
            {{ t('appearance.description') }}
          </p>
        </div>
        <AppearanceControls />
      </div>
    </template>
  </UPopover>
</template>
