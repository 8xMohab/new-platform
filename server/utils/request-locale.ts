import type { H3Event } from 'h3'
import {
  defaultLocale,
  fallbackLocale,
  isSupportedLocale,
  type SupportedLocale,
} from '#shared/config/locales'

function localeFromAcceptLanguage(
  header: string | undefined,
): SupportedLocale | null {
  if (!header) {
    return null
  }

  const candidates = header
    .split(',')
    .map((part, index) => {
      const [rawTag, ...parameters] = part.trim().split(';')
      const qualityParameter = parameters
        .map((parameter) => parameter.trim())
        .find((parameter) => parameter.startsWith('q='))
      const quality = qualityParameter
        ? Number.parseFloat(qualityParameter.slice(2))
        : 1

      return {
        tag: rawTag?.trim().toLowerCase() ?? '',
        quality: Number.isFinite(quality) ? quality : 0,
        index,
      }
    })
    .filter(({ tag, quality }) => tag.length > 0 && quality > 0)
    .sort(
      (left, right) => right.quality - left.quality || left.index - right.index,
    )

  for (const { tag } of candidates) {
    const base = tag.split('-')[0] ?? ''

    if (isSupportedLocale(base)) {
      return base
    }
  }

  return null
}

/**
 * Resolves the active localized locale for server-rendered user content such
 * as OTP emails, matching the cookie and fallback rules used by the UI.
 */
export function getRequestLocale(event: H3Event): SupportedLocale {
  const cookieLocale = getCookie(event, 'i18n_redirected')

  if (cookieLocale && isSupportedLocale(cookieLocale)) {
    return cookieLocale
  }

  return (
    localeFromAcceptLanguage(getRequestHeader(event, 'accept-language')) ??
    (isSupportedLocale(fallbackLocale) ? fallbackLocale : defaultLocale)
  )
}
