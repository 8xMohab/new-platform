<script setup lang="ts">
import type { MediaItem } from '#shared/types/media'

definePageMeta({
  requiredPermission: 'media_read',
})

const { t, d, n } = useI18n()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const canCreate = computed(() => can('media_create'))
const canUpdate = computed(() => can('media_update'))
const canDelete = computed(() => can('media_delete'))

const search = ref('')
const appliedSearch = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(search, (value) => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(() => {
    appliedSearch.value = value.trim()
  }, 300)
})

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
})

const query = computed(() => ({
  ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
}))

const {
  data: media,
  pending,
  error,
  refresh,
} = useLazyFetch<MediaItem[]>('/api/admin/media', { query })

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return t('media.card.fileSizeMb', {
      size: n(Math.round((bytes / (1024 * 1024)) * 10) / 10),
    })
  }

  return t('media.card.fileSizeKb', {
    size: n(Math.max(1, Math.round(bytes / 1024))),
  })
}

async function copyUrl(item: MediaItem) {
  try {
    await navigator.clipboard.writeText(item.url)
    toast.add({
      title: t('media.actions.copied'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch {
    toast.add({
      title: t('media.errors.copyFailed'),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  }
}

async function handleUploaded() {
  await refresh()
}

const editing = ref<MediaItem | null>(null)
const editTitle = ref('')
const editAlt = ref('')
const editOpen = computed({
  get: () => editing.value !== null,
  set: (open) => {
    if (!open) {
      editing.value = null
    }
  },
})
const savingEdit = ref(false)
const editError = ref<string | null>(null)

function openEdit(item: MediaItem) {
  editing.value = item
  editTitle.value = item.title ?? ''
  editAlt.value = item.alt ?? ''
  editError.value = null
}

async function saveEdit() {
  if (!editing.value || savingEdit.value) {
    return
  }

  savingEdit.value = true
  editError.value = null

  try {
    await $fetch(`/api/admin/media/${encodeURIComponent(editing.value.id)}`, {
      method: 'PUT',
      body: {
        title: editTitle.value.trim(),
        alt: editAlt.value.trim(),
      },
    })
    editing.value = null
    await refresh()
    toast.add({
      title: t('media.messages.updated'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    editError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    savingEdit.value = false
  }
}

const deleting = ref<MediaItem | null>(null)
const deleteOpen = computed({
  get: () => deleting.value !== null,
  set: (open) => {
    if (!open) {
      deleting.value = null
    }
  },
})
const removing = ref(false)
const deleteError = ref<string | null>(null)

function askDelete(item: MediaItem) {
  deleting.value = item
  deleteError.value = null
}

async function confirmDelete() {
  if (!deleting.value || removing.value) {
    return
  }

  removing.value = true
  deleteError.value = null

  try {
    await $fetch(`/api/admin/media/${encodeURIComponent(deleting.value.id)}`, {
      method: 'DELETE',
    })
    deleting.value = null
    await refresh()
    toast.add({
      title: t('media.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    deleteError.value = getErrorMessage(error)
  } finally {
    removing.value = false
  }
}

useSeoMeta({
  title: () => t('media.meta.title'),
  description: () => t('media.meta.description'),
})
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.media') }]"
    />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('media.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('media.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('media.description') }}
        </p>
      </div>
    </div>

    <UCard v-if="canCreate" class="mt-8" :ui="{ body: 'space-y-4' }">
      <div>
        <h2 class="text-lg font-semibold">{{ t('media.uploadTitle') }}</h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('media.uploadDescription') }}
        </p>
      </div>
      <Suspense>
        <LazyMediaUploadForm @uploaded="handleUploaded" />
        <template #fallback>
          <div aria-busy="true">
            <USkeleton class="h-40 w-full rounded-lg" />
            <p class="sr-only" role="status">{{ t('common.loading') }}</p>
          </div>
        </template>
      </Suspense>
    </UCard>

    <div class="mt-8">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        type="search"
        class="w-full sm:max-w-md"
        :placeholder="t('media.searchPlaceholder')"
        data-testid="media-search"
      />
    </div>

    <div
      v-if="pending && !media?.length"
      class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
    >
      <USkeleton v-for="index in 6" :key="index" class="h-80 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('media.list.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!media?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-image" class="size-6" />
      </span>
      <p class="mt-4 font-medium">
        {{
          appliedSearch
            ? t('media.list.noResultsTitle')
            : t('media.list.emptyTitle')
        }}
      </p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{
          appliedSearch
            ? t('media.list.noResultsDescription')
            : t('media.list.emptyDescription')
        }}
      </p>
    </div>

    <ul v-else class="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="item in media"
        :key="item.id"
        class="flex flex-col overflow-hidden rounded-lg bg-default ring ring-default"
        data-testid="media-card"
      >
        <a
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block aspect-16/9 overflow-hidden bg-elevated"
        >
          <img
            :src="item.url"
            :alt="item.alt ?? item.fileName"
            class="size-full object-cover"
            loading="lazy"
            decoding="async"
            data-testid="media-card-image"
          />
        </a>

        <div class="flex flex-1 flex-col gap-3 p-4">
          <div class="min-w-0">
            <h2 class="truncate font-semibold text-highlighted">
              {{ item.title || item.fileName }}
            </h2>
            <p class="mt-1 truncate text-xs text-muted" dir="ltr">
              {{ item.fileName }}
            </p>
          </div>

          <dl class="grid grid-cols-2 gap-2 text-xs text-muted">
            <div>
              <dt>{{ t('media.card.dimensionsLabel') }}</dt>
              <dd class="mt-0.5 font-medium text-default">
                {{
                  t('media.card.dimensions', {
                    width: n(item.width),
                    height: n(item.height),
                  })
                }}
              </dd>
            </div>
            <div>
              <dt>{{ t('media.card.sizeLabel') }}</dt>
              <dd class="mt-0.5 font-medium text-default">
                {{ formatSize(item.size) }}
              </dd>
            </div>
            <div class="col-span-2">
              <dt>{{ t('media.card.altLabel') }}</dt>
              <dd class="mt-0.5 line-clamp-2 text-default">
                {{ item.alt || t('media.picker.noAlt') }}
              </dd>
            </div>
            <div class="col-span-2">
              <dt>{{ t('media.card.uploadedLabel') }}</dt>
              <dd class="mt-0.5 text-default">
                {{ d(new Date(item.createdAt), 'short') }}
              </dd>
            </div>
          </dl>

          <div
            class="mt-auto flex flex-wrap items-center gap-2 border-t border-default pt-3"
          >
            <UButton
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-copy"
              data-testid="media-copy-url"
              @click="copyUrl(item)"
            >
              {{ t('media.actions.copyUrl') }}
            </UButton>
            <UButton
              v-if="canUpdate"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-pencil"
              data-testid="media-edit"
              @click="openEdit(item)"
            >
              {{ t('media.actions.edit') }}
            </UButton>
            <UButton
              v-if="canDelete"
              size="sm"
              color="error"
              variant="soft"
              icon="i-lucide-trash-2"
              data-testid="media-delete"
              @click="askDelete(item)"
            >
              {{ t('media.actions.delete') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>

    <UModal
      v-model:open="editOpen"
      :title="t('media.edit.title')"
      :description="t('media.edit.description')"
    >
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('media.form.title')" name="editTitle">
            <UInput
              v-model="editTitle"
              class="w-full"
              data-testid="media-edit-title"
            />
          </UFormField>
          <UFormField :label="t('media.form.alt')" name="editAlt">
            <UTextarea
              v-model="editAlt"
              :rows="3"
              class="w-full"
              data-testid="media-edit-alt"
            />
          </UFormField>
          <UAlert
            v-if="editError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="editError"
          />
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="editOpen = false">
            {{ t('media.actions.cancel') }}
          </UButton>
          <UButton
            icon="i-lucide-save"
            :loading="savingEdit"
            data-testid="media-edit-save"
            @click="saveEdit"
          >
            {{ t('media.edit.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="deleteOpen"
      :title="t('media.delete.title')"
      :description="
        t('media.delete.description', {
          name: deleting?.title || deleting?.fileName || '',
        })
      "
    >
      <template #body>
        <UAlert
          v-if="deleteError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="deleteError"
        />
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="deleteOpen = false">
            {{ t('media.actions.cancel') }}
          </UButton>
          <UButton
            color="error"
            :loading="removing"
            data-testid="media-delete-confirm"
            @click="confirmDelete"
          >
            {{ t('media.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
