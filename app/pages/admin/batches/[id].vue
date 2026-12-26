<script setup lang="ts">
import { verificationConfig } from '#shared/config/verification'
import { splitQuantityIntoSegments } from '#shared/utils/segments'
import { getCodeQuantity } from '#shared/utils/verification'

definePageMeta({
  requiredPermission: 'batches_read',
})

const route = useRoute()
const { t, locale, localeProperties, d, n } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const batchId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch(
  () => `/api/admin/batches/${encodeURIComponent(batchId.value)}`,
  { query: { locale } },
)
const { data: batch, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value) {
    throw createError({
      statusCode: loadError.value.statusCode ?? 500,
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

const productOptions = computed(() =>
  (batch.value?.availableProducts ?? []).map((product) => ({
    label: `${product.name} · ${product.brand}`,
    value: product.id,
  })),
)

const productId = ref<string | undefined>()
const quantity = ref('')
const loyaltyProgram = ref(false)
const loyaltyPoints = ref('0')
const redundancyEnabled = ref(true)
const redundancyPercentage = ref('10')

const submitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const canAddItems = computed(
  () => batch.value?.status === true && can('batches_update'),
)

const segmentPreview = computed(() => {
  const value = Number(quantity.value)

  return Number.isSafeInteger(value) && value > 0
    ? splitQuantityIntoSegments(value, verificationConfig.maxSegmentSize)
    : []
})

const segmentPreviewText = computed(() =>
  t('batches.addItem.preview', {
    count: segmentPreview.value.length,
    quantities: segmentPreview.value.map((value) => n(value)).join(' · '),
  }),
)

const codePreview = computed(() => {
  const segments = segmentPreview.value
  const percentage = Number(redundancyPercentage.value)

  if (!segments.length) {
    return null
  }

  if (
    redundancyEnabled.value &&
    (!Number.isSafeInteger(percentage) ||
      percentage < 1 ||
      percentage > verificationConfig.maxRedundancyPercentage)
  ) {
    return null
  }

  let totalCodes = 0
  let reserve = 0

  for (const segmentQuantity of segments) {
    const codes = getCodeQuantity(
      segmentQuantity,
      redundancyEnabled.value,
      redundancyEnabled.value ? percentage : 0,
    )
    totalCodes += codes
    reserve += codes - segmentQuantity
  }

  return { totalCodes, reserve }
})

function resetForm() {
  productId.value = undefined
  quantity.value = ''
  loyaltyProgram.value = false
  loyaltyPoints.value = '0'
  redundancyEnabled.value = true
  redundancyPercentage.value = '10'
}

async function addItem() {
  const parsedQuantity = Number(quantity.value)
  const parsedPoints = Number(loyaltyPoints.value)
  const parsedRedundancy = Number(redundancyPercentage.value)

  if (
    !productId.value ||
    !Number.isSafeInteger(parsedQuantity) ||
    parsedQuantity <= 0
  ) {
    errorMessage.value = t('batches.form.invalidItem')
    successMessage.value = null

    return
  }

  if (
    loyaltyProgram.value &&
    (!Number.isSafeInteger(parsedPoints) || parsedPoints < 1)
  ) {
    errorMessage.value = t('batches.errors.loyaltyPointsRequired')
    successMessage.value = null

    return
  }

  if (
    redundancyEnabled.value &&
    (!Number.isSafeInteger(parsedRedundancy) ||
      parsedRedundancy < 1 ||
      parsedRedundancy > verificationConfig.maxRedundancyPercentage)
  ) {
    errorMessage.value = t('batches.errors.redundancyPercentageRequired')
    successMessage.value = null

    return
  }

  const addedName =
    productOptions.value.find((option) => option.value === productId.value)
      ?.label ?? ''
  const segmentCount = segmentPreview.value.length

  submitting.value = true
  errorMessage.value = null
  successMessage.value = null

  try {
    await $fetch(`/api/admin/batches/${batchId.value}/items`, {
      method: 'POST',
      query: { locale: locale.value },
      body: {
        productId: productId.value,
        quantity: parsedQuantity,
        loyaltyProgram: loyaltyProgram.value,
        loyaltyPointsPerToken: loyaltyProgram.value ? parsedPoints : 0,
        redundancyEnabled: redundancyEnabled.value,
        redundancyPercentage: redundancyEnabled.value ? parsedRedundancy : 0,
      },
    })

    resetForm()
    await refresh()
    successMessage.value = t('batches.addItem.success', {
      name: addedName,
      count: segmentCount,
    })
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    submitting.value = false
  }
}

useSeoMeta({ title: () => batch.value?.label ?? t('batches.list.title') })
</script>

<template>
  <AppPageSkeleton v-if="pending && !batch" variant="detail" />
  <UContainer v-else-if="batch" class="py-12">
    <UButton
      :to="localePath('/admin/batches')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('batches.actions.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('batches.card.number', { number: n(batch.batchNumber) }) }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ batch.label }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{
            t('batches.detail.created', {
              date: d(new Date(batch.createdAt), 'short'),
            })
          }}
          ·
          {{
            t('batches.detail.updated', {
              date: d(new Date(batch.updatedAt), 'short'),
            })
          }}
        </p>
      </div>

      <UBadge
        :color="batch.status ? 'success' : 'neutral'"
        variant="subtle"
        size="lg"
        class="shrink-0"
      >
        {{
          batch.status
            ? t('batches.status.active')
            : t('batches.status.archived')
        }}
      </UBadge>
    </div>

    <UAlert
      v-if="!batch.status"
      class="mt-6"
      color="neutral"
      variant="soft"
      icon="i-lucide-archive"
      :description="t('batches.detail.archivedNotice')"
    />

    <UCard v-if="canAddItems" class="mt-8" :ui="{ body: 'sm:p-6' }">
      <h2 class="text-lg font-semibold">{{ t('batches.addItem.title') }}</h2>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          t('batches.addItem.description', {
            max: n(verificationConfig.maxSegmentSize),
          })
        }}
      </p>

      <form
        class="mt-5 space-y-5 @container"
        novalidate
        @submit.prevent="addItem"
      >
        <div class="grid gap-5 @3xl:grid-cols-2">
          <UFormField :label="t('batches.addItem.product')" name="productId">
            <USelect
              v-model="productId"
              :items="productOptions"
              :placeholder="t('batches.addItem.productPlaceholder')"
              class="w-full"
            />
          </UFormField>

          <UFormField :label="t('batches.addItem.quantity')" name="quantity">
            <UInput
              v-model="quantity"
              type="number"
              min="1"
              step="1"
              class="w-full"
            />
          </UFormField>
        </div>

        <div class="flex flex-wrap items-center gap-5">
          <USwitch
            v-model="loyaltyProgram"
            :label="t('batches.addItem.loyalty')"
          />

          <UFormField
            v-if="loyaltyProgram"
            :label="t('batches.addItem.loyaltyPoints')"
            name="loyaltyPoints"
          >
            <UInput
              v-model="loyaltyPoints"
              type="number"
              min="1"
              step="1"
              class="w-32"
            />
          </UFormField>
        </div>

        <div class="flex flex-wrap items-center gap-5">
          <USwitch
            v-model="redundancyEnabled"
            :label="t('batches.addItem.redundancy')"
          />

          <UFormField
            v-if="redundancyEnabled"
            :label="t('batches.addItem.redundancyPercentage')"
            name="redundancyPercentage"
          >
            <UInput
              v-model="redundancyPercentage"
              type="number"
              min="1"
              :max="verificationConfig.maxRedundancyPercentage"
              step="1"
              class="w-32"
              data-testid="redundancy-percentage"
            />
          </UFormField>
        </div>

        <p v-if="segmentPreview.length" class="text-sm text-muted">
          {{ segmentPreviewText }}
        </p>
        <p
          v-if="codePreview"
          class="text-sm text-muted"
          data-testid="redundancy-preview"
        >
          {{
            t('batches.addItem.codesPreview', {
              codes: n(codePreview.totalCodes),
              reserve: n(codePreview.reserve),
            })
          }}
        </p>

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
        />
        <UAlert
          v-else-if="successMessage"
          color="success"
          variant="soft"
          icon="i-lucide-circle-check"
          :description="successMessage"
        />

        <UButton type="submit" icon="i-lucide-plus" :loading="submitting">
          {{ t('batches.addItem.submit') }}
        </UButton>
      </form>
    </UCard>

    <section class="mt-10" aria-labelledby="batch-items-heading">
      <h2 id="batch-items-heading" class="text-xl font-semibold">
        {{ t('batches.detail.itemsTitle') }}
      </h2>

      <div
        v-if="!batch.items.length"
        class="mt-4 rounded-lg border border-dashed border-default px-6 py-12 text-center"
      >
        <p class="font-medium">{{ t('batches.detail.emptyTitle') }}</p>
        <p class="mt-1 text-sm text-muted">
          {{ t('batches.detail.emptyDescription') }}
        </p>
      </div>

      <ul v-else class="mt-4 space-y-4">
        <li v-for="item in batch.items" :key="item.id">
          <article class="rounded-lg bg-default p-5 ring ring-default">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-sm text-muted">{{ item.productBrand }}</p>
                <h3 class="text-lg font-semibold text-highlighted">
                  {{ item.productName }}
                </h3>
              </div>

              <div class="flex shrink-0 flex-wrap items-center gap-2">
                <UBadge color="primary" variant="subtle">
                  {{
                    t('batches.item.quantity', { quantity: n(item.quantity) })
                  }}
                </UBadge>

                <UButton
                  :to="localePath(`/admin/items/${item.id}`)"
                  size="sm"
                  color="neutral"
                  variant="soft"
                  icon="i-lucide-qr-code"
                >
                  {{ t('batches.item.open') }}
                </UButton>
              </div>
            </div>

            <p class="mt-2 text-sm text-muted">
              {{
                item.loyaltyProgram
                  ? t('batches.item.loyaltyOn', {
                      points: n(item.loyaltyPointsPerToken),
                    })
                  : t('batches.item.loyaltyOff')
              }}
              ·
              {{
                item.redundancyEnabled
                  ? t('batches.item.redundancyOn', {
                      percentage: n(item.redundancyPercentage),
                    })
                  : t('batches.item.redundancyOff')
              }}
            </p>

            <p class="mt-4 text-xs font-medium text-muted uppercase">
              {{ t('batches.item.segments', { count: item.segments.length }) }}
            </p>

            <ul v-if="item.segments.length" class="mt-2 flex flex-wrap gap-2">
              <li v-for="segment in item.segments" :key="segment.id">
                <UBadge color="neutral" variant="subtle" size="sm">
                  {{ n(segment.quantity) }}
                </UBadge>
              </li>
            </ul>
          </article>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
