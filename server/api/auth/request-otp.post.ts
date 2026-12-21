import { setResponseHeader } from 'h3'
import { requestOtpSchema } from '#shared/validation/auth'
import { parseLoginIdentifier } from '#shared/utils/auth'
import { findLoginUser } from '../../services/auth'
import { issueOtp } from '../../services/auth-otp'
import { getRequestLocale } from '../../utils/request-locale'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, requestOtpSchema.parse)
  const parsed = parseLoginIdentifier(body.identifier)

  if (!parsed) {
    throwApiError(400, 'AUTH_IDENTIFIER_INVALID')
  }

  const user = await findLoginUser(parsed.channel, parsed.identifier)

  if (!user) {
    throwApiError(404, 'AUTH_ACCOUNT_NOT_FOUND')
  }

  if (user.status !== 'active') {
    throwApiError(403, 'AUTH_ACCOUNT_INACTIVE')
  }

  let challenge: Awaited<ReturnType<typeof issueOtp>>

  try {
    challenge = await issueOtp(
      parsed.channel,
      parsed.identifier,
      user.id,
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
    channel: parsed.channel,
    identifier: parsed.identifier,
    expiresInSeconds: challenge.expiresInSeconds,
    resendAfterSeconds: challenge.resendAfterSeconds,
  }
})
