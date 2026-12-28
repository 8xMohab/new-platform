import { rateLimitConfig } from '#shared/config/rate-limits'
import {
  normalizeProfileIdentifier,
  verifyProfileIdentifierSchema,
} from '#shared/validation/profile'
import { verifyProfileIdentifierOtp } from '../../../services/auth-otp'
import { applyProfileIdentifierChange } from '../../../services/profile'
import { assertRateLimit } from '../../../utils/rate-limit'
import { refreshSessionUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)

  assertRateLimit(
    event,
    'profile-otp:verify:ip',
    rateLimitConfig.profileVerifyOtpIp,
  )

  const body = await readValidatedBody(
    event,
    verifyProfileIdentifierSchema.parse,
  )

  if (body.channel === 'email' && !actor.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const identifier = normalizeProfileIdentifier(body.channel, body.identifier)

  if (!identifier) {
    throwApiError(400, 'PROFILE_IDENTIFIER_INVALID')
  }

  assertRateLimit(
    event,
    'profile-otp:verify:identifier',
    rateLimitConfig.profileVerifyOtpIdentifier,
    `${body.channel}:${identifier}`,
  )

  const result = verifyProfileIdentifierOtp(
    body.channel,
    identifier,
    body.code,
    actor.id,
  )

  if (result.status === 'expired') {
    throwApiError(400, 'AUTH_OTP_EXPIRED')
  }

  if (result.status === 'attempts_exceeded') {
    throwApiError(429, 'AUTH_OTP_ATTEMPTS_EXCEEDED')
  }

  if (result.status === 'invalid') {
    throwApiError(400, 'AUTH_OTP_INVALID')
  }

  const profile = await applyProfileIdentifierChange(
    actor.id,
    body.channel,
    identifier,
    actor,
  )

  await refreshSessionUser(event, actor.id)

  return profile
})
