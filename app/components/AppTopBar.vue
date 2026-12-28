<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    collapsed?: boolean
  }>(),
  {
    collapsed: false,
  },
)

const emit = defineEmits<{
  toggle: []
  openMenu: []
}>()

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()

const toggleIcon = computed(() => {
  const rtl = localeProperties.value.dir === 'rtl'

  if (props.collapsed) {
    return rtl ? 'i-lucide-chevron-left' : 'i-lucide-chevron-right'
  }

  return rtl ? 'i-lucide-chevron-right' : 'i-lucide-chevron-left'
})

const toggleLabel = computed(() =>
  props.collapsed
    ? t('navigation.expandSidebar')
    : t('navigation.collapseSidebar'),
)

const { data: unread } = useLazyFetch<{ count: number }>(
  '/api/notifications/unread-count',
  { key: 'notification-unread-count' },
)

const unreadCount = computed(() => unread.value?.count ?? 0)

const notificationsLabel = computed(() =>
  unreadCount.value
    ? t('navigation.notificationsWithCount', { count: unreadCount.value })
    : t('navigation.notifications'),
)
</script>

<template>
  <header
    class="sticky top-0 z-40 h-16 border-b border-default bg-default/90 backdrop-blur"
  >
    <div class="flex h-full items-center gap-2 px-4 sm:px-6">
      <UButton
        icon="i-lucide-menu"
        color="neutral"
        variant="ghost"
        class="xl:hidden"
        :aria-label="t('navigation.openMenu')"
        @click="emit('openMenu')"
      />

      <UButton
        :icon="toggleIcon"
        color="neutral"
        variant="ghost"
        class="hidden xl:inline-flex"
        :aria-label="toggleLabel"
        @click="emit('toggle')"
      />

      <AppBrand />

      <div class="ms-auto flex items-center gap-1">
        <div class="relative">
          <UButton
            :to="localePath('/notifications')"
            icon="i-lucide-bell"
            color="neutral"
            variant="ghost"
            :aria-label="notificationsLabel"
          />
          <span
            v-if="unreadCount"
            class="motion-pop pointer-events-none absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-inverted"
            aria-hidden="true"
          >
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        </div>

        <AppUserMenu />
      </div>
    </div>
  </header>
</template>
