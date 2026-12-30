<script setup lang="ts">
withDefaults(
  defineProps<{
    compact?: boolean
    iconOnly?: boolean
  }>(),
  {
    compact: false,
    iconOnly: false,
  },
)

const { t } = useI18n()
const localePath = useLocalePath()
const { loggedIn, user } = useUserSession()

const homeTarget = computed(() => {
  if (!loggedIn.value || !user.value) {
    return '/'
  }

  return user.value.staff ? '/admin' : '/account'
})

const homeLabel = computed(() => {
  if (!loggedIn.value || !user.value) {
    return t('navigation.home')
  }

  return user.value.staff
    ? t('navigation.items.dashboard')
    : t('navigation.items.account')
})
</script>

<template>
  <NuxtLink
    :to="localePath(homeTarget)"
    class="flex min-w-0 items-center gap-2 font-semibold"
    :aria-label="homeLabel"
  >
    <span class="rounded-lg bg-primary/10 p-2 text-primary">
      <UIcon name="i-lucide-shield-check" class="block size-5" />
    </span>
    <span
      v-if="!iconOnly"
      class="font-display"
      :class="compact ? 'hidden sm:inline' : 'truncate'"
    >
      {{ t('app.name') }}
    </span>
  </NuxtLink>
</template>
