export function useAuthDisplay() {
  const { t } = useI18n()
  const { user } = usePermissions()

  const displayName = computed(
    () =>
      user.value?.fullName ||
      user.value?.email ||
      user.value?.phone ||
      t('navigation.user'),
  )

  const roleLabel = computed(() => {
    if (!user.value) {
      return ''
    }

    if (user.value.isRoot) {
      return t('navigation.root')
    }

    return (
      user.value.role?.label ||
      (user.value.staff ? t('navigation.staff') : t('navigation.customer'))
    )
  })

  const avatarText = computed(() => {
    const source = displayName.value.trim()

    return source ? source.charAt(0).toUpperCase() : undefined
  })

  return {
    displayName,
    roleLabel,
    avatarText,
  }
}
