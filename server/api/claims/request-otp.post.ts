import { setResponseHeader } from 'h3'
import { requestClaimOtpSchema } from '#shared/validation/claims'
import { normalizeSaudiPhone } from '#shared/utils/auth'
import { assertClaimEligible } from '../../services/claims'
import { issueClaimOtp } from '../../services/auth-otp'
import { resolveVerificationProof } from '../../services/verification-proofs'
import { getRequestLocale } from '../../utils/request-locale'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, requestClaimOtpSchema.parse)
  const phone = normalizeSaudiPhone(body.phone)

  if (!phone) {
    throwApiError(400, 'CLAIMS_PHONE_INVALID')
  }

  const proof = await resolveVerificationProof(body.verificationToken)

  if (!proof) {
    throwApiError(400, 'CLAIMS_VERIFICATION_REQUIRED')
  }

  await assertClaimEligible({
    segmentId: proof.segmentId,
    unitNumber: proof.unitNumber,
    codeSlot: proof.codeSlot,
    phone,
  })

  let challenge: Awaited<ReturnType<typeof issueClaimOtp>>

  try {
    challenge = await issueClaimOtp(
      phone,
      {
        segmentId: proof.segmentId,
        unitNumber: proof.unitNumber,
        codeSlot: proof.codeSlot,
        verificationTokenHash: proof.tokenHash,
      },
      getRequestLocale(event),
    )
  } catch (error) {
    console.error('[auth] OTP email delivery failed:', error)
    throwApiError(503, 'AUTH_OTP_DELIVERY_FAILED')
  }

  if (challenge.status === 'cooldown') {
    setResponseHeader(event, 'Retry-After', challenge.retryAfterSeconds)
    throwApiError(429, 'AUTH_OTP_RESEND_COOLDOWN', {
      retryAfterSeconds: challenge.retryAfterSeconds,
    })
  }

  return {
    channel: 'phone',
    identifier: phone,
    expiresInSeconds: challenge.expiresInSeconds,
    resendAfterSeconds: challenge.resendAfterSeconds,
  }
})
