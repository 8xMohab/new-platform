<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type {
  AdminSiteControl,
  SaveSiteControlPayload,
  SiteControlTranslation,
  SiteState,
} from '#shared/types/site-control'
import { MAX_SITE_RIBBON_MESSAGE_LENGTH } from '#shared/validation/site-control'

const props = withDefaults(
  defineProps<{
    settings: AdminSiteControl
    disabled?: boolean
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    disabled: false,
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveSiteControlPayload]
}>()

const { t } = useI18n()

const state = ref<SiteState>(props.settings.state)
const ribbonEnabled = ref(props.settings.ribbonEnabled)
const localError = ref<string | null>(null)

function initialMessage(code: SupportedLocale): string {
  return (
    props.settings.translations.find(
      (translation) => translation.locale === code,
    )?.message ?? ''
  )
}

const drafts = ref(
  Object.fromEntries(
    supportedLocales.map(({ code }) => [code, initialMessage(code)]),
  ) as Record<SupportedLocale, string>,
)

const stateItems = computed(() => [
  {
    label: t('siteControl.states.live.title'),
    description: t('siteControl.states.live.description'),
    value: 'live',
  },
  {
    label: t('siteControl.states.coming_soon.title'),
    description: t('siteControl.states.coming_soon.description'),
    value: 'coming_soon',
  },
  {
    label: t('siteControl.states.maintenance.title'),
    description: t('siteControl.states.maintenance.description'),
    value: 'maintenance',
  },
])

const displayedError = computed(() => localError.value ?? props.errorMessage)

function buildPayload(): SaveSiteControlPayload | null {
  const translations: SiteControlTranslation[] = []

  for (const { code } of supportedLocales) {
    const message = drafts.value[code].trim()

    if (!message) {
      continue
    }

    if (message.length > MAX_SITE_RIBBON_MESSAGE_LENGTH) {
      localError.value = t('siteControl.form.messageTooLong', {
        locale: t(`locales.${code}`),
        max: MAX_SITE_RIBBON_MESSAGE_LENGTH,
      })

      return null
    }

    translations.push({ locale: code, message })
  }

  if (
    (ribbonEnabled.value || translations.length > 0) &&
    !translations.some((translation) => translation.locale === 'en')
  ) {
    localError.value = t('siteControl.form.englishRequired')

    return null
  }

  return {
    state: state.value,
    ribbonEnabled: ribbonEnabled.value,
    translations,
  }
}

function handleSubmit() {
  if (props.disabled || props.submitting) {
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
      <template #header>
        <h2 class="text-lg font-semibold">
          {{ t('siteControl.sections.state.title') }}
        </h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('siteControl.sections.state.description') }}
        </p>
      </template>

      <URadioGroup
        v-model="state"
        :items="stateItems"
        :disabled="disabled"
        name="site-state"
        data-testid="site-state-select"
      />
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center gap-2">
          <span
            class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-megaphone" class="size-4" />
          </span>
          <div>
            <h2 class="text-lg font-semibold">
              {{ t('siteControl.sections.ribbon.title') }}
            </h2>
          </div>
        </div>
        <p class="mt-2 text-sm leading-6 text-muted">
          {{ t('siteControl.sections.ribbon.description') }}
        </p>
      </template>

      <div class="space-y-5">
        <USwitch
          v-model="ribbonEnabled"
          :label="t('siteControl.fields.ribbonEnabled')"
          :description="t('siteControl.fields.ribbonEnabledHint')"
          :disabled="disabled"
          data-testid="site-ribbon-enabled"
        />

        <div class="grid gap-5">
          <UFormField
            v-for="{ code } in supportedLocales"
            :key="code"
            :label="
              t('siteControl.fields.ribbonMessageLabel', {
                locale: t(`locales.${code}`),
              })
            "
            :name="`${code}-ribbon-message`"
          >
            <UTextarea
              v-model="drafts[code]"
              :rows="2"
              :maxlength="MAX_SITE_RIBBON_MESSAGE_LENGTH"
              :placeholder="t('siteControl.fields.ribbonMessagePlaceholder')"
              :disabled="disabled"
              class="w-full"
              :data-testid="`site-ribbon-message-${code}`"
            />
          </UFormField>
        </div>

        <p class="text-xs leading-5 text-muted">
          {{
            t('siteControl.fields.ribbonHint', {
              max: MAX_SITE_RIBBON_MESSAGE_LENGTH,
            })
          }}
        </p>
      </div>
    </UCard>

    <div v-if="!disabled" class="flex flex-wrap gap-3">
      <UButton
        type="submit"
        icon="i-lucide-save"
        :loading="submitting"
        data-testid="save-site-control"
      >
        {{ t('siteControl.actions.save') }}
      </UButton>
    </div>
  </form>
</template>
