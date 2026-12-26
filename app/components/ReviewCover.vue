<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string | null
    alt: string
  }>(),
  {
    src: null,
  },
)

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <div
    class="motion-image relative flex w-full aspect-16/9 items-center justify-center overflow-hidden bg-elevated"
  >
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt"
      class="size-full object-cover"
      loading="lazy"
      decoding="async"
      @error="failed = true"
    />

    <span
      v-else
      class="flex size-14 items-center justify-center rounded-2xl bg-default text-dimmed"
      aria-hidden="true"
    >
      <UIcon name="i-lucide-newspaper" class="size-7" />
    </span>
  </div>
</template>
