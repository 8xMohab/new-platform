<script setup lang="ts">
import type { AdminClaim } from '#shared/types/verification-admin'

definePageMeta({
  requiredPermission: 'verifications_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const claimId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminClaim>(
  () => `/api/admin/claims/${encodeURIComponent(claimId.value)}`,
  { query: { locale } },
)
const { data: claim, error: loadError, pending, refresh } = pageRequest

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

const canRevoke = computed(
  () => can('verifications_revoke') && claim.value?.status === 'active',
)
const canUnrevoke = computed(
  () => can('verifications_revoke') && claim.value?.status === 'revoked',
)
const revokeOpen = ref(false)
const revokeReason = ref('')
const revoking = ref(false)
const revokeError = ref<string | null>(null)

function askRevoke() {
  revokeError.value = null
  revokeReason.value = ''
  revokeOpen.value = true
}

async function confirmRevoke() {
  if (!claim.value || revoking.value) {
    return
  }

  revoking.value = true
  revokeError.value = null

  try {
    await $fetch(
      `/api/admin/claims/${encodeURIComponent(claim.value.id)}/revoke`,
      {
        method: 'POST',
        body: { reason: revokeReason.value.trim() || undefined },
      },
    )
    revokeOpen.value = false
    await refresh()
    toast.add({
      title: t('claims.messages.revoked'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    revokeError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    revoking.value = false
  }
}

const unrevokeOpen = ref(false)
const unrevoking = ref(false)
const unrevokeError = ref<string | null>(null)

function askUnrevoke() {
  unrevokeError.value = null
  unrevokeOpen.value = true
}

async function confirmUnrevoke() {
  if (!claim.value || unrevoking.value) {
    return
  }

  unrevoking.value = true
  unrevokeError.value = null

  try {
    await $fetch(
      `/api/admin/claims/${encodeURIComponent(claim.value.id)}/unrevoke`,
      { method: 'POST' },
    )
    unrevokeOpen.value = false
    await refresh()
    toast.add({
      title: t('claims.messages.unrevoked'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    unrevokeError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    unrevoking.value = false
  }
}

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
      <div class="flex flex-wrap items-center gap-2">
        <UBadge
          :color="claim.status === 'active' ? 'success' : 'neutral'"
          variant="subtle"
          size="lg"
        >
          {{ t(`claims.status.${claim.status}`) }}
        </UBadge>
        <UBadge color="primary" variant="subtle" size="lg">
          {{
            t('claims.management.pointsBadge', {
              points: n(claim.pointsAwarded),
            })
          }}
        </UBadge>
        <UButton
          v-if="canRevoke"
          color="error"
          variant="soft"
          icon="i-lucide-rotate-ccw"
          data-testid="claim-revoke"
          @click="askRevoke"
        >
          {{ t('claims.actions.revoke') }}
        </UButton>
        <UButton
          v-if="canUnrevoke"
          color="success"
          variant="soft"
          icon="i-lucide-rotate-cw"
          data-testid="claim-unrevoke"
          @click="askUnrevoke"
        >
          {{ t('claims.actions.unrevoke') }}
        </UButton>
      </div>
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
          <div v-if="claim.revokedAt">
            <dt class="text-xs text-muted">
              {{ t('claims.detail.revokedAt') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(claim.revokedAt), 'long') }}
            </dd>
          </div>
          <div v-if="claim.revokedBy">
            <dt class="text-xs text-muted">
              {{ t('claims.detail.revokedBy') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{
                claim.revokedBy.fullName ||
                claim.revokedBy.email ||
                claim.revokedBy.id
              }}
            </dd>
          </div>
          <div v-if="claim.revocationReason">
            <dt class="text-xs text-muted">
              {{ t('claims.detail.revocationReason') }}
            </dt>
            <dd class="mt-1 font-medium">{{ claim.revocationReason }}</dd>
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

    <UModal
      v-model:open="revokeOpen"
      :title="t('claims.revoke.title')"
      :description="t('claims.revoke.description')"
      :dismissible="!revoking"
    >
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('claims.revoke.reasonLabel')" name="reason">
            <UTextarea
              v-model="revokeReason"
              :rows="3"
              class="w-full"
              :placeholder="t('claims.revoke.reasonPlaceholder')"
              data-testid="claim-revoke-reason"
            />
          </UFormField>
          <UAlert
            v-if="revokeError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="revokeError"
          />
          <div class="flex justify-end gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              :disabled="revoking"
              @click="revokeOpen = false"
            >
              {{ t('common.cancel') }}
            </UButton>
            <UButton
              color="error"
              icon="i-lucide-rotate-ccw"
              :loading="revoking"
              data-testid="claim-revoke-confirm"
              @click="confirmRevoke"
            >
              {{ t('claims.revoke.submit') }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="unrevokeOpen"
      :title="t('claims.unrevoke.title')"
      :description="t('claims.unrevoke.description')"
      :dismissible="!unrevoking"
    >
      <template #body>
        <div class="space-y-4">
          <UAlert
            v-if="unrevokeError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="unrevokeError"
          />
          <div class="flex justify-end gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              :disabled="unrevoking"
              @click="unrevokeOpen = false"
            >
              {{ t('common.cancel') }}
            </UButton>
            <UButton
              color="success"
              icon="i-lucide-rotate-cw"
              :loading="unrevoking"
              data-testid="claim-unrevoke-confirm"
              @click="confirmUnrevoke"
            >
              {{ t('claims.unrevoke.submit') }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
