<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import type { AppBreadcrumbItem } from '~/types/breadcrumbs'

const props = defineProps<{
  items: AppBreadcrumbItem[]
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const routeWithoutLocale = computed(() => {
  const prefix = `/${locale.value}`

  return route.path.startsWith(`${prefix}/`) || route.path === prefix
    ? route.path.slice(prefix.length) || '/'
    : route.path
})

const rootItem = computed<AppBreadcrumbItem>(() => {
  if (routeWithoutLocale.value.startsWith('/admin')) {
    return {
      label: t('navigation.items.dashboard'),
      to: '/admin',
      icon: 'i-lucide-layout-dashboard',
    }
  }

  if (routeWithoutLocale.value.startsWith('/account')) {
    return {
      label: t('navigation.items.account'),
      to: '/account',
      icon: 'i-lucide-user-round',
    }
  }

  return {
    label: t('navigation.items.home'),
    to: '/',
    icon: 'i-lucide-house',
  }
})

const resolvedItems = computed<BreadcrumbItem[]>(() => {
  const trail = [rootItem.value, ...props.items]

  return trail.map((item, index) => ({
    label: item.label,
    to:
      index === trail.length - 1 || !item.to ? undefined : localePath(item.to),
    icon: item.icon,
    active: index === trail.length - 1,
  }))
})
</script>

<template>
  <UBreadcrumb
    v-if="items.length"
    :items="resolvedItems"
    :aria-label="t('navigation.breadcrumb')"
    :ui="{ list: 'flex-wrap gap-y-1' }"
  />
</template>
