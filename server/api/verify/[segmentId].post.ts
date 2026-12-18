import { verifySecurityCodeBodySchema } from '#shared/validation/verification'
import { verifySecurityCode } from '../../services/verifications'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(
    event,
    verifySecurityCodeBodySchema.parse,
  )
  const segmentId = getRouterParam(event, 'segmentId') ?? ''
  const userAgent = getRequestHeader(event, 'user-agent')?.trim() || 'unknown'
  const userIp =
    getRequestIP(event, { xForwardedFor: true })?.trim() || 'unknown'

  return verifySecurityCode({
    segmentId,
    securityCode: body.securityCode,
    userAgent,
    userIp,
  })
})
