<script setup lang="ts">
const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const { loggedIn } = useUserSession()
const route = useRoute()
const sidebarCollapsed = useSidebarCollapsed()
const adminPath = computed(() => localePath('/admin'))
const isAdminRoute = computed(
  () =>
    route.path === adminPath.value ||
    route.path.startsWith(`${adminPath.value}/`),
)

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
      class="fixed inset-block-start-2 inset-inline-start-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted transition-transform focus:translate-y-0"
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
        :class="sidebarCollapsed ? 'w-16' : 'w-72'"
      >
        <AppSidebarNav :collapsed="sidebarCollapsed" />
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <main id="main-content" class="flex-1">
          <slot />
        </main>

        <AppFooter v-if="!isAdminRoute" />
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
      class="fixed inset-block-start-2 inset-inline-start-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted transition-transform focus:translate-y-0"
    >
      {{ t('navigation.skipToContent') }}
    </a>

    <AppHeader />

    <main id="main-content" class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
