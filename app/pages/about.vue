<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const pillarKeys = ['verify', 'reviews', 'rewards'] as const
const stepKeys = ['scan', 'verify', 'claim'] as const

const pillarIcons: Record<(typeof pillarKeys)[number], string> = {
  verify: 'i-lucide-shield-check',
  reviews: 'i-lucide-newspaper',
  rewards: 'i-lucide-gift',
}

useSeoMeta({
  title: () => t('about.meta.title'),
  description: () => t('about.meta.description'),
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.about') }]"
    />

    <section class="motion-rise max-w-3xl">
      <p class="text-sm font-medium text-primary">
        {{ t('about.hero.eyebrow') }}
      </p>
      <h1
        class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
      >
        {{ t('about.hero.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('about.hero.description') }}
      </p>
      <div class="mt-6 flex flex-wrap gap-3">
        <UButton :to="localePath('/products')" icon="i-lucide-package">
          {{ t('about.hero.browseProducts') }}
        </UButton>
        <UButton
          :to="localePath('/reviews')"
          color="neutral"
          variant="soft"
          icon="i-lucide-newspaper"
        >
          {{ t('about.hero.readReviews') }}
        </UButton>
      </div>
    </section>

    <section class="mt-12" aria-labelledby="about-pillars-heading">
      <h2 id="about-pillars-heading" class="text-2xl font-semibold">
        {{ t('about.pillars.title') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('about.pillars.description') }}
      </p>

      <ul class="motion-stagger mt-6 grid gap-6 md:grid-cols-3">
        <li v-for="key in pillarKeys" :key="key" class="h-full">
          <UCard
            class="motion-card h-full"
            :ui="{ body: 'flex h-full flex-col p-5 sm:p-6' }"
          >
            <span
              class="motion-icon flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"
              aria-hidden="true"
            >
              <UIcon :name="pillarIcons[key]" class="size-5" />
            </span>
            <h3 class="mt-4 text-lg font-semibold">
              {{ t(`about.pillars.items.${key}.title`) }}
            </h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t(`about.pillars.items.${key}.description`) }}
            </p>
          </UCard>
        </li>
      </ul>
    </section>

    <section class="mt-12 max-w-3xl" aria-labelledby="about-how-heading">
      <h2 id="about-how-heading" class="text-2xl font-semibold">
        {{ t('about.how.title') }}
      </h2>
      <p class="mt-2 leading-7 text-muted">
        {{ t('about.how.description') }}
      </p>

      <ol class="mt-6 space-y-3">
        <li v-for="(key, index) in stepKeys" :key="key">
          <UCard class="motion-card" :ui="{ body: 'p-5' }">
            <div class="flex items-start gap-4">
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                aria-hidden="true"
              >
                {{ index + 1 }}
              </span>
              <div class="min-w-0">
                <h3 class="font-semibold">
                  {{ t(`about.how.steps.${key}.title`) }}
                </h3>
                <p class="mt-1 text-sm leading-6 text-muted">
                  {{ t(`about.how.steps.${key}.description`) }}
                </p>
              </div>
            </div>
          </UCard>
        </li>
      </ol>
    </section>

    <UCard class="mt-12 max-w-3xl" :ui="{ body: 'p-5 sm:p-6' }">
      <div
        class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('about.contact.title') }}
          </h2>
          <p class="mt-1 text-sm leading-6 text-muted">
            {{ t('about.contact.description') }}
          </p>
        </div>
        <UButton
          :to="localePath('/contact')"
          color="neutral"
          variant="soft"
          icon="i-lucide-mail"
          class="shrink-0 self-start sm:self-auto"
        >
          {{ t('about.contact.action') }}
        </UButton>
      </div>
    </UCard>
  </UContainer>
</template>
