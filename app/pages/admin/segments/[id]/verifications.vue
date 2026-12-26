<script setup lang="ts">
import type { AdminSegmentDetail } from '#shared/types/verification-admin'

definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, locale } = useI18n()

const segmentId = computed(() => String(route.params.id ?? ''))

const segmentRequest = useLazyFetch<AdminSegmentDetail>(
  () => `/api/admin/segments/${encodeURIComponent(segmentId.value)}`,
  { query: { locale } },
)
const { data: segment } = segmentRequest

if (import.meta.server) {
  await segmentRequest
}

const breadcrumbItems = useSegmentBreadcrumbs(segment, () =>
  t('segments.pages.verificationsTitle'),
)

useSeoMeta({ title: () => t('segments.pages.verificationsTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs :items="breadcrumbItems" />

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
