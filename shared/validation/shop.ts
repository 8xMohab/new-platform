import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { localeSchema } from './locale'

export const MAX_SHOP_ITEM_NAME_LENGTH = 200
export const MAX_SHOP_ITEM_DESCRIPTION_LENGTH = 10_000
export const MAX_SHOP_INSTRUCTIONS_LENGTH = 20_000
export const MAX_SHOP_ORDER_DESCRIPTION_LENGTH = 500
export const PUBLIC_SHOP_ITEMS_LIMIT = 200
export const MAX_SHOP_ITEM_EXPIRY_DAYS = 36_500

export const shopItemTypeSchema = z.enum([
  'coupon',
  'voucher',
  'gift_card',
  'physical_item',
  'other',
])

export const shopItemStatusSchema = z.enum([
  'active',
  'inactive',
  'discontinued',
])

export const shopOrderStatusSchema = z.enum([
  'pending',
  'completed',
  'cancelled',
  'refunded',
])

export const inventoryStatusSchema = z.enum([
  'available',
  'redeemed',
  'expired',
  'revoked',
])

export const loyaltyTransactionDirectionSchema = z.enum(['credit', 'debit'])

export const loyaltyTransactionTypeSchema = z.enum([
  'product_verification_earning',
  'shop_purchase',
  'shop_refund',
  'manual_adjustment',
  'claim_revocation',
  'claim_unrevocation',
])

const legacyImageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => {
      try {
        const url = new URL(value)

        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Enter a valid http(s) image URL.' },
  )
  .nullable()
  .optional()

export const shopItemTranslationSchema = z.object({
  locale: localeSchema,
  name: z.string().trim().min(1).max(MAX_SHOP_ITEM_NAME_LENGTH),
  description: z.string().trim().min(1).max(MAX_SHOP_ITEM_DESCRIPTION_LENGTH),
  redemptionInstructions: z
    .string()
    .trim()
    .max(MAX_SHOP_INSTRUCTIONS_LENGTH)
    .nullable()
    .optional(),
})

const shopItemTranslationsSchema = z
  .array(shopItemTranslationSchema)
  .min(1)
  .max(supportedLocales.length)
  .superRefine((translations, context) => {
    const seen = new Set<string>()

    for (const [index, translation] of translations.entries()) {
      if (seen.has(translation.locale)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'locale'],
          message: 'Duplicate locale.',
        })
      }

      seen.add(translation.locale)
    }
  })

export const createShopItemSchema = z
  .object({
    type: shopItemTypeSchema,
    price: z.number().int().min(0).max(1_000_000_000),
    stock: z.number().int().min(0).max(1_000_000_000).nullable().optional(),
    expiryEnabled: z.boolean().optional(),
    expiryDays: z
      .number()
      .int()
      .min(0)
      .max(MAX_SHOP_ITEM_EXPIRY_DAYS)
      .optional(),
    status: shopItemStatusSchema.optional(),
    imageMediaId: z.uuid().nullable().optional(),
    imageUrl: legacyImageUrlSchema,
    translations: shopItemTranslationsSchema,
  })
  .superRefine((value, context) => {
    if ((value.expiryEnabled ?? false) && (value.expiryDays ?? 0) < 1) {
      context.addIssue({
        code: 'custom',
        path: ['expiryDays'],
        message: 'Expiry duration must be at least one day when enabled.',
      })
    }
  })

export const updateShopItemSchema = createShopItemSchema

export const shopItemIdParamsSchema = z.object({
  id: z.uuid(),
})

export const inventoryIdParamsSchema = shopItemIdParamsSchema
export const shopOrderIdParamsSchema = shopItemIdParamsSchema

const optionalTrimmedQuery = (max: number) =>
  z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().max(max).optional(),
  )

export const listPublicShopItemsQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
})

export const publicShopItemQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
})

export const listAdminShopItemsQuerySchema = z.object({
  search: optionalTrimmedQuery(200),
  status: shopItemStatusSchema.optional(),
  type: shopItemTypeSchema.optional(),
})

export const listAdminShopOrdersQuerySchema = z.object({
  search: optionalTrimmedQuery(200),
  status: shopOrderStatusSchema.optional(),
})

export const listAdminInventoryQuerySchema = z.object({
  search: optionalTrimmedQuery(200),
  status: inventoryStatusSchema.optional(),
})

export const listAdminTransactionsQuerySchema = z.object({
  search: optionalTrimmedQuery(200),
  direction: loyaltyTransactionDirectionSchema.optional(),
  type: loyaltyTransactionTypeSchema.optional(),
  userId: z.uuid().optional(),
})

export const listAdminShopCustomersQuerySchema = z.object({
  search: optionalTrimmedQuery(200),
})

export const refundShopOrderSchema = z.object({
  description: z
    .string()
    .trim()
    .max(MAX_SHOP_ORDER_DESCRIPTION_LENGTH)
    .nullable()
    .optional(),
})

export const updateInventorySchema = z.object({
  status: inventoryStatusSchema.optional(),
  redemptionCode: z.string().trim().max(200).nullable().optional(),
  expiresAt: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(new Date(value).getTime()), {
      message: 'Enter a valid date.',
    })
    .nullable()
    .optional(),
})

export const manualLoyaltyAdjustmentSchema = z.object({
  userId: z.uuid(),
  direction: loyaltyTransactionDirectionSchema,
  points: z.number().int().positive().max(1_000_000_000),
  description: z.string().trim().min(1).max(MAX_SHOP_ORDER_DESCRIPTION_LENGTH),
})

export type ShopItemTranslationInput = z.infer<typeof shopItemTranslationSchema>
export type CreateShopItemInput = z.infer<typeof createShopItemSchema>
export type UpdateShopItemInput = z.infer<typeof updateShopItemSchema>
export type ListAdminShopItemsQuery = z.infer<
  typeof listAdminShopItemsQuerySchema
>
export type ListAdminShopOrdersQuery = z.infer<
  typeof listAdminShopOrdersQuerySchema
>
export type ListAdminInventoryQuery = z.infer<
  typeof listAdminInventoryQuerySchema
>
export type ListAdminTransactionsQuery = z.infer<
  typeof listAdminTransactionsQuerySchema
>
export type RefundShopOrderInput = z.infer<typeof refundShopOrderSchema>
export type UpdateInventoryInput = z.infer<typeof updateInventorySchema>
export type ManualLoyaltyAdjustmentInput = z.infer<
  typeof manualLoyaltyAdjustmentSchema
>
