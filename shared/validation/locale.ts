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

export const localeQuerySchema = z.object({
  locale: localeSchema.default(fallbackLocale),
})
