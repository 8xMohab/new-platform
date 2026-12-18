<script setup lang="ts">
defineProps<{
  title: string
  description: string
  icon?: string
}>()
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <UCard class="mx-auto max-w-2xl" :ui="{ body: 'sm:p-8' }">
      <div
        class="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <UIcon :name="icon ?? 'i-lucide-construction'" class="size-6" />
      </div>
      <h1 class="text-3xl font-bold tracking-tight">{{ title }}</h1>
      <p class="mt-3 leading-7 text-muted">{{ description }}</p>
    </UCard>
  </UContainer>
</template>
