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
const route = useRoute()
const localePath = useLocalePath()
const { items } = useAppNavigation()

const profilePath = computed(() => localePath('/account/profile'))
const profileActive = computed(() => route.path === profilePath.value)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <nav
      :aria-label="t('navigation.menu')"
      class="sidebar-nav-scroll relative min-h-0 flex-1 overflow-y-auto px-3 py-4"
    >
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        :collapsed="collapsed"
        :tooltip="collapsed"
        :popover="collapsed"
        :ui="collapsed ? { link: 'justify-center px-0' } : undefined"
      />

      <div
        class="mt-4 space-y-3 border-t border-default pt-4"
        :class="collapsed ? 'px-0' : 'px-1'"
      >
        <p
          v-if="!collapsed"
          class="px-1 text-xs font-semibold tracking-wide text-muted uppercase rtl:tracking-normal"
        >
          {{ t('navigation.groups.settings') }}
        </p>

        <div v-if="collapsed" class="flex flex-col items-center gap-2">
          <UTooltip :text="t('navigation.items.profile')">
            <UButton
              :to="profilePath"
              icon="i-lucide-user-pen"
              color="neutral"
              :variant="profileActive ? 'soft' : 'ghost'"
              square
              :aria-label="t('navigation.items.profile')"
              :aria-current="profileActive ? 'page' : undefined"
            />
          </UTooltip>
          <AppearanceMenu align="start" />
          <LocaleSwitcher compact />
        </div>

        <div v-else class="space-y-4">
          <UButton
            :to="profilePath"
            icon="i-lucide-user-pen"
            color="neutral"
            :variant="profileActive ? 'soft' : 'ghost'"
            block
            class="justify-start"
            :aria-current="profileActive ? 'page' : undefined"
          >
            {{ t('navigation.items.profile') }}
          </UButton>

          <AppearanceControls />

          <div class="space-y-2">
            <p class="px-2 text-sm font-medium text-default">
              {{ t('navigation.settings.language') }}
            </p>
            <LocaleSwitcher />
          </div>
        </div>
      </div>
    </nav>
  </div>
</template>
