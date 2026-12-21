<script setup lang="ts">
import { sanitizeInternalRedirect } from '#shared/utils/navigation'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

interface OtpChallenge {
  channel: 'email' | 'phone'
  identifier: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { fetch: fetchSession, user } = useUserSession()

const step = ref<'identifier' | 'otp'>('identifier')
const identifier = ref('')
const code = ref('')
const challenge = ref<OtpChallenge | null>(null)
const resendRemaining = ref(0)
let resendTimer: ReturnType<typeof setInterval> | undefined
const submitting = ref(false)
const errorKey = ref<string | null>(null)
const infoKey = ref<string | null>(null)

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

onBeforeUnmount(stopResendTimer)

const errorMessage = computed(() =>
  errorKey.value ? t(`auth.errors.${errorKey.value}`) : null,
)

const infoMessage = computed(() =>
  infoKey.value ? t(`auth.info.${infoKey.value}`) : null,
)

const errorKeys: Record<string, string> = {
  AUTH_IDENTIFIER_INVALID: 'identifierInvalid',
  AUTH_ACCOUNT_NOT_FOUND: 'accountNotFound',
  AUTH_ACCOUNT_INACTIVE: 'accountInactive',
  AUTH_OTP_INVALID: 'otpInvalid',
  AUTH_OTP_EXPIRED: 'otpExpired',
  AUTH_OTP_ATTEMPTS_EXCEEDED: 'otpAttemptsExceeded',
  AUTH_OTP_RESEND_COOLDOWN: 'otpResendCooldown',
  AUTH_OTP_DELIVERY_FAILED: 'otpDeliveryFailed',
  RATE_LIMITED: 'rateLimited',
}

function resolveErrorKey(error: unknown): string {
  const response = error as {
    data?: { data?: { code?: string } }
  }
  const code = response.data?.data?.code

  return (code && errorKeys[code]) || 'generic'
}
function clearMessages() {
  errorKey.value = null
  infoKey.value = null
}

async function submitIdentifier() {
  if (submitting.value) {
    return
  }

  clearMessages()

  if (!identifier.value.trim()) {
    errorKey.value = 'identifierInvalid'
    return
  }

  submitting.value = true

  try {
    const response = await $fetch<OtpChallenge>('/api/auth/request-otp', {
      method: 'POST',
      body: { identifier: identifier.value },
    })

    challenge.value = response
    identifier.value = response.identifier
    code.value = ''
    step.value = 'otp'
    startResendCooldown(response.resendAfterSeconds)
  } catch (error) {
    errorKey.value = resolveErrorKey(error)
  } finally {
    submitting.value = false
  }
}

async function submitOtp() {
  if (submitting.value || !challenge.value) {
    return
  }

  clearMessages()

  if (!/^\d{6}$/.test(code.value.trim())) {
    errorKey.value = 'otpInvalid'
    return
  }

  submitting.value = true

  try {
    await $fetch('/api/auth/verify-otp', {
      method: 'POST',
      body: {
        identifier: challenge.value.identifier,
        code: code.value.trim(),
      },
    })

    await fetchSession()

    const redirect = sanitizeInternalRedirect(route.query.redirect)
    const fallback = user.value?.staff
      ? localePath('/admin')
      : localePath('/account')

    await navigateTo(redirect ?? fallback)
  } catch (error) {
    errorKey.value = resolveErrorKey(error)
  } finally {
    submitting.value = false
  }
}

async function resendOtp() {
  if (submitting.value || !challenge.value) {
    return
  }

  clearMessages()
  submitting.value = true

  try {
    const response = await $fetch<OtpChallenge>('/api/auth/request-otp', {
      method: 'POST',
      body: { identifier: challenge.value.identifier },
    })

    challenge.value = response
    code.value = ''
    infoKey.value = 'codeResent'
    startResendCooldown(response.resendAfterSeconds)
  } catch (error) {
    errorKey.value = resolveErrorKey(error)
  } finally {
    submitting.value = false
  }
}

function changeIdentifier() {
  step.value = 'identifier'
  challenge.value = null
  code.value = ''
  stopResendTimer()
  clearMessages()
}
</script>

<template>
  <UContainer class="w-full py-12">
    <UCard class="mx-auto max-w-md" :ui="{ body: 'sm:p-8' }">
      <div
        class="mb-6 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <UIcon
          :name="
            step === 'identifier' ? 'i-lucide-log-in' : 'i-lucide-key-round'
          "
          class="size-6"
        />
      </div>

      <template v-if="step === 'identifier'">
        <h1 class="text-2xl font-bold tracking-tight">
          {{ t('auth.identifier.title') }}
        </h1>

        <form class="mt-6 space-y-5" @submit.prevent="submitIdentifier">
          <UFormField :label="t('auth.identifier.label')">
            <UInput
              v-model="identifier"
              type="text"
              autocomplete="username"
              :placeholder="t('auth.identifier.placeholder')"
              class="w-full"
              size="lg"
              autofocus
            />
          </UFormField>

          <UAlert
            v-if="errorMessage"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="errorMessage"
          />

          <UButton
            type="submit"
            block
            size="lg"
            icon="i-lucide-send"
            :loading="submitting"
          >
            {{ t('auth.identifier.submit') }}
          </UButton>
        </form>
      </template>

      <template v-else>
        <h1 class="text-2xl font-bold tracking-tight">
          {{ t('auth.otp.title') }}
        </h1>
        <p class="mt-2 text-sm leading-6 text-muted">
          {{
            t('auth.otp.description', {
              identifier: challenge?.identifier ?? identifier,
            })
          }}
        </p>

        <form class="mt-6 space-y-5" @submit.prevent="submitOtp">
          <UFormField :label="t('auth.otp.label')">
            <UInput
              v-model="code"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]*"
              maxlength="6"
              dir="ltr"
              :placeholder="t('auth.otp.placeholder')"
              class="w-full text-center text-lg tracking-[0.4em]"
              size="lg"
              autofocus
            />
          </UFormField>

          <UAlert
            v-if="errorMessage"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="errorMessage"
          />

          <UAlert
            v-else-if="infoMessage"
            color="success"
            variant="soft"
            icon="i-lucide-circle-check"
            :description="infoMessage"
          />

          <UButton
            type="submit"
            block
            size="lg"
            icon="i-lucide-shield-check"
            :loading="submitting"
          >
            {{ t('auth.otp.submit') }}
          </UButton>
        </form>

        <div class="mt-4 flex flex-col gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            block
            :disabled="submitting || resendRemaining > 0"
            @click="resendOtp"
          >
            {{ t('auth.otp.resend') }}
          </UButton>
          <p v-if="resendRemaining > 0" class="text-center text-xs text-muted">
            {{
              t('auth.otp.resendIn', {
                seconds: resendRemaining,
              })
            }}
          </p>
          <UButton
            color="neutral"
            variant="link"
            block
            :disabled="submitting"
            @click="changeIdentifier"
          >
            {{ t('auth.otp.change') }}
          </UButton>
        </div>
      </template>

      <template #footer>
        <UButton
          :to="localePath('/')"
          color="neutral"
          variant="link"
          size="sm"
          icon="i-lucide-arrow-left"
        >
          {{ t('auth.backHome') }}
        </UButton>
      </template>
    </UCard>
  </UContainer>
</template>
