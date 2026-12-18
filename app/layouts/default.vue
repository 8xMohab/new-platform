<script setup lang="ts">
const { t, localeProperties } = useI18n()
const { loggedIn } = useUserSession()
const route = useRoute()
const sidebarCollapsed = useSidebarCollapsed()

const mobileOpen = ref(false)

const slideoverSide = computed<'left' | 'right'>(() =>
  localeProperties.value.dir === 'rtl' ? 'right' : 'left',
)

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)

watch(loggedIn, () => {
  mobileOpen.value = false
})
</script>

<template>
  <div
    v-if="loggedIn"
    class="flex min-h-screen flex-col bg-default text-default"
  >
    <a
      href="#main-content"
      class="fixed inset-block-start-2 inset-inline-start-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0"
    >
      {{ t('navigation.skipToContent') }}
    </a>

    <AppTopBar
      :collapsed="sidebarCollapsed"
      @toggle="toggleSidebar"
      @open-menu="mobileOpen = true"
    />

    <div class="flex flex-1">
      <aside
        class="sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 flex-col border-e border-default bg-elevated/30 transition-[width] duration-200 ease-out motion-reduce:transition-none xl:flex"
        :class="sidebarCollapsed ? 'w-20' : 'w-72'"
      >
        <AppSidebarNav :collapsed="sidebarCollapsed" />
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <main id="main-content" class="flex-1">
          <slot />
        </main>

        <footer class="border-t border-default">
          <UContainer
            class="flex flex-wrap items-center justify-between gap-2 py-6 text-sm text-muted"
          >
            <span>{{ t('app.name') }}</span>
            <span>{{ t('footer.foundation') }}</span>
          </UContainer>
        </footer>
      </div>
    </div>

    <USlideover
      v-model:open="mobileOpen"
      :side="slideoverSide"
      :title="t('navigation.menu')"
      :ui="{ body: 'p-0 sm:p-0' }"
    >
      <template #body>
        <AppSidebarNav />
      </template>
    </USlideover>
  </div>

  <div v-else class="flex min-h-screen flex-col bg-default text-default">
    <a
      href="#main-content"
      class="fixed inset-block-start-2 inset-inline-start-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0"
    >
      {{ t('navigation.skipToContent') }}
    </a>

    <AppHeader />

    <main id="main-content" class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-default">
      <UContainer
        class="flex flex-wrap items-center justify-between gap-2 py-6 text-sm text-muted"
      >
        <span>{{ t('app.name') }}</span>
        <span>{{ t('footer.foundation') }}</span>
      </UContainer>
    </footer>
  </div>
</template>
