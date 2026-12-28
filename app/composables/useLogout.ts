export function useLogout() {
  const localePath = useLocalePath()
  const { clear } = useUserSession()

  const loggingOut = ref(false)

  async function logout() {
    if (loggingOut.value) {
      return
    }

    loggingOut.value = true

    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
      await clear()
      await navigateTo(localePath('/'))
    } finally {
      loggingOut.value = false
    }
  }

  return {
    loggingOut,
    logout,
  }
}
