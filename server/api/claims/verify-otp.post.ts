import { rateLimitConfig } from '#shared/config/rate-limits'
import { verifyClaimOtpSchema } from '#shared/validation/claims'
import { normalizeSaudiPhone } from '#shared/utils/auth'
import { findAuthUserById } from '../../services/auth'
import { verifyClaimOtp } from '../../services/auth-otp'
import { claimProductUnit } from '../../services/claims'
import { throwApiError } from '../../utils/api-error'
import { assertRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, verifyClaimOtpSchema.parse)
  const phone = normalizeSaudiPhone(body.phone)

  if (!phone) {
    throwApiError(400, 'CLAIMS_PHONE_INVALID')
  }

  assertRateLimit(
    event,
    'claim-otp:verify:phone',
    rateLimitConfig.claimVerifyOtpPhone,
    phone,
  )

  const result = verifyClaimOtp(phone, body.code)

  if (result.status === 'expired') {
    throwApiError(400, 'AUTH_OTP_EXPIRED')
  }

  if (result.status === 'attempts_exceeded') {
    throwApiError(429, 'AUTH_OTP_ATTEMPTS_EXCEEDED')
  }

  if (result.status === 'invalid') {
    throwApiError(400, 'AUTH_OTP_INVALID')
  }

  const claimed = await claimProductUnit({
    segmentId: result.claim.segmentId,
    unitNumber: result.claim.unitNumber,
    codeSlot: result.claim.codeSlot,
    verificationTokenHash: result.claim.verificationTokenHash,
    phone,
  })
  const user = await findAuthUserById(claimed.customerId)

  if (!user) {
    throw new Error('The claimed customer account could not be loaded.')
  }

  if (user.status !== 'active') {
    throwApiError(403, 'AUTH_ACCOUNT_INACTIVE')
  }

  await setUserSession(event, { user })

  return {
    claim: claimed.claim,
    user,
  }
})
