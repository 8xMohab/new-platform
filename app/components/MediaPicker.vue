<script setup lang="ts">
import type { MediaItem, MediaSelection } from '#shared/types/media'

const props = withDefaults(
  defineProps<{
    modelValue: MediaSelection | null
    testId?: string
    /** Media list/upload endpoint. */
    endpoint?: string
    /** Allows signed-in staff without media permissions to use the picker. */
    selfService?: boolean
  }>(),
  {
    testId: 'media-picker',
    endpoint: '/api/admin/media',
    selfService: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: MediaSelection | null]
}>()

const { t, n } = useI18n()
const { can } = usePermissions()
const getErrorMessage = useApiError()

const canReadMedia = computed(() => props.selfService || can('media_read'))
const canCreateMedia = computed(() => props.selfService || can('media_create'))

const open = ref(false)
const showUpload = ref(false)
const search = ref('')
const items = ref<MediaItem[]>([])
const loading = ref(false)
const loadError = ref<string | null>(null)

let searchTimer: ReturnType<typeof setTimeout> | undefined

async function loadMedia() {
  if (!canReadMedia.value) {
    items.value = []
    return
  }

  loading.value = true
  loadError.value = null

  try {
    const term = search.value.trim()
    items.value = await $fetch<MediaItem[]>(props.endpoint, {
      query: term ? { search: term } : undefined,
    })
  } catch (error) {
    loadError.value = getErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function openLibrary() {
  open.value = true
  showUpload.value = false
  void loadMedia()
}

function onSearchInput() {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(() => {
    void loadMedia()
  }, 250)
}

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
})

function selectMedia(item: MediaItem) {
  emit('update:modelValue', {
    id: item.id,
    url: item.url,
    alt: item.alt,
  })
  open.value = false
}

function clearSelection() {
  emit('update:modelValue', null)
}

async function handleUploaded(item: MediaItem) {
  showUpload.value = false
  await loadMedia()

  if (!items.value.some((entry) => entry.id === item.id)) {
    items.value = [item, ...items.value]
  }
}

const selectedId = computed(() => props.modelValue?.id ?? null)
</script>

<template>
  <div class="space-y-3">
    <div
      v-if="modelValue?.url"
      class="overflow-hidden rounded-lg border border-default bg-default"
    >
      <div class="aspect-16/9 w-full bg-elevated">
        <img
          :src="modelValue.url"
          :alt="modelValue.alt ?? ''"
          class="size-full object-cover"
          :data-testid="`${testId}-preview`"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 p-3">
        <p class="min-w-0 truncate text-sm text-muted">
          {{ modelValue.alt || t('media.picker.noAlt') }}
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            size="sm"
            color="neutral"
            variant="soft"
            icon="i-lucide-images"
            :data-testid="`${testId}-choose`"
            @click="openLibrary"
          >
            {{ t('media.picker.change') }}
          </UButton>
          <UButton
            size="sm"
            color="error"
            variant="ghost"
            icon="i-lucide-x"
            :data-testid="`${testId}-remove`"
            @click="clearSelection"
          >
            {{ t('media.picker.remove') }}
          </UButton>
        </div>
      </div>
    </div>

    <div
      v-else
      class="flex flex-col items-center rounded-lg border border-dashed border-default px-6 py-8 text-center"
    >
      <span
        class="flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-image" class="size-6" />
      </span>
      <p class="mt-3 text-sm text-muted">{{ t('media.picker.empty') }}</p>
      <UButton
        class="mt-4"
        color="neutral"
        variant="soft"
        icon="i-lucide-images"
        :data-testid="`${testId}-choose`"
        @click="openLibrary"
      >
        {{ t('media.picker.choose') }}
      </UButton>
    </div>

    <UModal
      v-model:open="open"
      :title="t('media.picker.title')"
      :description="t('media.picker.description')"
    >
      <template #body>
        <div class="space-y-4" :data-testid="`${testId}-modal`">
          <UAlert
            v-if="!canReadMedia"
            color="neutral"
            variant="soft"
            icon="i-lucide-lock"
            :description="t('media.picker.permissionNotice')"
          />

          <template v-else>
            <div class="flex flex-wrap items-center gap-2">
              <UInput
                v-model="search"
                icon="i-lucide-search"
                type="search"
                class="min-w-0 flex-1"
                :placeholder="t('media.picker.searchPlaceholder')"
                :data-testid="`${testId}-search`"
                @input="onSearchInput"
              />
              <UButton
                v-if="canCreateMedia"
                color="neutral"
                variant="soft"
                icon="i-lucide-upload"
                :data-testid="`${testId}-upload-toggle`"
                @click="showUpload = !showUpload"
              >
                {{ t('media.picker.uploadToggle') }}
              </UButton>
            </div>

            <UCard
              v-if="showUpload && canCreateMedia"
              :ui="{ body: 'p-4 sm:p-4' }"
            >
              <Suspense>
                <LazyMediaUploadForm
                  :endpoint="endpoint"
                  @uploaded="handleUploaded"
                />
                <template #fallback>
                  <div aria-busy="true">
                    <USkeleton class="h-40 w-full rounded-lg" />
                    <p class="sr-only" role="status">
                      {{ t('common.loading') }}
                    </p>
                  </div>
                </template>
              </Suspense>
            </UCard>

            <div v-if="loading" class="grid gap-3 sm:grid-cols-2">
              <USkeleton
                v-for="index in 4"
                :key="index"
                class="h-36 rounded-lg"
              />
            </div>

            <UAlert
              v-else-if="loadError"
              color="error"
              variant="soft"
              icon="i-lucide-circle-alert"
              :description="loadError"
            >
              <template #actions>
                <UButton color="error" variant="soft" @click="loadMedia()">
                  {{ t('common.retry') }}
                </UButton>
              </template>
            </UAlert>

            <div
              v-else-if="!items.length"
              class="rounded-lg border border-dashed border-default px-6 py-10 text-center"
            >
              <p class="font-medium">
                {{
                  search.trim()
                    ? t('media.picker.noResultsTitle')
                    : t('media.picker.emptyTitle')
                }}
              </p>
              <p class="mt-1 text-sm text-muted">
                {{
                  search.trim()
                    ? t('media.picker.noResultsDescription')
                    : t('media.picker.emptyDescription')
                }}
              </p>
            </div>

            <ul
              v-else
              class="grid max-h-96 gap-3 overflow-y-auto pe-1 sm:grid-cols-2"
            >
              <li v-for="item in items" :key="item.id">
                <button
                  type="button"
                  class="group w-full overflow-hidden rounded-lg border bg-default text-start transition-colors hover:bg-elevated/60"
                  :class="
                    item.id === selectedId
                      ? 'border-primary ring-2 ring-primary/40'
                      : 'border-default'
                  "
                  :data-testid="`${testId}-option`"
                  @click="selectMedia(item)"
                >
                  <div class="aspect-16/9 w-full bg-elevated">
                    <img
                      :src="item.url"
                      :alt="item.alt ?? item.fileName"
                      class="size-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div class="space-y-1 p-3">
                    <p class="truncate text-sm font-medium text-highlighted">
                      {{ item.title || item.fileName }}
                    </p>
                    <p class="text-xs text-muted">
                      {{
                        t('media.card.dimensions', {
                          width: n(item.width),
                          height: n(item.height),
                        })
                      }}
                    </p>
                    <p class="truncate text-xs text-muted">
                      {{ item.alt || t('media.picker.noAlt') }}
                    </p>
                  </div>
                </button>
              </li>
            </ul>
          </template>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end">
          <UButton color="neutral" variant="ghost" @click="open = false">
            {{ t('media.picker.close') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
