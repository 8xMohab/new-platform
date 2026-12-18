export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch, ready } = useUserSession()

  if (!ready.value) {
    await fetch()
  }

  if (loggedIn.value) {
    return
  }

  const localePath = useLocalePath()
  const loginPath = localePath('/login')

  return navigateTo({
    path: loginPath,
    query: { redirect: to.fullPath },
  })
})
