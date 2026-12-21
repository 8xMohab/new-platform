import { rateLimitConfig } from '#shared/config/rate-limits'
import { verifyOtpSchema } from '#shared/validation/auth'
import { parseLoginIdentifier } from '#shared/utils/auth'
import { findAuthUserById } from '../../services/auth'
import { verifyOtp } from '../../services/auth-otp'
import { throwApiError } from '../../utils/api-error'
import { assertRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, verifyOtpSchema.parse)
  const parsed = parseLoginIdentifier(body.identifier)

  if (!parsed) {
    throwApiError(400, 'AUTH_IDENTIFIER_INVALID')
  }

  assertRateLimit(
    event,
    'otp:verify:identifier',
    rateLimitConfig.authVerifyOtpIdentifier,
    `${parsed.channel}:${parsed.identifier}`,
  )

  const result = verifyOtp(parsed.channel, parsed.identifier, body.code)

  if (result.status === 'expired') {
    throwApiError(400, 'AUTH_OTP_EXPIRED')
  }

  if (result.status === 'attempts_exceeded') {
    throwApiError(429, 'AUTH_OTP_ATTEMPTS_EXCEEDED')
  }

  if (result.status === 'invalid') {
    throwApiError(400, 'AUTH_OTP_INVALID')
  }

  const user = await findAuthUserById(result.userId)

  if (!user) {
    throwApiError(404, 'AUTH_ACCOUNT_NOT_FOUND')
  }

  if (user.status !== 'active') {
    throwApiError(403, 'AUTH_ACCOUNT_INACTIVE')
  }

  await setUserSession(event, { user })

  return { user }
})
