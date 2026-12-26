<script setup lang="ts">
const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { navItems } = useDocs()

const normalizedPath = computed(() => {
  const prefix = `/${locale.value}`

  return route.path.startsWith(`${prefix}/`) || route.path === prefix
    ? route.path.slice(prefix.length) || '/'
    : route.path
})

function isActive(path: string): boolean {
  return normalizedPath.value === path || normalizedPath.value === `${path}/`
}
</script>

<template>
  <UContainer class="py-12">
    <div class="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside class="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <UCard :ui="{ body: 'p-4' }">
          <div class="flex items-center gap-3">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
              aria-hidden="true"
            >
              <UIcon name="i-lucide-book-open-text" class="size-5" />
            </span>
            <div class="min-w-0">
              <p class="font-semibold text-highlighted">
                {{ t('docs.nav.group') }}
              </p>
              <p class="mt-0.5 text-xs text-muted">
                {{ t('docs.nav.label') }}
              </p>
            </div>
          </div>

          <nav class="mt-4" :aria-label="t('docs.nav.label')">
            <ul class="flex flex-wrap gap-1 lg:flex-col">
              <li v-for="item in navItems" :key="item.key">
                <NuxtLink
                  :to="localePath(item.to)"
                  class="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  :class="
                    isActive(item.to)
                      ? 'bg-primary/10 font-semibold text-primary'
                      : 'text-muted hover:bg-elevated hover:text-default'
                  "
                  :aria-current="isActive(item.to) ? 'page' : undefined"
                  :data-testid="`docs-nav-${item.key}`"
                >
                  <UIcon :name="item.icon" class="size-4 shrink-0" />
                  <span>{{ item.label }}</span>
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </UCard>
      </aside>

      <div class="min-w-0">
        <NuxtPage />
      </div>
    </div>
  </UContainer>
</template>
