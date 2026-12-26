import { defaultLocale, supportedLocales } from '#shared/config/locales'

function resolveRouteLocale(path: string): string {
  const prefixed = supportedLocales.find(
    ({ code }) =>
      code !== defaultLocale &&
      (path === `/${code}` || path.startsWith(`/${code}/`)),
  )

  return prefixed?.code ?? defaultLocale
}

function stripLocalePrefix(path: string, localeCode: string): string {
  if (localeCode === defaultLocale) {
    return path
  }

  const prefix = `/${localeCode}`

  return path === prefix ? '/' : path.slice(prefix.length) || '/'
}

function localizedPath(path: string, localeCode: string): string {
  if (localeCode === defaultLocale) {
    return path
  }

  return path === '/' ? `/${localeCode}` : `/${localeCode}${path}`
}

export default defineNuxtRouteMiddleware(async (to) => {
  const { fetchSiteStatus, status } = useSiteStatus()
  const { user, ready, fetch: fetchSession } = useUserSession()
  const routeLocale = resolveRouteLocale(to.path)

  try {
    await fetchSiteStatus(true, routeLocale)
  } catch {
    // If site status cannot be loaded, do not take the public site offline.
    return
  }

  const state = status.value?.state

  if (!state) {
    return
  }

  const path = stripLocalePrefix(to.path, routeLocale)
  const isAdmin = path === '/admin' || path.startsWith('/admin/')
  const isLogin = path === '/login'

  if (isAdmin || isLogin) {
    return
  }

  const isComingSoonPage = path === '/coming-soon'
  const isMaintenancePage = path === '/maintenance'
  const isVerification = path === '/verify' || path.startsWith('/verify/')

  if (state === 'live') {
    if (isComingSoonPage || isMaintenancePage) {
      return navigateTo(localizedPath('/', routeLocale), { replace: true })
    }

    return
  }

  if (!ready.value) {
    try {
      await fetchSession()
    } catch {
      // Treat the visitor as non-staff when the session cannot be checked.
    }
  }

  if (user.value?.staff && user.value.status === 'active') {
    return
  }

  if (state === 'coming_soon') {
    if (isVerification || isComingSoonPage) {
      return
    }

    return navigateTo(localizedPath('/coming-soon', routeLocale), {
      replace: true,
    })
  }

  if (isMaintenancePage) {
    return
  }

  return navigateTo(localizedPath('/maintenance', routeLocale), {
    replace: true,
  })
})
