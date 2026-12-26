<script setup lang="ts">
import type { AdminSegmentDetail } from '#shared/types/verification-admin'

definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()

const segmentId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminSegmentDetail>(
  () => `/api/admin/segments/${encodeURIComponent(segmentId.value)}`,
  { query: { locale } },
)
const { data: segment, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !segment.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 500,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const statCards = computed(() => {
  const current = segment.value

  if (!current) {
    return []
  }

  return [
    {
      label: t('segments.overview.units'),
      value: n(current.quantity),
    },
    {
      label: t('segments.overview.reserveTotal'),
      value: n(current.reserveQuantity),
    },
    {
      label: t('segments.overview.reserveAvailable'),
      value: n(current.reserve.available),
    },
    {
      label: t('segments.overview.codeQuantity'),
      value: n(current.codeQuantity),
    },
    {
      label: t('segments.overview.verifications'),
      value: n(current.counts.verifications),
    },
    {
      label: t('segments.overview.claims'),
      value: n(current.counts.claims),
    },
    {
      label: t('segments.overview.invalidations'),
      value: n(current.counts.invalidations),
    },
    {
      label: t('segments.overview.assignments'),
      value: n(current.assignments.length),
    },
  ]
})

const pageLinks = computed(() => {
  const current = segment.value

  if (!current) {
    return []
  }

  return [
    {
      key: 'codes',
      to: `/admin/segments/${current.id}/codes`,
      icon: 'i-lucide-key-round',
      title: t('segments.pages.codesTitle'),
      description: t('segments.pages.codesDescription'),
    },
    {
      key: 'verifications',
      to: `/admin/segments/${current.id}/verifications`,
      icon: 'i-lucide-shield-check',
      title: t('segments.pages.verificationsTitle'),
      description: t('segments.pages.verificationsDescription'),
    },
    {
      key: 'claims',
      to: `/admin/segments/${current.id}/claims`,
      icon: 'i-lucide-badge-check',
      title: t('segments.pages.claimsTitle'),
      description: t('segments.pages.claimsDescription'),
    },
    {
      key: 'invalidations',
      to: `/admin/segments/${current.id}/invalidations`,
      icon: 'i-lucide-shield-off',
      title: t('segments.pages.invalidationsTitle'),
      description: t('segments.pages.invalidationsDescription'),
    },
  ]
})

useSeoMeta({
  title: () =>
    segment.value?.product
      ? `${segment.value.product.name} · ${t('segments.overview.title')}`
      : t('segments.overview.title'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !segment" variant="detail" />
  <UContainer v-else-if="segment" class="py-12">
    <UButton
      :to="localePath(`/admin/items/${segment.itemId}`)"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('segments.pages.backToItem') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('segments.pages.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ segment.product?.name }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ segment.product?.brand }}
          ·
          {{ t('segments.codes.segmentLabel', { id: segment.id.slice(0, 8) }) }}
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UBadge
            :color="segment.status ? 'success' : 'error'"
            variant="subtle"
          >
            {{
              segment.status
                ? t('segments.status.active')
                : t('segments.status.invalidated')
            }}
          </UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{
              t('segments.labels.keyVersion', { version: segment.keyVersion })
            }}
          </UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{
              t('segments.labels.algorithmVersion', {
                version: segment.algorithmVersion,
              })
            }}
          </UBadge>
          <span class="text-xs text-muted">
            {{
              t('segments.labels.created', {
                date: d(new Date(segment.createdAt), 'short'),
              })
            }}
          </span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-if="segment.batch"
          :to="localePath(`/admin/batches/${segment.batch.id}`)"
          color="neutral"
          variant="soft"
          icon="i-lucide-boxes"
        >
          {{ segment.batch.label }}
        </UButton>
      </div>
    </div>

    <dl class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="card in statCards"
        :key="card.label"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <dt class="text-sm text-muted">{{ card.label }}</dt>
        <dd class="mt-1 text-2xl font-semibold text-highlighted">
          {{ card.value }}
        </dd>
      </div>
    </dl>

    <UAlert
      v-if="!segment.status"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-shield-off"
      :description="t('segments.overview.inactiveNotice')"
    />

    <section class="mt-10" aria-labelledby="segment-pages-heading">
      <h2 id="segment-pages-heading" class="text-xl font-semibold">
        {{ t('segments.overview.manageTitle') }}
      </h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ t('segments.overview.manageDescription') }}
      </p>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <NuxtLink
          v-for="link in pageLinks"
          :key="link.key"
          :to="localePath(link.to)"
          class="group"
        >
          <UCard
            class="motion-card h-full transition-colors group-hover:bg-elevated/50"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="rounded-lg bg-primary/10 p-3 text-primary">
                <UIcon :name="link.icon" class="block size-6" />
              </div>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="motion-arrow size-5 text-dimmed transition-colors group-hover:text-primary"
              />
            </div>
            <h3 class="mt-4 text-lg font-semibold">{{ link.title }}</h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ link.description }}
            </p>
          </UCard>
        </NuxtLink>
      </div>
    </section>
  </UContainer>
</template>
