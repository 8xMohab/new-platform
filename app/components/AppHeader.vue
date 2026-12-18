<script setup lang="ts">
const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { publicItems } = useAppNavigation()

const mobileOpen = ref(false)

const slideoverSide = computed(() =>
  localeProperties.value.dir === 'rtl' ? 'left' : 'right',
)

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-default bg-default/90 backdrop-blur"
  >
    <UContainer class="flex h-16 items-center gap-4">
      <AppBrand compact />

      <UNavigationMenu
        :items="publicItems"
        orientation="horizontal"
        class="hidden min-w-0 flex-1 xl:flex"
      />

      <div class="ms-auto flex items-center gap-1">
        <LocaleSwitcher class="hidden xl:flex" />
        <UColorModeButton
          :aria-label="t('navigation.toggleTheme')"
          class="hidden xl:inline-flex"
        />

        <UButton
          :to="localePath('/login')"
          icon="i-lucide-log-in"
          class="hidden xl:inline-flex"
        >
          {{ t('navigation.login') }}
        </UButton>

        <LocaleSwitcher compact class="xl:hidden" />

        <UButton
          icon="i-lucide-menu"
          color="neutral"
          variant="ghost"
          class="xl:hidden"
          :aria-label="t('navigation.openMenu')"
          @click="mobileOpen = true"
        />
      </div>
    </UContainer>

    <USlideover
      v-model:open="mobileOpen"
      :side="slideoverSide"
      :title="t('navigation.menu')"
    >
      <template #body>
        <div class="flex h-full flex-col gap-6">
          <UNavigationMenu :items="publicItems" orientation="vertical" />

          <div class="mt-auto space-y-4 border-t border-default pt-4">
            <div class="space-y-3">
              <p
                class="px-1 text-xs font-semibold tracking-wide text-muted uppercase"
              >
                {{ t('navigation.groups.settings') }}
              </p>

              <UColorModeSwitch :label="t('navigation.settings.theme')" />
            </div>

            <UButton :to="localePath('/login')" icon="i-lucide-log-in" block>
              {{ t('navigation.login') }}
            </UButton>
          </div>
        </div>
      </template>
    </USlideover>
  </header>
</template>
