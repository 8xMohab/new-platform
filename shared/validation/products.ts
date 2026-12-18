import { z } from 'zod'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '../config/locales'

const localeCodes = supportedLocales.map(({ code }) => code) as [
  SupportedLocale,
  ...SupportedLocale[],
]

export const localeSchema = z.enum(localeCodes)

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

export const localeQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
})
