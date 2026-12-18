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
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-default bg-default/90 backdrop-blur"
  >
    <div class="flex h-16 items-center gap-2 px-4 sm:px-6">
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
        <UButton
          :to="localePath('/notifications')"
          icon="i-lucide-bell"
          color="neutral"
          variant="ghost"
          :aria-label="t('navigation.notifications')"
        />

        <AppUserMenu />
      </div>
    </div>
  </header>
</template>
