<script setup lang="ts">
import type { AdminResourcePaginationRange } from '~/types/admin-resource'

const props = withDefaults(
  defineProps<{
    total: number
    offset: number
    limit: number
    maxSpan?: number
    loading?: boolean
  }>(),
  {
    maxSpan: 200,
    loading: false,
  },
)

const emit = defineEmits<{
  change: [range: AdminResourcePaginationRange]
}>()

const { t, n, localeProperties } = useI18n()

const isRtl = computed(() => localeProperties.value.dir === 'rtl')
const previousIcon = computed(() =>
  isRtl.value ? 'i-lucide-chevron-right' : 'i-lucide-chevron-left',
)
const nextIcon = computed(() =>
  isRtl.value ? 'i-lucide-chevron-left' : 'i-lucide-chevron-right',
)

const rangeStart = computed(() =>
  props.total === 0 ? 0 : Math.min(props.offset + 1, props.total),
)
const rangeEnd = computed(() =>
  Math.min(props.offset + props.limit, props.total),
)
const summaryLabel = computed(
  () => `${n(rangeStart.value)}-${n(rangeEnd.value)}/${n(props.total)}`,
)

const canPrevious = computed(() => props.offset > 0 && !props.loading)
const canNext = computed(
  () => props.offset + props.limit < props.total && !props.loading,
)

const rangeOpen = ref(false)
const startInput = ref('')
const endInput = ref('')
const rangeError = ref<string | null>(null)

watch(rangeOpen, (open) => {
  if (!open) {
    return
  }

  startInput.value = String(rangeStart.value)
  endInput.value = String(rangeEnd.value)
  rangeError.value = null
})

watch(
  () => props.loading,
  (loading) => {
    if (loading) {
      rangeOpen.value = false
    }
  },
)

function emitRange(offset: number, limit: number) {
  emit('change', { offset, limit })
}

function goPrevious() {
  if (!canPrevious.value) {
    return
  }

  emitRange(Math.max(0, props.offset - props.limit), props.limit)
}

function goNext() {
  if (!canNext.value) {
    return
  }

  emitRange(props.offset + props.limit, props.limit)
}

function applyRange() {
  const start = Number(startInput.value)
  const end = Number(endInput.value)

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 1 ||
    end < 1 ||
    end > props.total
  ) {
    rangeError.value = t('adminResources.pagination.rangeInvalid', {
      total: n(props.total),
    })
    return
  }

  if (start > end) {
    rangeError.value = t('adminResources.pagination.rangeOrder')
    return
  }

  if (end - start + 1 > props.maxSpan) {
    rangeError.value = t('adminResources.pagination.rangeTooLarge', {
      max: n(props.maxSpan),
    })
    return
  }

  rangeError.value = null
  rangeOpen.value = false
  emitRange(start - 1, end - start + 1)
}

function applyAll() {
  startInput.value = '1'
  endInput.value = String(props.total)
  applyRange()
}
</script>

<template>
  <div
    v-if="total > 0"
    class="flex flex-wrap items-center justify-end gap-2"
    role="group"
    :aria-label="t('adminResources.pagination.label')"
    :aria-busy="loading || undefined"
    data-testid="admin-resource-pagination"
  >
    <UButton
      color="neutral"
      variant="soft"
      square
      :icon="previousIcon"
      :disabled="!canPrevious"
      :aria-label="t('adminResources.pagination.previous')"
      data-testid="pagination-prev"
      @click="goPrevious"
    />

    <UPopover v-model:open="rangeOpen" :content="{ align: 'center' }">
      <UButton
        color="neutral"
        variant="soft"
        class="font-mono tabular-nums"
        :disabled="loading || total === 0"
        :aria-label="
          t('adminResources.pagination.rangeAria', {
            start: n(rangeStart),
            end: n(rangeEnd),
            total: n(total),
          })
        "
        data-testid="pagination-summary"
      >
        {{ summaryLabel }}
        <UIcon name="i-lucide-chevron-down" class="size-4" aria-hidden="true" />
      </UButton>

      <template #content>
        <div class="w-72 space-y-4 p-4" data-testid="pagination-range-popover">
          <div>
            <p class="font-semibold text-highlighted">
              {{ t('adminResources.pagination.changeRangeTitle') }}
            </p>
            <p class="mt-1 text-xs leading-5 text-muted">
              {{ t('adminResources.pagination.changeRangeDescription') }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <UFormField
              :label="t('adminResources.pagination.start')"
              name="pagination-start"
            >
              <UInput
                v-model="startInput"
                type="number"
                inputmode="numeric"
                min="1"
                :max="total"
                class="w-full"
                data-testid="pagination-start"
                @keydown.enter.prevent="applyRange"
              />
            </UFormField>
            <UFormField
              :label="t('adminResources.pagination.end')"
              name="pagination-end"
            >
              <UInput
                v-model="endInput"
                type="number"
                inputmode="numeric"
                min="1"
                :max="total"
                class="w-full"
                data-testid="pagination-end"
                @keydown.enter.prevent="applyRange"
              />
            </UFormField>
          </div>

          <p class="text-xs text-muted">
            {{
              t('adminResources.pagination.totalRecords', {
                total: n(total),
              })
            }}
          </p>

          <UAlert
            v-if="rangeError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="rangeError"
          />

          <div class="flex flex-wrap items-center justify-between gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="total > maxSpan"
              data-testid="pagination-show-all"
              @click="applyAll"
            >
              {{ t('adminResources.pagination.showAll') }}
            </UButton>
            <UButton
              size="sm"
              icon="i-lucide-check"
              data-testid="pagination-apply"
              @click="applyRange"
            >
              {{ t('adminResources.pagination.apply') }}
            </UButton>
          </div>
        </div>
      </template>
    </UPopover>

    <UButton
      color="neutral"
      variant="soft"
      square
      :icon="nextIcon"
      :disabled="!canNext"
      :aria-label="t('adminResources.pagination.next')"
      data-testid="pagination-next"
      @click="goNext"
    />

    <span v-if="loading" class="sr-only" role="status">
      {{ t('common.loading') }}
    </span>
  </div>
</template>
