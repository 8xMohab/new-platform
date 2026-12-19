import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'

interface LocalizedTranslation {
  locale: SupportedLocale
}

/**
 * Picks the translation for the active locale, falling back to the fallback
 * locale (English) and then to any available translation.
 */
export function pickTranslation<T extends LocalizedTranslation>(
  translations: readonly T[],
  activeLocale: string,
): T | undefined {
  return (
    translations.find((translation) => translation.locale === activeLocale) ??
    translations.find((translation) => translation.locale === fallbackLocale) ??
    translations[0]
  )
}
