import { z } from 'zod'

/**
 * Technical upper bound so a mistyped quantity cannot create an unreasonable
 * number of segments in one request (at most 200 with the current segment size).
 */
export const MAX_BATCH_ITEM_QUANTITY = 10_000_000

export const createBatchSchema = z.object({
  label: z.string().trim().min(1).max(200),
  batchNumber: z.coerce.number().int().min(1).max(2_147_483_647),
})

export const batchIdParamsSchema = z.object({
  id: z.uuid(),
})

export const itemIdParamsSchema = z.object({
  id: z.uuid(),
})

export const segmentIdParamsSchema = z.object({
  id: z.uuid(),
})

export const addBatchItemSchema = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(MAX_BATCH_ITEM_QUANTITY),
  loyaltyProgram: z.boolean().default(false),
  loyaltyPointsPerToken: z.coerce.number().int().min(0).default(0),
  redundancyEnabled: z.boolean().default(true),
  redundancyPercentage: z.coerce.number().int().min(0).max(100).default(10),
})
