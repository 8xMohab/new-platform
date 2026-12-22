<script setup lang="ts">
import { mediaConfig } from '#shared/config/media'
import type { MediaItem } from '#shared/types/media'

const props = withDefaults(
  defineProps<{
    endpoint?: string
  }>(),
  {
    endpoint: '/api/admin/media',
  },
)

const emit = defineEmits<{
  uploaded: [media: MediaItem]
}>()

const { t } = useI18n()
const toast = useToast()
const getErrorMessage = useApiError()

const fileInput = ref<HTMLInputElement | null>(null)
const file = ref<File | null>(null)
const title = ref('')
const alt = ref('')
const uploading = ref(false)
const errorMessage = ref<string | null>(null)

const maxSizeMb = Math.round(mediaConfig.maxFileSizeBytes / (1024 * 1024))

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  file.value = input.files?.[0] ?? null
  errorMessage.value = null
}

function resetForm() {
  file.value = null
  title.value = ''
  alt.value = ''
  errorMessage.value = null

  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

async function upload() {
  if (uploading.value) {
    return
  }

  if (!file.value) {
    errorMessage.value = t('media.form.fileRequired')
    return
  }

  uploading.value = true
  errorMessage.value = null

  try {
    const body = new FormData()
    body.append('file', file.value)

    if (title.value.trim()) {
      body.append('title', title.value.trim())
    }

    if (alt.value.trim()) {
      body.append('alt', alt.value.trim())
    }

    const created = await $fetch<MediaItem>(props.endpoint, {
      method: 'POST',
      body,
    })

    resetForm()
    toast.add({
      title: t('media.messages.uploaded'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
    emit('uploaded', created)
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <form class="space-y-4" novalidate @submit.prevent="upload">
    <p class="text-sm leading-6 text-muted">
      {{
        t('media.form.hint', {
          maxSize: maxSizeMb,
          maxDimension: mediaConfig.maxDimension,
        })
      }}
    </p>

    <UFormField :label="t('media.form.file')" name="file">
      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        class="block w-full cursor-pointer rounded-md border border-default bg-default p-2 text-sm text-default file:me-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-elevated file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-default"
        data-testid="media-file-input"
        @change="onFileChange"
      />
    </UFormField>

    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField :label="t('media.form.title')" name="title">
        <UInput
          v-model="title"
          class="w-full"
          :placeholder="t('media.form.titlePlaceholder')"
          data-testid="media-title-input"
        />
      </UFormField>

      <UFormField :label="t('media.form.alt')" name="alt">
        <UInput
          v-model="alt"
          class="w-full"
          :placeholder="t('media.form.altPlaceholder')"
          data-testid="media-alt-input"
        />
      </UFormField>
    </div>

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="errorMessage"
    />

    <UButton
      type="submit"
      icon="i-lucide-upload"
      :loading="uploading"
      data-testid="media-upload-submit"
    >
      {{ t('media.form.submit') }}
    </UButton>
  </form>
</template>
