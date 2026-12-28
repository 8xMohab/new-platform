import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { localeSchema } from './locale'

export { localeSchema, localeQuerySchema } from './locale'

export const DEFAULT_PRODUCTS_PAGE_SIZE = 10
export const MAX_PRODUCTS_PAGE_SIZE = 50

export const listProductsQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PRODUCTS_PAGE_SIZE)
    .default(DEFAULT_PRODUCTS_PAGE_SIZE),
  cursor: z.string().min(1).max(1024).optional(),
})

export const productSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(200),
})

export const adminProductIdParamsSchema = z.object({
  id: z.uuid(),
})

export const MAX_PRODUCT_CONTENT_LENGTH = 100_000

export const adminProductTranslationSchema = z.object({
  locale: localeSchema,
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(10_000),
  content: z.string().max(MAX_PRODUCT_CONTENT_LENGTH).nullable().optional(),
})

export const updateAdminProductContentSchema = z.object({
  locale: localeSchema,
  content: z.string().max(MAX_PRODUCT_CONTENT_LENGTH),
})

const adminProductTranslationsSchema = z
  .array(adminProductTranslationSchema)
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

    if (!seen.has(fallbackLocale)) {
      context.addIssue({
        code: 'custom',
        path: ['translations'],
        message: 'An English translation is required.',
      })
    }
  })

const productCategoryIdsSchema = z
  .array(z.uuid())
  .max(1000)
  .transform((ids) => [...new Set(ids)])

const productFields = {
  sku: z.string().trim().min(1).max(200),
  brand: z.string().trim().min(1).max(200),
  translations: adminProductTranslationsSchema,
  imageMediaId: z.uuid().nullable().optional(),
  categoryIds: productCategoryIdsSchema.default([]),
}

export const createAdminProductSchema = z.object({
  ...productFields,
  status: z.boolean().default(true),
})

export const updateAdminProductSchema = z.object({
  ...productFields,
  status: z.boolean(),
})
