<script setup lang="ts">
import type { AppBreadcrumbItem } from '~/types/breadcrumbs'

defineProps<{
  title: string
  description: string
  eyebrow?: string
  icon?: string
  breadcrumbs?: AppBreadcrumbItem[]
}>()
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <AppBreadcrumbs
      v-if="breadcrumbs?.length"
      class="mb-6"
      :items="breadcrumbs"
    />
    <UCard class="mx-auto max-w-2xl" :ui="{ body: 'sm:p-8' }">
      <div
        class="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <UIcon :name="icon ?? 'i-lucide-construction'" class="size-6" />
      </div>
      <UBadge
        v-if="eyebrow"
        color="neutral"
        variant="subtle"
        size="sm"
        class="mb-3"
      >
        {{ eyebrow }}
      </UBadge>
      <h1 class="text-3xl font-bold tracking-tight">{{ title }}</h1>
      <p class="mt-3 leading-7 text-muted">{{ description }}</p>
    </UCard>
  </UContainer>
</template>
