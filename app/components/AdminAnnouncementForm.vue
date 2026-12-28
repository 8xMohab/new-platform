<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type {
  AnnouncementAudience,
  AnnouncementTranslation,
} from '#shared/types/announcements'
import { sanitizeInternalRedirect } from '#shared/utils/navigation'

interface SaveAnnouncementPayload {
  audience: AnnouncementAudience
  ctaUrl: string | null
  translations: AnnouncementTranslation[]
}

interface TranslationDraft {
  title: string
  description: string
  ctaLabel: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const props = withDefaults(
  defineProps<{
    submitLabel: string
    cancelTo: string
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveAnnouncementPayload]
}>()

const { t } = useI18n()

const audience = ref<AnnouncementAudience>('all')
const ctaUrl = ref('')
const localError = ref<string | null>(null)

const audienceItems = computed(() => [
  { label: t('announcements.audience.all'), value: 'all' },
  { label: t('announcements.audience.customers'), value: 'customers' },
  { label: t('announcements.audience.staff'), value: 'staff' },
])

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { title: '', description: '', ctaLabel: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())

const displayedError = computed(() => localError.value ?? props.errorMessage)

function isValidCtaUrl(value: string): boolean {
  if (value.startsWith('/')) {
    return sanitizeInternalRedirect(value) !== null
  }

  try {
    const url = new URL(value)

    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function buildPayload(): SaveAnnouncementPayload | null {
  const translations: AnnouncementTranslation[] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const title = draft.title.trim()
    const description = draft.description.trim()
    const ctaLabel = draft.ctaLabel.trim()
    const hasAnyValue = Boolean(title || description || ctaLabel)

    if (!hasAnyValue) {
      continue
    }

    if (!title || !description) {
      localError.value = t('announcements.form.invalidTranslation', {
        locale: t(`locales.${code}`),
      })

      return null
    }

    translations.push({
      locale: code,
      title,
      description,
      ctaLabel,
    })
  }

  if (!translations.length) {
    localError.value = t('announcements.form.translationRequired')

    return null
  }

  if (!translations.some((translation) => translation.locale === 'en')) {
    localError.value = t('announcements.form.englishRequired')

    return null
  }

  const url = ctaUrl.value.trim()

  if (url && !isValidCtaUrl(url)) {
    localError.value = t('announcements.form.ctaUrlInvalid')

    return null
  }

  if (url && !translations.some((translation) => translation.ctaLabel)) {
    localError.value = t('announcements.form.ctaLabelRequired')

    return null
  }

  return {
    audience: audience.value,
    ctaUrl: url || null,
    translations,
  }
}

function handleSubmit() {
  if (props.submitting) {
    return
  }

  localError.value = null
  const payload = buildPayload()

  if (payload) {
    emit('submit', payload)
  }
}
</script>

<template>
  <form class="space-y-6" novalidate @submit.prevent="handleSubmit">
    <UAlert
      v-if="displayedError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="displayedError"
    />

    <UCard>
      <div class="grid gap-5 sm:grid-cols-2">
        <UFormField :label="t('announcements.fields.audience')" name="audience">
          <USelect
            v-model="audience"
            :items="audienceItems"
            class="w-full"
            data-testid="announcement-audience"
          />
        </UFormField>

        <UFormField :label="t('announcements.fields.ctaUrl')" name="ctaUrl">
          <UInput
            v-model="ctaUrl"
            dir="ltr"
            class="w-full"
            :placeholder="t('announcements.fields.ctaUrlPlaceholder')"
            data-testid="announcement-cta-url"
          />
        </UFormField>
      </div>
    </UCard>

    <UCard v-for="{ code } in supportedLocales" :key="code">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-semibold">
              {{ t(`locales.${code}`) }}
            </h2>
            <p class="mt-1 text-sm text-muted">
              {{ t('announcements.fields.translationHint') }}
            </p>
          </div>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{ code }}
          </UBadge>
        </div>
      </template>

      <div class="grid gap-5">
        <UFormField
          :label="t('announcements.fields.title')"
          :name="`${code}-title`"
        >
          <UInput
            v-model="drafts[code].title"
            class="w-full"
            :data-testid="`announcement-${code}-title`"
          />
        </UFormField>

        <UFormField
          :label="t('announcements.fields.description')"
          :name="`${code}-description`"
        >
          <UTextarea
            v-model="drafts[code].description"
            :rows="3"
            class="w-full"
            :data-testid="`announcement-${code}-description`"
          />
        </UFormField>

        <UFormField
          :label="t('announcements.fields.ctaLabel')"
          :name="`${code}-cta-label`"
        >
          <UInput
            v-model="drafts[code].ctaLabel"
            class="w-full"
            :placeholder="t('announcements.fields.ctaLabelPlaceholder')"
            :data-testid="`announcement-${code}-cta-label`"
          />
        </UFormField>
      </div>
    </UCard>

    <div class="flex flex-wrap gap-3">
      <UButton
        type="submit"
        icon="i-lucide-send"
        :loading="submitting"
        data-testid="save-announcement"
      >
        {{ submitLabel }}
      </UButton>

      <UButton :to="cancelTo" color="neutral" variant="ghost">
        {{ t('announcements.actions.cancel') }}
      </UButton>
    </div>
  </form>
</template>
