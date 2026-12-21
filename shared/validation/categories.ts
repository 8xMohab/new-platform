import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { localeSchema } from './locale'

export const MAX_CATEGORY_DESCRIPTION_LENGTH = 10_000
export const PUBLIC_CATEGORY_PRODUCTS_LIMIT = 100

export const categoryTranslationSchema = z.object({
  locale: localeSchema,
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200),
  description: z
    .string()
    .trim()
    .max(MAX_CATEGORY_DESCRIPTION_LENGTH)
    .default(''),
})

const categoryTranslationsSchema = z
  .array(categoryTranslationSchema)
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

    if (
      !translations.some((translation) => translation.locale === fallbackLocale)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['translations'],
        message: 'An English translation is required.',
      })
    }
  })

const associationIdsSchema = z
  .array(z.uuid())
  .max(1000)
  .transform((ids) => [...new Set(ids)])

export const createCategorySchema = z.object({
  translations: categoryTranslationsSchema,
  productIds: associationIdsSchema.default([]),
  reviewIds: associationIdsSchema.default([]),
})

export const updateCategorySchema = createCategorySchema

export const categorySlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(200),
})

export const adminCategoryIdParamsSchema = z.object({
  id: z.uuid(),
})
