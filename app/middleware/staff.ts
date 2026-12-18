export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch, ready, user } = useUserSession()

  if (!ready.value) {
    await fetch()
  }

  const localePath = useLocalePath()

  if (!loggedIn.value) {
    const loginPath = localePath('/login')

    return navigateTo({
      path: loginPath,
      query: { redirect: to.fullPath },
    })
  }

  if (!user.value?.staff) {
    return navigateTo(localePath('/'))
  }
})
