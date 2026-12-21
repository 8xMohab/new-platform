import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { localeSchema } from './locale'

export const MAX_REVIEW_CONTENT_LENGTH = 100_000
export const PUBLIC_REVIEWS_LIMIT = 100

const coverImageUrlSchema = z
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

export const reviewTranslationSchema = z.object({
  locale: localeSchema,
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(10_000),
  content: z.string().trim().min(1).max(MAX_REVIEW_CONTENT_LENGTH),
})

const reviewTranslationsSchema = z
  .array(reviewTranslationSchema)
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

const reviewIdListSchema = z.array(z.uuid()).max(100)

export const createReviewSchema = z.object({
  coverImageUrl: coverImageUrlSchema,
  coverMediaId: z.uuid().nullable().optional(),
  categoryIds: reviewIdListSchema.default([]),
  productIds: reviewIdListSchema.default([]),
  translations: reviewTranslationsSchema,
})

export const updateReviewSchema = createReviewSchema

export const adminReviewIdParamsSchema = z.object({
  id: z.uuid(),
})

export const reviewSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(200),
})

const optionalTrimmedQuery = (max: number) =>
  z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().max(max).optional(),
  )

export const listPublicReviewsQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
  search: optionalTrimmedQuery(200),
  category: optionalTrimmedQuery(200),
})
