import { sanitizeInternalRedirect } from '#shared/utils/navigation'

/**
 * Bridges the application's own OTP session to Nuxt Studio in production.
 *
 * `/_studio` is an explicit entry point: authorized staff get a Studio session
 * and are redirected back into the app, where Studio activates. Anyone else is
 * sent to login or rejected. In development Studio manages its own session.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  if (config.public.studio?.dev) {
    return
  }

  const url = getRequestURL(event)
  const path = url.pathname
  const isStudioEntry = path === '/_studio' || path.startsWith('/_studio/')

  if (isStudioEntry) {
    const user = await getOptionalAuthUser(event)

    if (!user) {
      return sendRedirect(
        event,
        `/login?redirect=${encodeURIComponent(path + url.search)}`,
      )
    }

    if (!canAccessStudio(user) || !user.email) {
      throw createError({
        statusCode: 403,
        statusMessage:
          'Nuxt Studio requires product or review update permission.',
      })
    }

    if (!config.studio?.git?.githubToken) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Nuxt Studio Git access token is not configured.',
      })
    }

    await setStudioUserSession(event, {
      providerId: user.id,
      name: user.fullName ?? user.email,
      email: user.email,
    })

    return sendRedirect(
      event,
      sanitizeInternalRedirect(url.searchParams.get('redirect')) ?? '/',
    )
  }

  // Revoke an existing Studio session once the app user disappears or loses
  // the required permission. Only HTML navigations carry a Studio session.
  if (!getCookie(event, 'studio-session-check')) {
    return
  }

  if (
    path.startsWith('/__nuxt_studio') ||
    path.startsWith('/_studio-app') ||
    path.startsWith('/_nuxt') ||
    path.startsWith('/api')
  ) {
    return
  }

  if (!(getRequestHeader(event, 'accept') ?? '').includes('text/html')) {
    return
  }

  const user = await getOptionalAuthUser(event)

  if (!user || !canAccessStudio(user)) {
    await clearStudioUserSession(event)
  }
})
