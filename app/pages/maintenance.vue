<script setup lang="ts">
definePageMeta({
  layout: 'status',
})

const { t } = useI18n()
const localePath = useLocalePath()

if (import.meta.server) {
  const event = useRequestEvent()

  if (event) {
    event.node.res.statusCode = 503
  }
}

useSeoMeta({
  title: () => t('siteControl.pages.maintenance.metaTitle'),
  description: () => t('siteControl.pages.maintenance.metaDescription'),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <section class="motion-rise mx-auto max-w-2xl text-center">
      <span
        class="motion-pop mx-auto flex size-16 items-center justify-center rounded-2xl bg-warning/10 text-warning"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-construction" class="size-8" />
      </span>

      <p class="mt-6 text-sm font-medium text-primary">
        {{ t('siteControl.pages.maintenance.eyebrow') }}
      </p>
      <h1
        class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
      >
        {{ t('siteControl.pages.maintenance.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('siteControl.pages.maintenance.description') }}
      </p>

      <UButton
        :to="localePath('/login')"
        color="neutral"
        variant="link"
        icon="i-lucide-log-in"
        class="mt-8"
      >
        {{ t('siteControl.pages.staffLogin') }}
      </UButton>
    </section>
  </UContainer>
</template>
