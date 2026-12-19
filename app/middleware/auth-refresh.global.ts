import type { AuthUser } from '#shared/types/auth'

/**
 * Revalidates the current session against the database on navigation so role,
 * permission, status, and identity changes reach the frontend UI without
 * requiring a new login. Backend APIs revalidate on every request themselves.
 */
export default defineNuxtRouteMiddleware(async () => {
  const { ready, loggedIn, fetch: fetchSession, session } = useUserSession()
  const event = import.meta.server ? useRequestEvent() : null

  if (!ready.value) {
    await fetchSession()
  }

  if (!loggedIn.value) {
    return
  }

  try {
    const result = await useRequestFetch()<{ user: AuthUser | null }>(
      '/api/auth/me',
      {
        onResponse({ response }) {
          if (!event) {
            return
          }

          const setCookies = response.headers.getSetCookie()

          if (!setCookies.length) {
            return
          }

          const existing = event.res.getHeader('set-cookie')
          const headers = Array.isArray(existing)
            ? existing.map(String)
            : existing === undefined
              ? []
              : [String(existing)]

          event.res.setHeader('set-cookie', [...headers, ...setCookies])
        },
      },
    )

    session.value = result?.user ? { user: result.user } : null
  } catch {
    // Keep the current session if refresh fails; protected APIs still enforce
    // the database state for every operation.
  }
})
