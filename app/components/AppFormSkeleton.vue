<script setup lang="ts">
withDefaults(
  defineProps<{
    fields?: number
  }>(),
  {
    fields: 3,
  },
)

const { t } = useI18n()
</script>

<template>
  <div
    class="rounded-lg bg-default p-5 ring ring-default sm:p-8"
    aria-busy="true"
  >
    <div class="space-y-6">
      <div v-for="index in Math.max(1, fields)" :key="index" class="space-y-2">
        <USkeleton class="h-4 w-28 rounded-md" />
        <USkeleton class="h-10 w-full rounded-md" />
      </div>
      <USkeleton class="h-32 w-full rounded-lg" />
    </div>
    <p class="sr-only" role="status">{{ t('common.loading') }}</p>
  </div>
</template>
