import type { Permission } from '#shared/permissions'

/**
 * Restricts staff pages to the permission declared in their page meta.
 * Unauthenticated users and customers are handled by the auth/staff
 * middleware; the backend still authorizes every protected API operation.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const required = to.meta.requiredPermission

  if (!required) {
    return
  }

  const { ready, fetch: fetchSession, user } = useUserSession()

  if (!ready.value) {
    await fetchSession()
  }

  if (!user.value || !user.value.staff) {
    return
  }

  const permissions: Permission[] = Array.isArray(required)
    ? required
    : [required]

  if (!permissions.length) {
    return
  }

  const { can } = usePermissions()

  if (permissions.some((permission) => can(permission))) {
    return
  }

  const localePath = useLocalePath()

  return navigateTo(localePath('/admin'))
})
