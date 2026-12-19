import { requestClaimOtpSchema } from '#shared/validation/claims'
import { normalizeSaudiPhone } from '#shared/utils/auth'
import { assertClaimEligible } from '../../services/claims'
import { issueClaimOtp } from '../../services/auth-otp'
import { getRequestLocale } from '../../utils/request-locale'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, requestClaimOtpSchema.parse)
  const phone = normalizeSaudiPhone(body.phone)

  if (!phone) {
    throwApiError(400, 'CLAIMS_PHONE_INVALID')
  }

  await assertClaimEligible({
    segmentId: body.segmentId,
    securityCode: body.securityCode,
    phone,
  })

  let challenge: Awaited<ReturnType<typeof issueClaimOtp>>

  try {
    challenge = await issueClaimOtp(
      phone,
      {
        segmentId: body.segmentId,
        securityCode: body.securityCode,
      },
      getRequestLocale(event),
    )
  } catch (error) {
    console.error('[auth] OTP email delivery failed:', error)
    throwApiError(503, 'AUTH_OTP_DELIVERY_FAILED')
  }

  return {
    channel: 'phone',
    identifier: phone,
    ...challenge,
  }
})
