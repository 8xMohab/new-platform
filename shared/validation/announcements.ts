import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { sanitizeInternalRedirect } from '../utils/navigation'
import { localeSchema } from './locale'

export const MAX_ANNOUNCEMENT_TITLE_LENGTH = 200
export const MAX_ANNOUNCEMENT_DESCRIPTION_LENGTH = 2_000
export const MAX_ANNOUNCEMENT_CTA_LABEL_LENGTH = 100
export const MAX_ANNOUNCEMENT_CTA_URL_LENGTH = 2_048

export const announcementAudienceSchema = z.enum(['customers', 'staff', 'all'])

const ctaUrlSchema = z
  .string()
  .trim()
  .max(MAX_ANNOUNCEMENT_CTA_URL_LENGTH)
  .refine(
    (value) => {
      if (value.startsWith('/')) {
        return sanitizeInternalRedirect(value) !== null
      }

      try {
        const url = new URL(value)

        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Enter an internal path or an http(s) URL.' },
  )
  .nullable()
  .optional()

export const announcementTranslationSchema = z.object({
  locale: localeSchema,
  title: z.string().trim().min(1).max(MAX_ANNOUNCEMENT_TITLE_LENGTH),
  description: z
    .string()
    .trim()
    .min(1)
    .max(MAX_ANNOUNCEMENT_DESCRIPTION_LENGTH),
  ctaLabel: z
    .string()
    .trim()
    .max(MAX_ANNOUNCEMENT_CTA_LABEL_LENGTH)
    .default(''),
})

const announcementTranslationsSchema = z
  .array(announcementTranslationSchema)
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

export const createAnnouncementSchema = z.object({
  audience: announcementAudienceSchema,
  ctaUrl: ctaUrlSchema,
  translations: announcementTranslationsSchema,
})
