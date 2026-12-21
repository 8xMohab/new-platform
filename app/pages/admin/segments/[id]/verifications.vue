<script setup lang="ts">
definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, localeProperties } = useI18n()
const localePath = useLocalePath()

const segmentId = computed(() => String(route.params.id ?? ''))

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({ title: () => t('segments.pages.verificationsTitle') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath(`/admin/segments/${segmentId}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('segments.pages.backToSegment') }}
    </UButton>

    <div class="mt-6">
      <p class="text-sm font-medium text-primary">
        {{ t('segments.pages.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('segments.pages.verificationsTitle') }}
      </h1>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('segments.pages.verificationsDescription') }}
      </p>
    </div>

    <div class="mt-8">
      <AdminVerificationsList :segment-id="segmentId" />
    </div>
  </UContainer>
</template>
