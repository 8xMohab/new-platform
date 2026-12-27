<script setup lang="ts">
import type {
  AdminResourceDateRangeSearchable,
  AdminResourceSearchable,
  AdminResourceSelectSearchable,
  AdminResourceTextSearchable,
} from '~/types/admin-resource'

const props = defineProps<{
  searchables: AdminResourceSearchable[]
}>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const model = reactive<Record<string, string>>({})
const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>()
const pendingValues = new Map<string, string>()
const flushingKeys = new Set<string>()
let flushing = false

function defaultForKey(key: string, fallback = ''): string {
  const field = props.searchables.find((searchable) =>
    searchable.type === 'date-range'
      ? searchable.fromKey === key || searchable.toKey === key
      : searchable.key === key,
  )

  if (!field) {
    return fallback
  }

  if (field.type === 'select') {
    return field.defaultValue ?? 'all'
  }

  return field.defaultValue ?? ''
}

function readQueryValue(key: string, fallback: string): string {
  const raw = route.query[key]
  const candidate = Array.isArray(raw) ? raw[0] : raw

  return typeof candidate === 'string' && candidate.length > 0
    ? candidate
    : fallback
}

function fieldKey(field: AdminResourceSearchable): string {
  return field.type === 'date-range'
    ? `${field.fromKey}:${field.toKey}`
    : field.key
}

function syncFromQuery() {
  const activeKeys = new Set<string>()

  for (const field of props.searchables) {
    if (field.type === 'date-range') {
      for (const key of [field.fromKey, field.toKey]) {
        activeKeys.add(key)

        if (
          !pendingTimers.has(key) &&
          !pendingValues.has(key) &&
          !flushingKeys.has(key)
        ) {
          model[key] = readQueryValue(key, field.defaultValue ?? '')
        }
      }

      continue
    }

    activeKeys.add(field.key)

    if (!pendingTimers.has(field.key)) {
      model[field.key] = readQueryValue(field.key, defaultForKey(field.key))
    }
  }

  for (const key of Object.keys(model)) {
    if (!activeKeys.has(key)) {
      Reflect.deleteProperty(model, key)
    }
  }
}

watch(() => route.query, syncFromQuery, { immediate: true, deep: true })
watch(() => props.searchables, syncFromQuery)

onBeforeUnmount(() => {
  for (const timer of pendingTimers.values()) {
    clearTimeout(timer)
  }

  pendingTimers.clear()
})

async function flushUpdates() {
  if (flushing) {
    return
  }

  flushing = true

  try {
    while (pendingValues.size > 0) {
      const updates = new Map(pendingValues)
      pendingValues.clear()

      for (const key of updates.keys()) {
        flushingKeys.add(key)
      }

      try {
        const nextQuery = { ...route.query }
        let changed = false

        for (const [key, nextValue] of updates) {
          const rawCurrent = route.query[key]
          const currentValue = Array.isArray(rawCurrent)
            ? rawCurrent[0]
            : rawCurrent
          const normalizedCurrent =
            typeof currentValue === 'string' ? currentValue : ''

          if (nextValue === '') {
            if (normalizedCurrent !== '') {
              Reflect.deleteProperty(nextQuery, key)
              changed = true
            }
          } else if (normalizedCurrent !== nextValue) {
            nextQuery[key] = nextValue
            changed = true
          }
        }

        if (changed) {
          await router.replace({
            path: route.path,
            query: nextQuery,
            hash: route.hash,
          })
        }
      } finally {
        for (const key of updates.keys()) {
          flushingKeys.delete(key)
        }
      }
    }
  } finally {
    flushing = false
  }
}

function queueUpdate(key: string, value: string, fallback: string) {
  const trimmed = value.trim()
  const nextValue = trimmed === '' || trimmed === fallback ? '' : trimmed

  pendingValues.set(key, nextValue)
  void flushUpdates()
}

function onTextInput(
  field: AdminResourceTextSearchable,
  value: string | number | undefined,
) {
  const nextValue = String(value ?? '')
  const fallback = defaultForKey(field.key)
  const existingTimer = pendingTimers.get(field.key)

  model[field.key] = nextValue

  if (existingTimer) {
    clearTimeout(existingTimer)
  }

  const delay = field.debounce ?? 300

  if (delay <= 0) {
    pendingTimers.delete(field.key)
    queueUpdate(field.key, nextValue, fallback)
    return
  }

  pendingTimers.set(
    field.key,
    setTimeout(() => {
      pendingTimers.delete(field.key)
      queueUpdate(field.key, nextValue, fallback)
    }, delay),
  )
}

function onValueChange(
  key: string,
  value: string | number | undefined,
  fallback: string,
) {
  const nextValue = String(value ?? '')
  const existingTimer = pendingTimers.get(key)

  if (existingTimer) {
    clearTimeout(existingTimer)
    pendingTimers.delete(key)
  }

  model[key] = nextValue
  queueUpdate(key, nextValue, fallback)
}

function selectFallback(field: AdminResourceSelectSearchable): string {
  return field.defaultValue ?? 'all'
}

function fieldLabel(field: AdminResourceSearchable): string | undefined {
  return field.label
}

function fieldAriaLabel(field: AdminResourceSearchable): string | undefined {
  return field.ariaLabel ?? field.label
}

function rangeField(
  field: AdminResourceDateRangeSearchable,
  side: 'from' | 'to',
): {
  key: string
  label: string
  testId: string
} {
  return side === 'from'
    ? {
        key: field.fromKey,
        label: field.fromLabel ?? t('adminResources.filters.fromDate'),
        testId: field.dataTestId ? `${field.dataTestId}-from` : '',
      }
    : {
        key: field.toKey,
        label: field.toLabel ?? t('adminResources.filters.toDate'),
        testId: field.dataTestId ? `${field.dataTestId}-to` : '',
      }
}
</script>

<template>
  <div role="search" :aria-label="t('adminResources.filters.label')">
    <UCard :ui="{ body: 'space-y-4' }">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <template v-for="field in searchables" :key="fieldKey(field)">
          <template v-if="field.type === 'date-range'">
            <UFormField
              v-for="side in ['from', 'to'] as const"
              :key="side"
              :label="rangeField(field, side).label"
              :name="rangeField(field, side).key"
            >
              <UInput
                :model-value="model[rangeField(field, side).key] ?? ''"
                type="date"
                class="w-full"
                :aria-label="
                  side === 'from'
                    ? (field.fromLabel ?? t('adminResources.filters.fromDate'))
                    : (field.toLabel ?? t('adminResources.filters.toDate'))
                "
                :disabled="field.disabled"
                :data-testid="rangeField(field, side).testId || undefined"
                @update:model-value="
                  onValueChange(
                    rangeField(field, side).key,
                    $event,
                    field.defaultValue ?? '',
                  )
                "
              />
            </UFormField>
          </template>

          <UFormField v-else :label="fieldLabel(field)" :name="field.key">
            <UInput
              v-if="field.type === 'text'"
              :model-value="model[field.key] ?? ''"
              :icon="field.icon ?? 'i-lucide-search'"
              type="search"
              class="w-full"
              :placeholder="field.placeholder"
              :aria-label="fieldAriaLabel(field)"
              :maxlength="field.maxLength"
              :disabled="field.disabled"
              :data-testid="field.dataTestId"
              @update:model-value="onTextInput(field, $event)"
            />

            <USelect
              v-else-if="field.type === 'select'"
              :model-value="model[field.key] ?? selectFallback(field)"
              :items="field.items"
              class="w-full"
              :aria-label="fieldAriaLabel(field)"
              :disabled="field.disabled"
              :data-testid="field.dataTestId"
              @update:model-value="
                onValueChange(field.key, $event, selectFallback(field))
              "
            />

            <UInput
              v-else
              :model-value="model[field.key] ?? ''"
              type="date"
              class="w-full"
              :aria-label="fieldAriaLabel(field)"
              :disabled="field.disabled"
              :data-testid="field.dataTestId"
              @update:model-value="
                onValueChange(field.key, $event, field.defaultValue ?? '')
              "
            />
          </UFormField>
        </template>
      </div>

      <div v-if="$slots.actions" class="border-t border-default pt-4">
        <slot name="actions" />
      </div>
    </UCard>
  </div>
</template>
