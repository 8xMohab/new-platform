<script setup lang="ts">
withDefaults(
  defineProps<{
    collapsed?: boolean
  }>(),
  {
    collapsed: false,
  },
)

const { t } = useI18n()
const { items } = useAppNavigation()
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <nav
      :aria-label="t('navigation.menu')"
      class="min-h-0 flex-1 overflow-y-auto px-3 py-4"
    >
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        :collapsed="collapsed"
        :tooltip="collapsed"
        :popover="collapsed"
        :ui="collapsed ? { link: 'justify-center px-0' } : undefined"
      />
    </nav>

    <div class="shrink-0 border-t border-default p-3">
      <div v-if="collapsed" class="flex flex-col items-center gap-2">
        <UColorModeButton :aria-label="t('navigation.toggleTheme')" />
        <LocaleSwitcher compact />
      </div>

      <div v-else class="space-y-3">
        <p
          class="px-1 text-xs font-semibold tracking-wide text-muted uppercase"
        >
          {{ t('navigation.groups.settings') }}
        </p>

        <UColorModeSwitch :label="t('navigation.settings.theme')" />

        <LocaleSwitcher />
      </div>
    </div>
  </div>
</template>
