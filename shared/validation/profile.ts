import { z } from 'zod'
import type { LoginChannel } from '../types/auth'
import {
  isValidEmail,
  normalizeEmail,
  normalizeSaudiPhone,
} from '../utils/auth'

export const profileChannelSchema = z.enum(['email', 'phone'])

export const updateProfileSchema = z.object({
  fullName: z.string().trim().max(200).nullable().optional(),
  jobTitle: z.string().trim().max(200).nullable().optional(),
  avatarMediaId: z.uuid().nullable().optional(),
})

export const profileIdentifierSchema = z.object({
  channel: profileChannelSchema,
  identifier: z.string().trim().min(1).max(320),
})

export const verifyProfileIdentifierSchema = profileIdentifierSchema.extend({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
})

export function normalizeProfileIdentifier(
  channel: LoginChannel,
  value: string,
): string | null {
  if (channel === 'email') {
    const email = normalizeEmail(value)

    return isValidEmail(email) ? email : null
  }

  return normalizeSaudiPhone(value)
}

export type ProfileChannel = z.infer<typeof profileChannelSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type ProfileIdentifierInput = z.infer<typeof profileIdentifierSchema>
export type VerifyProfileIdentifierInput = z.infer<
  typeof verifyProfileIdentifierSchema
>
