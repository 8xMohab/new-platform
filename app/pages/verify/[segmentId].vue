<script setup lang="ts">
type VerificationFailureReason =
  | 'invalid_security_code'
  | 'invalid_segment'
  | 'invalidated_segment'
  | 'invalidated_unit'

interface VerificationProductInfo {
  segmentId: string
  active: boolean
  loyaltyProgram: boolean
  contentHtml: string | null
  product: {
    id: string
    brand: string
    name: string | null
    locale: 'en' | 'ar' | null
  }
}

interface VerificationResponse {
  success: boolean
  failureReason: VerificationFailureReason | null
  claimed?: boolean
  scanCount?: number
  scanDates?: string[]
}

interface ClaimVerificationResponse {
  claim: {
    id: string
    pointsAwarded: number
    claimedAt: string
  }
}

interface ClaimOtpChallenge {
  channel: 'phone'
  identifier: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

const route = useRoute()
const { t, locale, localeProperties, d, n } = useI18n()
const localePath = useLocalePath()
const { fetch: fetchSession } = useUserSession()
const getErrorMessage = useApiError()
const toast = useToast()

const segmentId = computed(() => String(route.params.segmentId ?? ''))

const pageRequest = useLazyFetch<VerificationProductInfo>(
  () => `/api/verify/${encodeURIComponent(segmentId.value)}`,
  { query: { locale } },
)
const { data: info, error: infoError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (infoError.value || !info.value) {
    throw createError({
      statusCode: infoError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  infoError,
  (error) => {
    if (error) {
      throw createError({
        statusCode: error.statusCode ?? 500,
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

const productName = computed(
  () => info.value?.product.name ?? info.value?.product.brand ?? '',
)

const productContentHtml = computed(() => info.value?.contentHtml ?? null)

const securityCode = ref('')
const securityCodeInput = computed({
  get: () => securityCode.value,
  set: (value: string) => {
    securityCode.value = value.toUpperCase()
  },
})
const verificationSubmitting = ref(false)
const verificationResult = ref<VerificationResponse | null>(null)
const verificationError = ref<string | null>(null)
const verifiedCode = ref('')

const isVerified = computed(() => verificationResult.value?.success === true)
const isClaimed = computed(() => verificationResult.value?.claimed === true)
const scanCount = computed(() => verificationResult.value?.scanCount ?? 0)
const scanDates = computed(() => verificationResult.value?.scanDates ?? [])

const scanAlert = computed<{
  color: 'success' | 'warning' | 'error'
  icon: string
  title: string
  description: string
}>(() => {
  const count = n(scanCount.value)

  if (scanCount.value > 50) {
    return {
      color: 'error',
      icon: 'i-lucide-shield-alert',
      title: t('verify.result.scanAlert.highTitle'),
      description: t('verify.result.scanAlert.highDescription', { count }),
    }
  }

  if (scanCount.value > 10) {
    return {
      color: 'warning',
      icon: 'i-lucide-triangle-alert',
      title: t('verify.result.scanAlert.warningTitle'),
      description: t('verify.result.scanAlert.warningDescription', { count }),
    }
  }

  return {
    color: 'success',
    icon: 'i-lucide-circle-check',
    title: t('verify.result.successTitle'),
    description: t('verify.result.successDescription'),
  }
})

function getApiErrorCode(error: unknown): string | undefined {
  const candidate = error as {
    data?: { data?: { code?: string } }
  } | null

  return candidate?.data?.data?.code
}

function markUnitClaimed() {
  if (!verificationResult.value) {
    return
  }

  verificationResult.value = {
    ...verificationResult.value,
    claimed: true,
  }
  resetClaim()
}

const verificationFailureMessage = computed(() => {
  const reason = verificationResult.value?.failureReason

  if (!reason) {
    return null
  }

  return t(`verify.result.failure.${reason}`)
})

const claimStep = ref<'phone' | 'otp'>('phone')
const claimPhone = ref('')
const claimCode = ref('')
const challenge = ref<ClaimOtpChallenge | null>(null)
const claimResendRemaining = ref(0)
let claimResendTimer: ReturnType<typeof setInterval> | undefined
const claimSubmitting = ref(false)
const claimError = ref<string | null>(null)
const claimInfo = ref<string | null>(null)

function clearClaimMessages() {
  claimError.value = null
  claimInfo.value = null
}

function stopClaimResendTimer() {
  if (claimResendTimer) {
    clearInterval(claimResendTimer)
    claimResendTimer = undefined
  }

  claimResendRemaining.value = 0
}

function startClaimResendCooldown(seconds: number) {
  stopClaimResendTimer()
  claimResendRemaining.value = Math.max(0, Math.floor(seconds))

  if (claimResendRemaining.value === 0) {
    return
  }

  claimResendTimer = setInterval(() => {
    claimResendRemaining.value = Math.max(0, claimResendRemaining.value - 1)

    if (claimResendRemaining.value === 0) {
      stopClaimResendTimer()
    }
  }, 1000)
}

onBeforeUnmount(stopClaimResendTimer)

function resetClaim() {
  claimStep.value = 'phone'
  claimPhone.value = ''
  claimCode.value = ''
  challenge.value = null
  stopClaimResendTimer()
  clearClaimMessages()
}

function resetVerification() {
  securityCode.value = ''
  verificationResult.value = null
  verificationError.value = null
  verifiedCode.value = ''
  resetClaim()
}

watch(segmentId, () => {
  resetVerification()
})

async function submitVerification() {
  if (verificationSubmitting.value) {
    return
  }

  verificationError.value = null

  const code = securityCode.value.trim().toUpperCase()

  if (!code) {
    verificationError.value = t('verify.form.empty')
    return
  }

  verificationSubmitting.value = true
  verificationResult.value = null

  try {
    const response = await $fetch<VerificationResponse>(
      `/api/verify/${encodeURIComponent(segmentId.value)}`,
      {
        method: 'POST',
        body: { securityCode: code },
      },
    )

    verificationResult.value = response

    if (response.success) {
      securityCode.value = code
      verifiedCode.value = code
      resetClaim()
    }
  } catch (error) {
    verificationError.value = getErrorMessage(error, 'errors.generic')
  } finally {
    verificationSubmitting.value = false
  }
}

async function requestClaimOtp() {
  if (claimSubmitting.value) {
    return
  }

  clearClaimMessages()

  const phone = claimPhone.value.trim()

  if (!phone) {
    claimError.value = t('claims.errors.phoneInvalid')
    return
  }

  claimSubmitting.value = true

  try {
    const response = await $fetch<ClaimOtpChallenge>(
      '/api/claims/request-otp',
      {
        method: 'POST',
        body: {
          segmentId: segmentId.value,
          securityCode: verifiedCode.value,
          phone,
        },
      },
    )

    challenge.value = response
    claimPhone.value = response.identifier
    claimCode.value = ''
    claimStep.value = 'otp'
    startClaimResendCooldown(response.resendAfterSeconds)
  } catch (error) {
    if (getApiErrorCode(error) === 'CLAIMS_ALREADY_CLAIMED') {
      markUnitClaimed()

      return
    }

    claimError.value = getErrorMessage(error, 'errors.generic')
  } finally {
    claimSubmitting.value = false
  }
}

async function resendClaimOtp() {
  if (claimSubmitting.value || !challenge.value) {
    return
  }

  clearClaimMessages()
  claimSubmitting.value = true

  try {
    const response = await $fetch<ClaimOtpChallenge>(
      '/api/claims/request-otp',
      {
        method: 'POST',
        body: {
          segmentId: segmentId.value,
          securityCode: verifiedCode.value,
          phone: challenge.value.identifier,
        },
      },
    )

    challenge.value = response
    claimCode.value = ''
    claimInfo.value = t('verify.claim.info.codeResent')
    startClaimResendCooldown(response.resendAfterSeconds)
  } catch (error) {
    claimError.value = getErrorMessage(error, 'errors.generic')
  } finally {
    claimSubmitting.value = false
  }
}

async function submitClaimOtp() {
  if (claimSubmitting.value || !challenge.value) {
    return
  }

  clearClaimMessages()

  const code = claimCode.value.trim()

  if (!/^\d{6}$/.test(code)) {
    claimError.value = t('auth.errors.otpInvalid')
    return
  }

  claimSubmitting.value = true

  try {
    const response = await $fetch<ClaimVerificationResponse>(
      '/api/claims/verify-otp',
      {
        method: 'POST',
        body: {
          phone: challenge.value.identifier,
          code,
        },
      },
    )

    await fetchSession()

    const pointsAwarded = response.claim.pointsAwarded

    toast.add({
      title: t('verify.claim.successTitle'),
      description:
        pointsAwarded > 0
          ? t('verify.claim.successDescription', {
              points: n(pointsAwarded),
            })
          : t('verify.claim.successNoPoints'),
      color: 'success',
      icon: 'i-lucide-party-popper',
    })

    await navigateTo(localePath('/account'))
  } catch (error) {
    if (getApiErrorCode(error) === 'CLAIMS_ALREADY_CLAIMED') {
      markUnitClaimed()

      return
    }

    claimError.value = getErrorMessage(error, 'errors.generic')
  } finally {
    claimSubmitting.value = false
  }
}

function changeClaimPhone() {
  claimStep.value = 'phone'
  challenge.value = null
  claimCode.value = ''
  stopClaimResendTimer()
  clearClaimMessages()
}

useSeoMeta({
  title: () => info.value?.product.name ?? t('verify.meta.title'),
  description: () => t('verify.meta.description'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !info" variant="detail" />
  <UContainer v-else-if="info" class="py-12 sm:py-16">
    <UButton
      :to="localePath('/products')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('verify.backProducts') }}
    </UButton>

    <div class="mt-6 grid gap-8 lg:grid-cols-2 lg:items-start">
      <UCard>
        <ProductImage :alt="productName" />
        <p class="mt-5 text-sm font-medium text-primary">
          {{ info.product.brand }}
        </p>
        <h1 class="mt-1 text-2xl font-bold tracking-tight text-balance">
          {{ productName }}
        </h1>

        <p
          v-if="info.product.locale && info.product.locale !== locale"
          class="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"
        >
          <UIcon name="i-lucide-languages" class="mt-1 size-4 shrink-0" />
          <span>{{
            t('verify.fallbackNotice', {
              locale: t(`locales.${info.product.locale}`),
            })
          }}</span>
        </p>
      </UCard>

      <UCard :ui="{ body: 'sm:p-8' }">
        <template v-if="!info.active">
          <UAlert
            color="warning"
            variant="soft"
            icon="i-lucide-shield-off"
            :title="t('verify.inactive.title')"
            :description="t('verify.inactive.description')"
          />
        </template>

        <template v-else-if="isVerified">
          <UAlert
            :color="scanAlert.color"
            variant="soft"
            :icon="scanAlert.icon"
            :title="scanAlert.title"
            :description="scanAlert.description"
          />

          <section class="mt-6 rounded-lg border border-default p-4 sm:p-5">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-history" class="size-4 text-primary" />
              <h2 class="text-sm font-semibold">
                {{ t('verify.result.scanHistoryTitle') }}
              </h2>
            </div>
            <p class="mt-2 text-sm text-muted">
              {{
                t('verify.result.scanCount', {
                  count: n(scanCount),
                })
              }}
            </p>
            <div v-if="scanDates.length" class="mt-4">
              <p class="text-xs font-medium tracking-wide text-muted uppercase">
                {{ t('verify.result.scanDates') }}
              </p>
              <ul class="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
                <li
                  v-for="(date, index) in scanDates"
                  :key="`${date}-${index}`"
                  class="flex items-center gap-2 text-sm"
                >
                  <UIcon
                    name="i-lucide-calendar"
                    class="size-4 shrink-0 text-muted"
                  />
                  <time :datetime="date">{{ d(new Date(date), 'long') }}</time>
                </li>
              </ul>
            </div>
          </section>

          <section
            v-if="info.loyaltyProgram && !isClaimed"
            class="mt-8 border-t border-default pt-8"
          >
            <h2 class="text-2xl font-semibold tracking-tight">
              {{ t('verify.claim.title') }}
            </h2>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ t('verify.claim.description') }}
            </p>

            <template v-if="claimStep === 'phone'">
              <form class="mt-6 space-y-5" @submit.prevent="requestClaimOtp">
                <UFormField
                  :label="t('verify.claim.phone.label')"
                  :hint="t('verify.claim.phone.hint')"
                >
                  <UInput
                    v-model="claimPhone"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    dir="ltr"
                    :placeholder="t('verify.claim.phone.placeholder')"
                    class="w-full"
                    size="lg"
                  />
                </UFormField>

                <UAlert
                  v-if="claimError"
                  color="error"
                  variant="soft"
                  icon="i-lucide-circle-alert"
                  :description="claimError"
                />

                <UButton
                  type="submit"
                  block
                  size="lg"
                  icon="i-lucide-send"
                  :loading="claimSubmitting"
                >
                  {{ t('verify.claim.phone.submit') }}
                </UButton>
              </form>
            </template>

            <template v-else>
              <h3 class="mt-6 text-lg font-semibold">
                {{ t('verify.claim.otp.title') }}
              </h3>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{
                  t('verify.claim.otp.description', {
                    identifier: challenge?.identifier ?? claimPhone,
                  })
                }}
              </p>

              <form class="mt-6 space-y-5" @submit.prevent="submitClaimOtp">
                <UFormField :label="t('verify.claim.otp.label')">
                  <UInput
                    v-model="claimCode"
                    type="text"
                    inputmode="numeric"
                    autocomplete="one-time-code"
                    pattern="[0-9]*"
                    maxlength="6"
                    dir="ltr"
                    :placeholder="t('verify.claim.otp.placeholder')"
                    class="w-full text-center text-lg tracking-[0.4em]"
                    size="lg"
                    autofocus
                  />
                </UFormField>

                <UAlert
                  v-if="claimError"
                  color="error"
                  variant="soft"
                  icon="i-lucide-circle-alert"
                  :description="claimError"
                />

                <UAlert
                  v-else-if="claimInfo"
                  color="success"
                  variant="soft"
                  icon="i-lucide-circle-check"
                  :description="claimInfo"
                />

                <UButton
                  type="submit"
                  block
                  size="lg"
                  icon="i-lucide-shield-check"
                  :loading="claimSubmitting"
                >
                  {{ t('verify.claim.otp.submit') }}
                </UButton>
              </form>

              <div class="mt-4 flex flex-col gap-2">
                <UButton
                  color="neutral"
                  variant="ghost"
                  block
                  :disabled="claimSubmitting || claimResendRemaining > 0"
                  @click="resendClaimOtp"
                >
                  {{ t('verify.claim.otp.resend') }}
                </UButton>
                <p
                  v-if="claimResendRemaining > 0"
                  class="text-center text-xs text-muted"
                >
                  {{
                    t('verify.claim.otp.resendIn', {
                      seconds: claimResendRemaining,
                    })
                  }}
                </p>
                <UButton
                  color="neutral"
                  variant="link"
                  block
                  :disabled="claimSubmitting"
                  @click="changeClaimPhone"
                >
                  {{ t('verify.claim.otp.change') }}
                </UButton>
              </div>

              <p class="mt-4 text-center text-xs text-muted">
                {{ t('verify.claim.otp.devHint') }}
              </p>
            </template>
          </section>

          <div class="mt-6 border-t border-default pt-4">
            <UButton
              color="neutral"
              variant="link"
              class="px-0"
              :disabled="claimSubmitting"
              @click="resetVerification"
            >
              {{ t('verify.result.verifyAnother') }}
            </UButton>
          </div>
        </template>

        <template v-else>
          <div
            class="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <UIcon name="i-lucide-scan-line" class="size-6" />
          </div>
          <h2 class="text-2xl font-semibold tracking-tight">
            {{ t('verify.form.title') }}
          </h2>
          <p class="mt-2 text-sm leading-6 text-muted">
            {{ t('verify.form.description') }}
          </p>

          <UAlert
            v-if="verificationFailureMessage"
            class="mt-6"
            color="error"
            variant="soft"
            icon="i-lucide-circle-x"
            :title="t('verify.result.failureTitle')"
            :description="verificationFailureMessage"
          />

          <form class="mt-6 space-y-5" @submit.prevent="submitVerification">
            <UFormField
              :label="t('verify.form.label')"
              :hint="t('verify.form.hint')"
            >
              <UInput
                v-model="securityCodeInput"
                type="text"
                maxlength="6"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                dir="ltr"
                :placeholder="t('verify.form.placeholder')"
                class="w-full text-center text-lg tracking-[0.4em] uppercase"
                size="lg"
                autofocus
              />
            </UFormField>

            <UAlert
              v-if="verificationError"
              color="error"
              variant="soft"
              icon="i-lucide-circle-alert"
              :description="verificationError"
            />

            <UButton
              type="submit"
              block
              size="lg"
              icon="i-lucide-shield-check"
              :loading="verificationSubmitting"
            >
              {{ t('verify.form.submit') }}
            </UButton>
          </form>
        </template>
      </UCard>
    </div>

    <section
      v-if="productContentHtml"
      class="mt-12 max-w-3xl border-t border-default pt-10"
      aria-labelledby="verify-product-content-heading"
    >
      <h2 id="verify-product-content-heading" class="text-2xl font-semibold">
        {{ t('products.detail.content.title') }}
      </h2>
      <!-- eslint-disable vue/no-v-html -- rendered server-side from Markdown with raw HTML disabled -->
      <div class="editorial-prose mt-6" v-html="productContentHtml" />
      <!-- eslint-enable vue/no-v-html -->
    </section>
  </UContainer>
</template>
