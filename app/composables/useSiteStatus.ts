import type { PublicSiteStatus } from '#shared/types/site-control'

export function useSiteStatus() {
  const status = useState<PublicSiteStatus | null>('site-status', () => null)
  const loadedLocale = useState<string | null>('site-status-locale', () => null)
  const nuxtApp = useNuxtApp()
  const requestFetch = useRequestFetch()

  async function fetchSiteStatus(
    force = false,
    localeCode?: string,
  ): Promise<PublicSiteStatus | null> {
    const activeLocale = localeCode ?? String(nuxtApp.$i18n.locale.value)

    if (!force && status.value && loadedLocale.value === activeLocale) {
      return status.value
    }

    const data = await requestFetch<PublicSiteStatus>('/api/site/status', {
      query: { locale: activeLocale },
    })

    status.value = data
    loadedLocale.value = activeLocale

    return data
  }

  return {
    status,
    loadedLocale,
    fetchSiteStatus,
  }
}
