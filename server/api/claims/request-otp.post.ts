import { requestClaimOtpSchema } from '#shared/validation/claims'
import { normalizeSaudiPhone } from '#shared/utils/auth'
import { assertClaimEligible } from '../../services/claims'
import { issueClaimOtp } from '../../services/auth-otp'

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

  const challenge = issueClaimOtp(phone, {
    segmentId: body.segmentId,
    securityCode: body.securityCode,
  })

  return {
    channel: 'phone',
    identifier: phone,
    ...challenge,
  }
})
