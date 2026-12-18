import { z } from 'zod'

export const requestClaimOtpSchema = z.object({
  segmentId: z.uuid(),
  securityCode: z.string().max(256),
  phone: z.string().trim().min(1).max(32),
})

export const verifyClaimOtpSchema = z.object({
  phone: z.string().trim().min(1).max(32),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
})
