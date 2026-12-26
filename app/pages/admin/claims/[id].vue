<script setup lang="ts">
import type { AdminClaim } from '#shared/types/verification-admin'

definePageMeta({
  requiredPermission: 'verifications_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()

const claimId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminClaim>(
  () => `/api/admin/claims/${encodeURIComponent(claimId.value)}`,
  { query: { locale } },
)
const { data: claim, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !claim.value) {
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

useSeoMeta({
  title: () => claim.value?.product?.name ?? t('claims.detail.metaTitle'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !claim" variant="detail" />
  <UContainer v-else-if="claim" class="py-12">
    <UButton
      :to="localePath('/admin/claims')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('claims.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('claims.detail.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ claim.product?.name ?? t('claims.management.unknownProduct') }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ claim.product?.brand ?? '' }}
          <template v-if="claim.batch">
            · #{{ claim.batch.batchNumber }} {{ claim.batch.label }}
          </template>
        </p>
      </div>
      <UBadge color="success" variant="subtle" size="lg">
        {{
          t('claims.management.pointsBadge', { points: n(claim.pointsAwarded) })
        }}
      </UBadge>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('claims.detail.claimTitle') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.claimedAt') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(claim.claimedAt), 'long') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.pointsAwarded') }}
            </dt>
            <dd class="mt-1 font-semibold">{{ n(claim.pointsAwarded) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.unitNumber') }}
            </dt>
            <dd class="mt-1 font-semibold">{{ claim.unitNumber }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.segmentId') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                :to="localePath(`/admin/segments/${claim.segmentId}`)"
                class="text-primary hover:underline"
              >
                {{ claim.segmentId }}
              </NuxtLink>
            </dd>
          </div>
          <div v-if="claim.segment">
            <dt class="text-xs text-muted">
              {{ t('claims.detail.segmentStatus') }}
            </dt>
            <dd class="mt-1">
              <UBadge
                :color="claim.segment.status ? 'success' : 'error'"
                variant="subtle"
                size="sm"
              >
                {{
                  claim.segment.status
                    ? t('segments.status.active')
                    : t('segments.status.invalidated')
                }}
              </UBadge>
            </dd>
          </div>
          <div v-if="claim.batch">
            <dt class="text-xs text-muted">{{ t('claims.detail.batch') }}</dt>
            <dd class="mt-1 font-medium">
              <NuxtLink
                :to="localePath(`/admin/batches/${claim.batch.id}`)"
                class="text-primary hover:underline"
              >
                {{ claim.batch.label }}
              </NuxtLink>
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('claims.detail.customerTitle') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.name') }}</dt>
            <dd class="mt-1 font-medium">
              {{ claim.customer.fullName || t('claims.detail.notSet') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.phone') }}</dt>
            <dd class="mt-1 font-mono" dir="ltr">{{ claim.customer.phone }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.accountStatus') }}
            </dt>
            <dd class="mt-1">
              <UBadge
                :color="
                  claim.customer.status === 'active' ? 'success' : 'neutral'
                "
                variant="subtle"
                size="sm"
              >
                {{ t(`auth.status.${claim.customer.status}`) }}
              </UBadge>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.registration') }}
            </dt>
            <dd class="mt-1">
              {{
                t(
                  `auth.registrationStatus.${claim.customer.registrationStatus}`,
                )
              }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.availablePoints') }}
            </dt>
            <dd class="mt-1 font-semibold">
              {{ n(claim.customer.availablePoints) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('claims.detail.customerId') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">{{ claim.customer.id }}</dd>
          </div>
        </dl>
      </UCard>
    </div>
  </UContainer>
</template>
