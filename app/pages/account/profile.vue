<script setup lang="ts">
import type { AuthUser } from '#shared/types/auth'
import type { MediaSelection } from '#shared/types/media'
import type { UserProfile } from '#shared/types/profile'

definePageMeta({
  middleware: 'auth',
})

type ContactChannel = 'email' | 'phone'
type IdentifierStep = 'request' | 'verify'

interface IdentifierChallenge {
  channel: ContactChannel
  identifier: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()
const { session } = useUserSession()

const pageRequest = useLazyFetch<UserProfile>('/api/profile')
const { data: profile, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !profile.value) {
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

const fullName = ref('')
const jobTitle = ref('')
const avatarSelection = ref<MediaSelection | null>(null)
const saving = ref(false)
const formError = ref<string | null>(null)

function syncProfileForm(value: UserProfile | null | undefined) {
  if (!value) {
    return
  }

  fullName.value = value.fullName ?? ''
  jobTitle.value = value.jobTitle ?? ''
  avatarSelection.value =
    value.avatarMediaId && value.avatarUrl
      ? {
          id: value.avatarMediaId,
          url: value.avatarUrl,
          alt: value.avatarAlt,
        }
      : null
}

watch(profile, syncProfileForm, { immediate: true })

async function refreshSession() {
  const result = await $fetch<{ user: AuthUser | null }>('/api/auth/me')

  if (!result?.user) {
    session.value = null
    return
  }

  const current = session.value
  session.value = current
    ? { ...current, user: result.user }
    : { user: result.user }
}

async function saveProfile() {
  if (saving.value || !profile.value) {
    return
  }

  saving.value = true
  formError.value = null

  const body: {
    fullName: string | null
    jobTitle?: string | null
    avatarMediaId?: string | null
  } = {
    fullName: fullName.value.trim() || null,
  }

  if (profile.value.staff) {
    body.jobTitle = jobTitle.value.trim() || null
    body.avatarMediaId = avatarSelection.value?.id ?? null
  }

  try {
    const updated = await $fetch<UserProfile>('/api/profile', {
      method: 'PUT',
      body,
    })

    profile.value = updated
    await refreshSession()
    toast.add({
      title: t('profile.messages.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    formError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

const contactItems = computed(() => {
  if (!profile.value) {
    return []
  }

  const items: {
    channel: ContactChannel
    value: string | null
  }[] = []

  if (profile.value.staff) {
    items.push({
      channel: 'email' as const,
      value: profile.value.email,
    })
  }

  items.push({
    channel: 'phone' as const,
    value: profile.value.phone,
  })

  return items
})

function contactLabel(channel: ContactChannel): string {
  return t(
    channel === 'email' ? 'profile.fields.email' : 'profile.fields.phone',
  )
}

function contactActionLabel(
  channel: ContactChannel,
  hasValue: boolean,
): string {
  if (channel === 'email') {
    return t(
      hasValue ? 'profile.actions.changeEmail' : 'profile.actions.addEmail',
    )
  }

  return t(
    hasValue ? 'profile.actions.changePhone' : 'profile.actions.addPhone',
  )
}

const identifierOpen = ref(false)
const identifierChannel = ref<ContactChannel>('email')
const identifierStep = ref<IdentifierStep>('request')
const identifierValue = ref('')
const pendingChallenge = ref<IdentifierChallenge | null>(null)
const otpCode = ref('')
const resendRemaining = ref(0)
const identifierSubmitting = ref(false)
const identifierError = ref<string | null>(null)
const identifierInfo = ref<string | null>(null)

let resendTimer: ReturnType<typeof setInterval> | undefined

function stopResendTimer() {
  if (resendTimer) {
    clearInterval(resendTimer)
    resendTimer = undefined
  }

  resendRemaining.value = 0
}

function startResendCooldown(seconds: number) {
  stopResendTimer()
  resendRemaining.value = Math.max(0, Math.floor(seconds))

  if (resendRemaining.value === 0) {
    return
  }

  resendTimer = setInterval(() => {
    resendRemaining.value = Math.max(0, resendRemaining.value - 1)

    if (resendRemaining.value === 0) {
      stopResendTimer()
    }
  }, 1000)
}

watch(identifierOpen, (open) => {
  if (!open) {
    stopResendTimer()
  }
})

onBeforeUnmount(stopResendTimer)

function openIdentifierDialog(channel: ContactChannel) {
  stopResendTimer()
  identifierChannel.value = channel
  identifierStep.value = 'request'
  identifierValue.value = ''
  pendingChallenge.value = null
  otpCode.value = ''
  identifierError.value = null
  identifierInfo.value = null
  identifierOpen.value = true
}

function closeIdentifierDialog() {
  identifierOpen.value = false
  stopResendTimer()
}

function changeIdentifier() {
  stopResendTimer()
  identifierStep.value = 'request'
  pendingChallenge.value = null
  otpCode.value = ''
  identifierError.value = null
  identifierInfo.value = null
}

const identifierDialogTitle = computed(() => {
  if (identifierStep.value === 'verify') {
    return t(
      identifierChannel.value === 'email'
        ? 'profile.dialogs.verifyEmailTitle'
        : 'profile.dialogs.verifyPhoneTitle',
    )
  }

  return t(
    identifierChannel.value === 'email'
      ? 'profile.dialogs.requestEmailTitle'
      : 'profile.dialogs.requestPhoneTitle',
  )
})

const identifierDialogDescription = computed(() => {
  if (identifierStep.value === 'verify') {
    return t(
      identifierChannel.value === 'email'
        ? 'profile.dialogs.verifyEmailDescription'
        : 'profile.dialogs.verifyPhoneDescription',
      {
        identifier: pendingChallenge.value?.identifier ?? identifierValue.value,
      },
    )
  }

  return t(
    identifierChannel.value === 'email'
      ? 'profile.dialogs.requestEmailDescription'
      : 'profile.dialogs.requestPhoneDescription',
  )
})

const identifierInputLabel = computed(() =>
  t(
    identifierChannel.value === 'email'
      ? 'profile.dialogs.newEmailLabel'
      : 'profile.dialogs.newPhoneLabel',
  ),
)

async function requestIdentifierCode(options: { resend?: boolean } = {}) {
  if (identifierSubmitting.value) {
    return
  }

  const identifier = options.resend
    ? (pendingChallenge.value?.identifier ?? '')
    : identifierValue.value.trim()

  if (!identifier) {
    identifierError.value = t('profile.errors.identifierInvalid')
    return
  }

  identifierSubmitting.value = true
  identifierError.value = null
  identifierInfo.value = null

  try {
    const response = await $fetch<IdentifierChallenge>(
      '/api/profile/identifier/request-otp',
      {
        method: 'POST',
        body: {
          channel: identifierChannel.value,
          identifier,
        },
      },
    )

    pendingChallenge.value = response
    identifierValue.value = response.identifier
    otpCode.value = ''
    identifierStep.value = 'verify'
    identifierInfo.value = t(
      options.resend
        ? 'profile.messages.codeResent'
        : 'profile.messages.codeSent',
    )
    startResendCooldown(response.resendAfterSeconds)
  } catch (error) {
    identifierError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    identifierSubmitting.value = false
  }
}

async function verifyIdentifierCode() {
  if (identifierSubmitting.value || !pendingChallenge.value) {
    return
  }

  const code = otpCode.value.trim()

  if (!/^\d{6}$/.test(code)) {
    identifierError.value = t('profile.errors.codeRequired')
    return
  }

  identifierSubmitting.value = true
  identifierError.value = null
  identifierInfo.value = null

  try {
    const channel = pendingChallenge.value.channel
    const updated = await $fetch<UserProfile>(
      '/api/profile/identifier/verify-otp',
      {
        method: 'POST',
        body: {
          channel,
          identifier: pendingChallenge.value.identifier,
          code,
        },
      },
    )

    profile.value = updated
    await refreshSession()
    closeIdentifierDialog()
    toast.add({
      title: t(
        channel === 'email'
          ? 'profile.messages.emailChanged'
          : 'profile.messages.phoneChanged',
      ),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    identifierError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    identifierSubmitting.value = false
  }
}

function submitIdentifierStep() {
  if (identifierStep.value === 'request') {
    void requestIdentifierCode()
    return
  }

  void verifyIdentifierCode()
}

useSeoMeta({
  title: () => t('profile.meta.title'),
  description: () => t('profile.meta.description'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !profile" variant="form" />
  <UContainer v-else-if="profile" class="py-12">
    <UButton
      :to="localePath('/account')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('profile.back') }}
    </UButton>

    <div class="mt-6">
      <p class="text-sm font-medium text-primary">{{ t('profile.eyebrow') }}</p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('profile.title') }}
      </h1>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('profile.description') }}
      </p>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <UBadge color="neutral" variant="subtle">
          {{
            t(
              profile.isRoot
                ? 'navigation.root'
                : profile.staff
                  ? 'navigation.staff'
                  : 'navigation.customer',
            )
          }}
        </UBadge>
        <UBadge v-if="profile.role" color="primary" variant="subtle">
          {{ profile.role.label }}
        </UBadge>
      </div>
    </div>

    <form class="mt-8 space-y-6" novalidate @submit.prevent="saveProfile">
      <UCard v-if="profile.staff">
        <h2 class="text-lg font-semibold">
          {{ t('profile.sections.picture.title') }}
        </h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('profile.sections.picture.description') }}
        </p>
        <div class="mt-5 max-w-md">
          <Suspense>
            <LazyMediaPicker
              v-model="avatarSelection"
              endpoint="/api/profile/media"
              self-service
              test-id="profile-avatar-picker"
            />
            <template #fallback>
              <div aria-busy="true">
                <USkeleton class="h-10 w-full rounded-md" />
                <p class="sr-only" role="status">{{ t('common.loading') }}</p>
              </div>
            </template>
          </Suspense>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('profile.sections.personal.title') }}
        </h2>
        <p class="mt-1 text-sm leading-6 text-muted">
          {{ t('profile.sections.personal.description') }}
        </p>

        <div class="mt-5 grid gap-5 sm:grid-cols-2">
          <UFormField :label="t('profile.fields.fullName')" name="fullName">
            <UInput
              v-model="fullName"
              class="w-full"
              :placeholder="t('profile.fields.fullNamePlaceholder')"
            />
          </UFormField>

          <UFormField
            v-if="profile.staff"
            :label="t('profile.fields.jobTitle')"
            name="jobTitle"
          >
            <UInput
              v-model="jobTitle"
              class="w-full"
              :placeholder="t('profile.fields.jobTitlePlaceholder')"
            />
          </UFormField>
        </div>

        <UAlert
          v-if="formError"
          class="mt-5"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="formError"
        />

        <div class="mt-5 flex justify-end">
          <UButton
            type="submit"
            icon="i-lucide-save"
            :loading="saving"
            data-testid="profile-save"
          >
            {{ t('profile.actions.save') }}
          </UButton>
        </div>
      </UCard>
    </form>

    <section class="mt-8">
      <h2 class="text-lg font-semibold">
        {{ t('profile.sections.contact.title') }}
      </h2>
      <p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
        {{
          t(
            profile.staff
              ? 'profile.sections.contact.description'
              : 'profile.sections.contact.descriptionPhoneOnly',
          )
        }}
      </p>

      <div class="mt-4 grid gap-4 md:grid-cols-2">
        <UCard v-for="item in contactItems" :key="item.channel">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-xs font-medium tracking-wide text-muted uppercase">
                {{ contactLabel(item.channel) }}
              </p>
              <p class="mt-2 break-all font-semibold" dir="ltr">
                {{ item.value ?? t('profile.fields.notSet') }}
              </p>
            </div>

            <UButton
              color="neutral"
              variant="soft"
              icon="i-lucide-pencil"
              :data-testid="`profile-change-${item.channel}`"
              @click="openIdentifierDialog(item.channel)"
            >
              {{ contactActionLabel(item.channel, Boolean(item.value)) }}
            </UButton>
          </div>
        </UCard>
      </div>
    </section>

    <UModal
      v-model:open="identifierOpen"
      :title="identifierDialogTitle"
      :description="identifierDialogDescription"
      :dismissible="!identifierSubmitting"
    >
      <template #body>
        <form
          class="space-y-4"
          novalidate
          @submit.prevent="submitIdentifierStep"
        >
          <UAlert
            v-if="identifierError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="identifierError"
          />
          <UAlert
            v-if="identifierInfo"
            color="info"
            variant="soft"
            icon="i-lucide-mail-check"
            :description="identifierInfo"
          />

          <template v-if="identifierStep === 'request'">
            <UFormField :label="identifierInputLabel" name="identifier">
              <UInput
                v-model="identifierValue"
                :type="identifierChannel === 'email' ? 'email' : 'tel'"
                :placeholder="
                  identifierChannel === 'email'
                    ? 'name@example.com'
                    : '+9665XXXXXXXX'
                "
                :autocomplete="identifierChannel === 'email' ? 'email' : 'tel'"
                dir="ltr"
                class="w-full"
                autofocus
                data-testid="profile-identifier-input"
              />
            </UFormField>
          </template>

          <template v-else>
            <div
              class="rounded-lg border border-default bg-elevated/40 px-3 py-2 text-sm font-medium"
              dir="ltr"
            >
              {{ pendingChallenge?.identifier }}
            </div>

            <UFormField :label="t('profile.dialogs.codeLabel')" name="code">
              <UInput
                v-model="otpCode"
                inputmode="numeric"
                maxlength="6"
                autocomplete="one-time-code"
                dir="ltr"
                class="w-full"
                :placeholder="t('profile.dialogs.codePlaceholder')"
                autofocus
                data-testid="profile-otp-input"
              />
            </UFormField>

            <div class="space-y-2">
              <UButton
                type="button"
                color="neutral"
                variant="ghost"
                block
                :disabled="identifierSubmitting || resendRemaining > 0"
                data-testid="profile-resend-code"
                @click="requestIdentifierCode({ resend: true })"
              >
                {{ t('profile.actions.resend') }}
              </UButton>
              <p
                v-if="resendRemaining > 0"
                class="text-center text-xs text-muted"
              >
                {{
                  t('profile.dialogs.resendIn', {
                    seconds: resendRemaining,
                  })
                }}
              </p>
              <UButton
                type="button"
                color="neutral"
                variant="link"
                block
                data-testid="profile-change-identifier"
                @click="changeIdentifier"
              >
                {{ t('profile.actions.changeIdentifier') }}
              </UButton>
            </div>
          </template>
        </form>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="identifierSubmitting"
            @click="closeIdentifierDialog"
          >
            {{ t('profile.actions.cancel') }}
          </UButton>
          <UButton
            :loading="identifierSubmitting"
            :icon="
              identifierStep === 'request'
                ? 'i-lucide-mail'
                : 'i-lucide-shield-check'
            "
            data-testid="profile-identifier-submit"
            @click="submitIdentifierStep"
          >
            {{
              t(
                identifierStep === 'request'
                  ? 'profile.actions.sendCode'
                  : 'profile.actions.verify',
              )
            }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
