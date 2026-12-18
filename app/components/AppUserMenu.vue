<script setup lang="ts">
withDefaults(
  defineProps<{
    showName?: boolean
  }>(),
  {
    showName: true,
  },
)

const { t } = useI18n()
const localePath = useLocalePath()
const { user } = usePermissions()
const { displayName, roleLabel, avatarText } = useAuthDisplay()
const { logout } = useLogout()

const workspaceItem = computed(() => {
  if (user.value?.staff) {
    return {
      label: t('navigation.items.dashboard'),
      icon: 'i-lucide-layout-dashboard',
      to: localePath('/admin'),
    }
  }

  return {
    label: t('navigation.items.account'),
    icon: 'i-lucide-user-round',
    to: localePath('/account'),
  }
})

const userMenuItems = computed(() => [
  [
    { label: displayName.value, type: 'label' as const },
    { label: roleLabel.value, type: 'label' as const },
  ],
  [
    {
      label: t('navigation.notifications'),
      icon: 'i-lucide-bell',
      to: localePath('/notifications'),
    },
    workspaceItem.value,
  ],
  [
    {
      label: t('navigation.logout'),
      icon: 'i-lucide-log-out',
      onSelect: () => logout(),
    },
  ],
])
</script>

<template>
  <UDropdownMenu :items="userMenuItems" :content="{ align: 'end' }">
    <UButton color="neutral" variant="ghost" :square="!showName" class="gap-2">
      <span
        class="inline-flex size-8 items-center justify-center rounded-full bg-elevated text-sm font-semibold text-toned"
      >
        {{ avatarText ?? '' }}
        <UIcon v-if="!avatarText" name="i-lucide-user-round" class="size-4" />
      </span>
      <span v-if="showName" class="hidden max-w-32 truncate sm:inline">
        {{ displayName }}
      </span>
      <UIcon
        v-if="showName"
        name="i-lucide-chevron-down"
        class="hidden size-4 text-muted sm:inline"
      />
    </UButton>
  </UDropdownMenu>
</template>
