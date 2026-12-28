import { z } from 'zod'
import { fallbackLocale } from '../config/locales'
import { localeSchema } from './locale'
import { paginationQuerySchema } from './pagination'

const optionalQueryString = (max: number) =>
  z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().max(max).optional(),
  )

const optionalUuidQuery = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.uuid().optional(),
)

const optionalBooleanQuery = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value
  }

  const normalized = value.trim().toLowerCase()

  if (normalized === '') return undefined
  if (normalized === 'true' || normalized === '1') return true
  if (normalized === 'false' || normalized === '0') return false

  return value
}, z.boolean().optional())

function isValidDateQuery(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  if (!match) {
    return false
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const optionalDateQuery = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z
    .string()
    .refine(isValidDateQuery, 'Expected a valid YYYY-MM-DD date.')
    .optional(),
)

function validateDateOrder(
  value: { from?: string; to?: string },
  context: z.RefinementCtx,
): void {
  if (value.from && value.to && value.from > value.to) {
    context.addIssue({
      code: 'custom',
      path: ['to'],
      message: 'The end date must be on or after the start date.',
    })
  }
}

const verificationFailureReasons = [
  'invalid_security_code',
  'invalid_segment',
  'invalidated_segment',
  'invalidated_unit',
] as const

const invalidationReasons = [
  'stolen',
  'excessive_scans',
  'suspected_counterfeit',
  'manual',
] as const

const optionalFailureReasonQuery = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.enum(verificationFailureReasons).optional(),
)

const optionalInvalidationReasonQuery = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.enum(invalidationReasons).optional(),
)

const verificationFilterShape = {
  locale: localeSchema.default(fallbackLocale),
  segmentId: optionalUuidQuery,
  productId: optionalUuidQuery,
  batchId: optionalUuidQuery,
  success: optionalBooleanQuery,
  failureReason: optionalFailureReasonQuery,
  from: optionalDateQuery,
  to: optionalDateQuery,
}

export const verificationListQuerySchema = paginationQuerySchema
  .extend(verificationFilterShape)
  .superRefine(validateDateOrder)

export const verificationExportQuerySchema = z
  .object({
    ...verificationFilterShape,
    scope: z.enum(['filtered', 'all']).default('filtered'),
  })
  .superRefine(validateDateOrder)

export const claimListQuerySchema = z
  .object({
    locale: localeSchema.default(fallbackLocale),
    segmentId: optionalUuidQuery,
    status: z.enum(['active', 'revoked']).optional(),
    productId: optionalUuidQuery,
    batchId: optionalUuidQuery,
    search: optionalQueryString(200),
    from: optionalDateQuery,
    to: optionalDateQuery,
    limit: z.coerce.number().int().min(1).max(200).default(100),
  })
  .superRefine(validateDateOrder)

export const invalidationListQuerySchema = z
  .object({
    locale: localeSchema.default(fallbackLocale),
    segmentId: optionalUuidQuery,
    productId: optionalUuidQuery,
    batchId: optionalUuidQuery,
    reason: optionalInvalidationReasonQuery,
    search: optionalQueryString(200),
    from: optionalDateQuery,
    to: optionalDateQuery,
    limit: z.coerce.number().int().min(1).max(200).default(100),
  })
  .superRefine(validateDateOrder)

export const adminClaimIdParamsSchema = z.object({
  id: z.uuid(),
})

export const adminInvalidationIdParamsSchema = z.object({
  id: z.uuid(),
})

export const createInvalidationSchema = z
  .object({
    /** Security code printed on the product; resolved to a unit by the server. */
    securityCode: z.string().trim().min(1).max(256).optional(),
    /** Legacy direct unit number input. */
    unitNumber: z.coerce.number().int().min(1).max(2_147_483_647).optional(),
    reason: z.enum(invalidationReasons),
    notes: z
      .string()
      .trim()
      .max(1_000)
      .optional()
      .transform((value) => (value ? value : null)),
  })
  .refine(
    (value) => Boolean(value.securityCode) || value.unitNumber !== undefined,
    {
      message: 'Provide a security code or unit number.',
      path: ['securityCode'],
    },
  )

export const MAX_BULK_OPERATION_LINES = 500
export const MAX_BULK_OPERATION_FILE_LENGTH = 100_000

export const bulkOperationContentSchema = z.object({
  content: z
    .string()
    .min(1)
    .max(MAX_BULK_OPERATION_FILE_LENGTH, 'Bulk operation file is too large.'),
})

export const replacementBatchIdParamsSchema = z.object({
  id: z.uuid(),
  batchId: z.uuid(),
})

export const replacementAssignmentParamsSchema = z.object({
  id: z.uuid(),
  assignmentId: z.uuid(),
})

export const revokeClaimSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => (value ? value : null)),
})

const replacementCodeInputSchema = z.object({
  securityCode: z.string().trim().min(1).max(256).optional(),
  unitNumber: z.coerce.number().int().min(1).max(2_147_483_647).optional(),
})

const requireCodeOrUnit = (value: {
  securityCode?: string
  unitNumber?: number
}) => Boolean(value.securityCode) || value.unitNumber !== undefined

export const replaceCodeSchema = replacementCodeInputSchema.refine(
  requireCodeOrUnit,
  {
    message: 'Provide a security code or unit number.',
    path: ['securityCode'],
  },
)

export type VerificationListQuery = z.infer<typeof verificationListQuerySchema>
export type VerificationExportQuery = z.infer<
  typeof verificationExportQuerySchema
>
export type ClaimListQuery = z.infer<typeof claimListQuerySchema>
export type InvalidationListQuery = z.infer<typeof invalidationListQuerySchema>
export type CreateInvalidationInput = z.infer<typeof createInvalidationSchema>
export type ReplaceCodeInput = z.infer<typeof replaceCodeSchema>
