import { setResponseHeader } from 'h3'
import { rateLimitConfig } from '#shared/config/rate-limits'
import { verifySecurityCodeBodySchema } from '#shared/validation/verification'
import { verifySecurityCode } from '../../services/verifications'
import {
  assertNotRateLimited,
  clearRateLimit,
  getClientIp,
  recordRateLimitHit,
} from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(
    event,
    verifySecurityCodeBodySchema.parse,
  )
  const segmentId = getRouterParam(event, 'segmentId') ?? ''
  const userAgent = getRequestHeader(event, 'user-agent')?.trim() || 'unknown'
  const userIp = getClientIp(event)
  const failedSegmentKey = `${userIp}:${segmentId}`

  assertNotRateLimited(
    event,
    'verify:failed:ip',
    rateLimitConfig.verifyFailedIp,
    userIp,
  )
  assertNotRateLimited(
    event,
    'verify:failed:segment',
    rateLimitConfig.verifyFailedSegment,
    failedSegmentKey,
  )

  const result = await verifySecurityCode({
    segmentId,
    securityCode: body.securityCode,
    userAgent,
    userIp,
  })

  if (result.success) {
    clearRateLimit('verify:failed:segment', failedSegmentKey)
  } else {
    recordRateLimitHit(
      'verify:failed:ip',
      rateLimitConfig.verifyFailedIp,
      userIp,
    )
    recordRateLimitHit(
      'verify:failed:segment',
      rateLimitConfig.verifyFailedSegment,
      failedSegmentKey,
    )
  }

  setResponseHeader(event, 'Cache-Control', 'no-store')

  return result
})
