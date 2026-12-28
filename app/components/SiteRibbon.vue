<script setup lang="ts">
const { t } = useI18n()
const { status } = useSiteStatus()

const message = computed(() =>
  status.value?.ribbon.enabled ? status.value.ribbon.message : null,
)
</script>

<template>
  <div
    v-if="message"
    role="status"
    :aria-label="t('siteControl.ribbonLabel')"
    class="border-b border-default bg-primary px-4 py-2 text-center text-sm font-medium text-inverted"
    data-testid="site-ribbon"
  >
    <div class="mx-auto flex max-w-7xl items-start justify-center gap-2">
      <UIcon
        name="i-lucide-megaphone"
        class="mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <p class="whitespace-pre-line">{{ message }}</p>
    </div>
  </div>
</template>
