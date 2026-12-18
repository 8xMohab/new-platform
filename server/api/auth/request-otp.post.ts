import { requestOtpSchema } from '#shared/validation/auth'
import { parseLoginIdentifier } from '#shared/utils/auth'
import { findLoginUser } from '../../services/auth'
import { issueOtp } from '../../services/auth-otp'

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

  const challenge = issueOtp(parsed.channel, parsed.identifier, user.id)

  return {
    channel: parsed.channel,
    identifier: parsed.identifier,
    ...challenge,
  }
})
