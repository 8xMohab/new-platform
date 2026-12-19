import { z } from 'zod'
import { allPermissions, type Permission } from '../permissions'
import { isValidEmail, normalizeEmail } from '../utils/auth'

const permissionSchema = z.enum(allPermissions as [Permission, ...Permission[]])

const permissionsSchema = z
  .array(permissionSchema)
  .max(allPermissions.length)
  .superRefine((permissions, context) => {
    const seen = new Set<Permission>()

    for (const [index, permission] of permissions.entries()) {
      if (seen.has(permission)) {
        context.addIssue({
          code: 'custom',
          path: [index],
          message: 'Duplicate permission.',
        })
      }

      seen.add(permission)
    }
  })

const idParamsSchema = z.object({
  id: z.uuid(),
})

const emailSchema = z
  .string()
  .trim()
  .min(1)
  .max(320)
  .transform((value) => normalizeEmail(value))
  .refine((value) => isValidEmail(value), {
    message: 'Enter a valid email address.',
  })

const jobTitleSchema = z.string().trim().max(200).nullable().optional()

export const userStatusSchema = z.enum(['active', 'suspended', 'disabled'])

export const roleIdParamsSchema = idParamsSchema
export const userIdParamsSchema = idParamsSchema

export const createRoleSchema = z.object({
  label: z.string().trim().min(1).max(100),
  level: z.number().int().min(0).max(100_000),
  permissions: permissionsSchema.default([]),
})

export const updateRoleSchema = createRoleSchema

export const createUserSchema = z.object({
  email: emailSchema,
  fullName: z.string().trim().min(1).max(200),
  jobTitle: jobTitleSchema,
  roleId: z.uuid().nullable().optional(),
})

export const updateUserSchema = z.object({
  email: emailSchema.optional(),
  fullName: z.string().trim().min(1).max(200).optional(),
  jobTitle: jobTitleSchema,
  roleId: z.uuid().nullable().optional(),
  status: userStatusSchema.optional(),
})
