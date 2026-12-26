<script setup lang="ts">
import type { AdminSegmentDetail } from '#shared/types/verification-admin'
import { verificationConfig } from '#shared/config/verification'

definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, locale, localeProperties, n } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const segmentId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminSegmentDetail>(
  () => `/api/admin/segments/${encodeURIComponent(segmentId.value)}`,
  { query: { locale } },
)
const {
  data: segment,
  pending,
  error: loadError,
  refresh: refreshSegment,
} = pageRequest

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

const refreshTick = ref(0)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const canManage = computed(() => can('tokens_revoke'))

const securityCode = ref('')
const securityCodeInput = computed({
  get: () => securityCode.value,
  set: (value: string) => {
    securityCode.value = value.toUpperCase()
  },
})
const reason = ref('manual')
const notes = ref('')
const submitting = ref(false)
const formError = ref<string | null>(null)

const reasonItems = computed(() => [
  { label: t('invalidations.reasons.stolen'), value: 'stolen' },
  {
    label: t('invalidations.reasons.excessive_scans'),
    value: 'excessive_scans',
  },
  {
    label: t('invalidations.reasons.suspected_counterfeit'),
    value: 'suspected_counterfeit',
  },
  { label: t('invalidations.reasons.manual'), value: 'manual' },
])

async function submitInvalidation() {
  if (!segment.value || submitting.value) {
    return
  }

  const code = securityCode.value.trim()
  const wellFormed =
    code.length === verificationConfig.securityCodeLength &&
    [...code].every((character) =>
      verificationConfig.securityCodeAlphabet.includes(character),
    )

  if (!wellFormed) {
    formError.value = t('invalidations.errors.invalidSecurityCode')
    return
  }

  submitting.value = true
  formError.value = null

  try {
    await $fetch(
      `/api/admin/segments/${encodeURIComponent(segment.value.id)}/invalidations`,
      {
        method: 'POST',
        body: {
          securityCode: code,
          reason: reason.value,
          notes: notes.value.trim() || undefined,
        },
      },
    )
    securityCode.value = ''
    notes.value = ''
    refreshTick.value += 1
    await refreshSegment()
    toast.add({
      title: t('segments.invalidations.messages.created'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    formError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    submitting.value = false
  }
}

const deactivateOpen = ref(false)
const deactivating = ref(false)
const deactivateError = ref<string | null>(null)

function askDeactivate() {
  deactivateError.value = null
  deactivateOpen.value = true
}

async function confirmDeactivate() {
  if (!segment.value || deactivating.value) {
    return
  }

  deactivating.value = true
  deactivateError.value = null

  try {
    await $fetch(
      `/api/admin/segments/${encodeURIComponent(segment.value.id)}/deactivate`,
      { method: 'POST' },
    )
    deactivateOpen.value = false
    await refreshSegment()
    toast.add({
      title: t('segments.messages.deactivated'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deactivateError.value = getErrorMessage(error)
  } finally {
    deactivating.value = false
  }
}

useSeoMeta({ title: () => t('segments.pages.invalidationsTitle') })
</script>

<template>
  <AppPageSkeleton v-if="pending && !segment" variant="detail" />
  <UContainer v-else-if="segment" class="py-12">
    <UButton
      :to="localePath(`/admin/segments/${segment.id}`)"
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
        {{ t('segments.pages.invalidationsTitle') }}
      </h1>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('segments.pages.invalidationsDescription') }}
      </p>
    </div>

    <UAlert
      v-if="!segment.status"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-shield-off"
      :description="t('segments.invalidations.inactiveNotice')"
    />

    <UAlert
      v-else-if="!canManage"
      class="mt-6"
      color="neutral"
      variant="soft"
      icon="i-lucide-lock"
      :description="t('segments.invalidations.permissionNotice')"
    />

    <div v-else class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard :ui="{ body: 'space-y-4' }">
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('segments.invalidations.unitTitle') }}
          </h2>
          <p class="mt-1 text-sm leading-6 text-muted">
            {{ t('segments.invalidations.unitDescription') }}
          </p>
        </div>

        <form class="space-y-4" novalidate @submit.prevent="submitInvalidation">
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              :label="t('segments.invalidations.securityCode')"
              name="securityCode"
            >
              <UInput
                v-model="securityCodeInput"
                dir="ltr"
                maxlength="6"
                autocomplete="off"
                class="w-full font-mono uppercase"
                :placeholder="
                  t('segments.invalidations.securityCodePlaceholder')
                "
                data-testid="invalidate-security-code"
              />
            </UFormField>
            <UFormField
              :label="t('segments.invalidations.reason')"
              name="reason"
            >
              <USelect
                v-model="reason"
                :items="reasonItems"
                class="w-full"
                data-testid="invalidate-reason"
              />
            </UFormField>
          </div>
          <UFormField :label="t('segments.invalidations.notes')" name="notes">
            <UTextarea
              v-model="notes"
              :rows="3"
              class="w-full"
              :placeholder="t('segments.invalidations.notesPlaceholder')"
              data-testid="invalidate-notes"
            />
          </UFormField>

          <UAlert
            v-if="formError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="formError"
          />

          <UButton
            type="submit"
            icon="i-lucide-shield-off"
            :loading="submitting"
            data-testid="invalidate-unit-submit"
          >
            {{ t('segments.invalidations.unitSubmit') }}
          </UButton>
        </form>
      </UCard>

      <UCard :ui="{ body: 'space-y-4' }">
        <div>
          <h2 class="text-lg font-semibold">
            {{ t('segments.invalidations.segmentTitle') }}
          </h2>
          <p class="mt-1 text-sm leading-6 text-muted">
            {{ t('segments.invalidations.segmentDescription') }}
          </p>
        </div>

        <dl class="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt class="text-muted">{{ t('segments.labels.quantityLabel') }}</dt>
            <dd class="mt-1 font-semibold">{{ n(segment.quantity) }}</dd>
          </div>
          <div>
            <dt class="text-muted">{{ t('segments.overview.claims') }}</dt>
            <dd class="mt-1 font-semibold">{{ n(segment.counts.claims) }}</dd>
          </div>
        </dl>

        <UButton
          color="warning"
          variant="soft"
          icon="i-lucide-shield-off"
          data-testid="deactivate-segment"
          @click="askDeactivate"
        >
          {{ t('segments.actions.deactivate') }}
        </UButton>
      </UCard>
    </div>

    <section class="mt-10" aria-labelledby="segment-invalidations-heading">
      <h2 id="segment-invalidations-heading" class="text-xl font-semibold">
        {{ t('segments.invalidations.listTitle') }}
      </h2>
      <p class="mt-1 max-w-3xl text-sm leading-6 text-muted">
        {{ t('segments.invalidations.listDescription') }}
      </p>

      <div class="mt-4">
        <AdminInvalidationsList
          :key="`${segment.id}-${locale}-${refreshTick}`"
          :segment-id="segment.id"
        />
      </div>
    </section>

    <UModal
      v-model:open="deactivateOpen"
      :title="t('segments.confirm.deactivateTitle')"
      :description="t('segments.confirm.deactivateDescription')"
    >
      <template #body>
        <UAlert
          v-if="deactivateError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="deactivateError"
        />
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton
            color="neutral"
            variant="ghost"
            @click="deactivateOpen = false"
          >
            {{ t('segments.actions.cancel') }}
          </UButton>
          <UButton
            color="warning"
            :loading="deactivating"
            data-testid="confirm-deactivate-segment"
            @click="confirmDeactivate"
          >
            {{ t('segments.confirm.submitDeactivate') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
