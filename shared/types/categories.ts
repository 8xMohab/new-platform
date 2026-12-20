import type { SupportedLocale } from '../config/locales'

/** Name and slug of a translated entity, in the locale that actually resolved. */
export interface PublicCategory {
  id: string
  name: string
  slug: string
  locale: SupportedLocale
}
