import { z } from 'zod'
import { fallbackLocale, supportedLocales } from '../config/locales'
import { localeSchema } from './locale'

export const MAX_SITE_RIBBON_MESSAGE_LENGTH = 500

export const siteStateSchema = z.enum(['live', 'coming_soon', 'maintenance'])

export const siteControlTranslationSchema = z.object({
  locale: localeSchema,
  message: z.string().trim().min(1).max(MAX_SITE_RIBBON_MESSAGE_LENGTH),
})

const siteControlTranslationsSchema = z
  .array(siteControlTranslationSchema)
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

export const updateSiteControlSchema = z
  .object({
    state: siteStateSchema,
    ribbonEnabled: z.boolean(),
    translations: siteControlTranslationsSchema,
  })
  .superRefine((value, context) => {
    if (
      (value.ribbonEnabled || value.translations.length > 0) &&
      !value.translations.some(
        (translation) => translation.locale === fallbackLocale,
      )
    ) {
      context.addIssue({
        code: 'custom',
        path: ['translations'],
        message: 'An English ribbon message is required.',
      })
    }
  })
