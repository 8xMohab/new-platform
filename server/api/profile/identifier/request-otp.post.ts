import { setResponseHeader } from 'h3'
import { rateLimitConfig } from '#shared/config/rate-limits'
import { profileIdentifierSchema } from '#shared/validation/profile'
import { issueProfileIdentifierOtp } from '../../../services/auth-otp'
import { prepareProfileIdentifierChange } from '../../../services/profile'
import { assertRateLimit } from '../../../utils/rate-limit'
import { getRequestLocale } from '../../../utils/request-locale'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)

  assertRateLimit(
    event,
    'profile-otp:request:ip',
    rateLimitConfig.profileRequestOtpIp,
  )

  const body = await readValidatedBody(event, profileIdentifierSchema.parse)
  const identifier = await prepareProfileIdentifierChange(
    actor,
    body.channel,
    body.identifier,
  )

  let challenge: Awaited<ReturnType<typeof issueProfileIdentifierOtp>>

  try {
    challenge = await issueProfileIdentifierOtp(
      body.channel,
      identifier,
      actor.id,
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
    channel: body.channel,
    identifier,
    expiresInSeconds: challenge.expiresInSeconds,
    resendAfterSeconds: challenge.resendAfterSeconds,
  }
})
