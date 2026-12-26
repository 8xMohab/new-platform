<script setup lang="ts">
import type { AdminInvalidation } from '#shared/types/verification-admin'

definePageMeta({
  requiredPermission: 'verifications_read',
})

const route = useRoute()
const { t, d, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const invalidationId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminInvalidation>(
  () => `/api/admin/invalidations/${encodeURIComponent(invalidationId.value)}`,
  { query: { locale } },
)
const { data: invalidation, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !invalidation.value) {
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

const canDelete = computed(() => can('tokens_revoke'))
const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

function askDelete() {
  deleteError.value = null
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!invalidation.value || deleting.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    await $fetch(
      `/api/admin/invalidations/${encodeURIComponent(invalidation.value.id)}`,
      { method: 'DELETE' },
    )
    deleteOpen.value = false
    toast.add({
      title: t('invalidations.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
    await navigateTo(localePath('/admin/invalidations'))
  } catch (error) {
    deleteError.value = getErrorMessage(error)
  } finally {
    deleting.value = false
  }
}

useSeoMeta({
  title: () =>
    invalidation.value?.product?.name ?? t('invalidations.detail.metaTitle'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !invalidation" variant="detail" />
  <UContainer v-else-if="invalidation" class="py-12">
    <UButton
      :to="localePath('/admin/invalidations')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('invalidations.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('invalidations.detail.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{
            invalidation.product?.name ?? t('invalidations.list.unknownProduct')
          }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ invalidation.product?.brand ?? '' }}
          <template v-if="invalidation.batch">
            · #{{ invalidation.batch.batchNumber }}
            {{ invalidation.batch.label }}
          </template>
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="warning" variant="subtle" size="lg">
          {{ t(`invalidations.reasons.${invalidation.reason}`) }}
        </UBadge>
        <UButton
          v-if="canDelete"
          color="error"
          variant="soft"
          icon="i-lucide-trash-2"
          data-testid="invalidation-delete"
          @click="askDelete"
        >
          {{ t('invalidations.actions.delete') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('invalidations.detail.detailsTitle') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.unitNumber') }}
            </dt>
            <dd class="mt-1 font-semibold">{{ invalidation.unitNumber }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.segmentId') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                :to="localePath(`/admin/segments/${invalidation.segmentId}`)"
                class="text-primary hover:underline"
              >
                {{ invalidation.segmentId }}
              </NuxtLink>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.createdAt') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(invalidation.createdAt), 'long') }}
            </dd>
          </div>
          <div v-if="invalidation.segment">
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.segmentStatus') }}
            </dt>
            <dd class="mt-1">
              <UBadge
                :color="invalidation.segment.status ? 'success' : 'error'"
                variant="subtle"
                size="sm"
              >
                {{
                  invalidation.segment.status
                    ? t('segments.status.active')
                    : t('segments.status.invalidated')
                }}
              </UBadge>
            </dd>
          </div>
          <div v-if="invalidation.batch">
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.batch') }}
            </dt>
            <dd class="mt-1 font-medium">
              <NuxtLink
                :to="localePath(`/admin/batches/${invalidation.batch.id}`)"
                class="text-primary hover:underline"
              >
                {{ invalidation.batch.label }}
              </NuxtLink>
            </dd>
          </div>
        </dl>

        <div
          v-if="invalidation.notes"
          class="mt-5 border-t border-default pt-4"
        >
          <h3 class="text-xs font-medium uppercase text-muted">
            {{ t('invalidations.detail.notes') }}
          </h3>
          <p class="mt-2 text-sm leading-6 whitespace-pre-line">
            {{ invalidation.notes }}
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('invalidations.detail.adminTitle') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm">
          <div>
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.createdBy') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{
                invalidation.createdBy?.fullName ||
                invalidation.createdBy?.email ||
                t('invalidations.detail.notSet')
              }}
            </dd>
          </div>
          <div v-if="invalidation.createdBy?.email">
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.email') }}
            </dt>
            <dd class="mt-1 font-mono text-xs" dir="ltr">
              {{ invalidation.createdBy.email }}
            </dd>
          </div>
          <div v-if="invalidation.createdBy">
            <dt class="text-xs text-muted">
              {{ t('invalidations.detail.userId') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              {{ invalidation.createdBy.id }}
            </dd>
          </div>
        </dl>
      </UCard>
    </div>

    <UModal
      v-model:open="deleteOpen"
      :title="t('invalidations.confirm.deleteTitle')"
      :description="t('invalidations.confirm.deleteDescription')"
      :dismissible="!deleting"
    >
      <template #body>
        <div class="space-y-4">
          <UAlert
            v-if="deleteError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="deleteError"
          />
          <div class="flex justify-end gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              :disabled="deleting"
              @click="deleteOpen = false"
            >
              {{ t('common.cancel') }}
            </UButton>
            <UButton
              color="error"
              icon="i-lucide-trash-2"
              :loading="deleting"
              data-testid="invalidation-delete-confirm"
              @click="confirmDelete"
            >
              {{ t('invalidations.confirm.submitDelete') }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
