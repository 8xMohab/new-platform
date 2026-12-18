<script setup lang="ts">
const { t } = useI18n()

const features = [
  { key: 'verification', icon: 'i-lucide-scan-line' },
  { key: 'loyalty', icon: 'i-lucide-gift' },
  { key: 'localization', icon: 'i-lucide-languages' },
] as const

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
})
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <section class="mx-auto max-w-3xl text-center">
      <UBadge color="primary" variant="soft" size="lg">
        <UIcon name="i-lucide-circle-check" class="size-4" />
        {{ t('home.eyebrow') }}
      </UBadge>

      <h1
        class="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-6xl"
      >
        {{ t('home.title') }}
      </h1>
      <p
        class="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted text-pretty"
      >
        {{ t('home.description') }}
      </p>
    </section>

    <section
      class="mt-16 grid gap-6 md:grid-cols-3"
      :aria-label="t('home.status')"
    >
      <UCard v-for="feature in features" :key="feature.key">
        <div class="mb-4 w-fit rounded-lg bg-primary/10 p-3 text-primary">
          <UIcon :name="feature.icon" class="block size-6" />
        </div>
        <h2 class="text-lg font-semibold">
          {{ t(`home.cards.${feature.key}.title`) }}
        </h2>
        <p class="mt-2 leading-7 text-muted">
          {{ t(`home.cards.${feature.key}.description`) }}
        </p>
      </UCard>
    </section>

    <UCard class="mt-12" :ui="{ body: 'sm:p-8' }">
      <div class="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div class="rounded-full bg-success/10 p-3 text-success">
          <UIcon name="i-lucide-database" class="block size-7" />
        </div>
        <div>
          <p class="text-sm font-medium text-primary">
            {{ t('home.nextStep.label') }}
          </p>
          <h2 class="mt-1 text-2xl font-semibold">
            {{ t('home.nextStep.title') }}
          </h2>
          <p class="mt-2 max-w-3xl leading-7 text-muted">
            {{ t('home.nextStep.description') }}
          </p>
        </div>
      </div>
    </UCard>
  </UContainer>
</template>
