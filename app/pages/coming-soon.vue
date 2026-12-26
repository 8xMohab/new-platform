<script setup lang="ts">
definePageMeta({
  layout: 'status',
})

const { t } = useI18n()
const localePath = useLocalePath()

useSeoMeta({
  title: () => t('siteControl.pages.comingSoon.metaTitle'),
  description: () => t('siteControl.pages.comingSoon.metaDescription'),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <section class="motion-rise mx-auto max-w-2xl text-center">
      <span
        class="motion-pop mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-rocket" class="size-8" />
      </span>

      <p class="mt-6 text-sm font-medium text-primary">
        {{ t('siteControl.pages.comingSoon.eyebrow') }}
      </p>
      <h1
        class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
      >
        {{ t('siteControl.pages.comingSoon.title') }}
      </h1>
      <p class="mt-4 text-lg leading-8 text-muted text-pretty">
        {{ t('siteControl.pages.comingSoon.description') }}
      </p>

      <UAlert
        class="mt-8 text-start"
        color="info"
        variant="soft"
        icon="i-lucide-shield-check"
        :title="t('siteControl.pages.comingSoon.verificationTitle')"
        :description="t('siteControl.pages.comingSoon.verificationDescription')"
      />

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
