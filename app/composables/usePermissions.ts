import type { Permission } from '#shared/permissions'

export function usePermissions() {
  const { user } = useUserSession()

  const isRoot = computed(() => user.value?.isRoot === true)
  const isStaff = computed(() => user.value?.staff === true)
  const permissions = computed(
    () => new Set<Permission>(user.value?.permissions ?? []),
  )

  function can(permission: Permission): boolean {
    return isRoot.value || (isStaff.value && permissions.value.has(permission))
  }

  return {
    user,
    isRoot,
    isStaff,
    permissions,
    can,
  }
}
