export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, fetch, ready, user } = useUserSession()

  if (!ready.value) {
    await fetch()
  }

  if (!loggedIn.value || !user.value) {
    return
  }

  const localePath = useLocalePath()

  return navigateTo(localePath(user.value.staff ? '/admin' : '/account'))
})
