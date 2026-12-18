import { sanitizeInternalRedirect } from '#shared/utils/navigation'

export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch, ready, user } = useUserSession()

  if (!ready.value) {
    await fetch()
  }

  if (!loggedIn.value) {
    return
  }

  const localePath = useLocalePath()
  const redirect = sanitizeInternalRedirect(to.query.redirect)
  const fallback = user.value?.staff
    ? localePath('/admin')
    : localePath('/account')

  return navigateTo(redirect ?? fallback)
})
