import { z } from 'zod'

/**
 * The body itself must contain a string; malformed codes are still recorded as
 * failed verification attempts by the service rather than rejected as 400s.
 */
export const verifySecurityCodeBodySchema = z.object({
  securityCode: z.string().max(256),
})

export const verificationSegmentParamsSchema = z.object({
  segmentId: z.uuid(),
})
