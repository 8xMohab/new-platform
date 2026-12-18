import { z } from 'zod'
import { fallbackLocale } from '../config/locales'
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
