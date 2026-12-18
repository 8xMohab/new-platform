import { defaultLocale, fallbackLocale } from '../shared/config/locales'

export default defineI18nConfig(() => ({
  legacy: false,
  locale: defaultLocale,
  fallbackLocale,
  datetimeFormats: {
    en: {
      short: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      },
      long: {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      },
    },
    ar: {
      short: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      },
      long: {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      },
    },
  },
  numberFormats: {
    en: {
      decimal: {
        style: 'decimal',
        maximumFractionDigits: 2,
      },
      currency: {
        style: 'currency',
        currency: 'SAR',
      },
    },
    ar: {
      decimal: {
        style: 'decimal',
        maximumFractionDigits: 2,
      },
      currency: {
        style: 'currency',
        currency: 'SAR',
      },
    },
  },
}))
