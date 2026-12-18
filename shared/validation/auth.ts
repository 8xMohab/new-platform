import { z } from 'zod'

export const requestOtpSchema = z.object({
  identifier: z.string().trim().min(1).max(320),
})

export const verifyOtpSchema = z.object({
  identifier: z.string().trim().min(1).max(320),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
})
