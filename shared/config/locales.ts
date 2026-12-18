export const supportedLocales = [
  {
    code: 'en',
    language: 'en-US',
    name: 'English',
    dir: 'ltr',
    file: 'en.json',
  },
  {
    code: 'ar',
    language: 'ar-SA',
    name: 'العربية',
    dir: 'rtl',
    file: 'ar.json',
  },
] as const

export type SupportedLocale = (typeof supportedLocales)[number]['code']

export const defaultLocale = 'en' satisfies SupportedLocale
export const fallbackLocale = defaultLocale

export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return supportedLocales.some(
    (supportedLocale) => supportedLocale.code === locale,
  )
}
