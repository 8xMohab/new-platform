interface NavigationItem {
  label: string
  icon?: string
  to?: string
  children?: NavigationItem[]
  defaultOpen?: boolean
}

export function useAppNavigation() {
  const { t } = useI18n()
  const localePath = useLocalePath()
  const { user, can } = usePermissions()

  function item(labelKey: string, to: string, icon: string): NavigationItem {
    return {
      label: t(labelKey),
      to: localePath(to),
      icon,
    }
  }

  const publicItems = computed<NavigationItem[]>(() => [
    item('navigation.items.home', '/', 'i-lucide-house'),
    item('navigation.items.products', '/products', 'i-lucide-package'),
    item('navigation.items.reviews', '/reviews', 'i-lucide-newspaper'),
    item('navigation.items.about', '/about', 'i-lucide-info'),
  ])

  const customerItems = computed<NavigationItem[]>(() => [
    {
      label: t('navigation.groups.home'),
      icon: 'i-lucide-house',
      defaultOpen: true,
      children: [
        item('navigation.items.home', '/', 'i-lucide-house'),
        item('navigation.items.products', '/products', 'i-lucide-package'),
        item('navigation.items.reviews', '/reviews', 'i-lucide-newspaper'),
        item('navigation.items.about', '/about', 'i-lucide-info'),
      ],
    },
    item('navigation.items.shop', '/shop', 'i-lucide-shopping-bag'),
    item('navigation.items.account', '/account', 'i-lucide-user-round'),
  ])

  const staffItems = computed<NavigationItem[]>(() => {
    const groups: NavigationItem[] = []

    groups.push(
      item('navigation.items.dashboard', '/admin', 'i-lucide-layout-dashboard'),
      {
        label: t('navigation.groups.publicPages'),
        icon: 'i-lucide-globe',
        defaultOpen: true,
        children: [
          item('navigation.items.home', '/', 'i-lucide-house'),
          item('navigation.items.products', '/products', 'i-lucide-package'),
          item('navigation.items.reviews', '/reviews', 'i-lucide-newspaper'),
          item('navigation.items.about', '/about', 'i-lucide-info'),
          item('navigation.items.shop', '/shop', 'i-lucide-shopping-bag'),
          item('navigation.items.account', '/account', 'i-lucide-user-round'),
        ],
      },
    )

    const catalog: NavigationItem[] = []

    if (can('products_read')) {
      catalog.push(
        item(
          'navigation.items.products',
          '/admin/products',
          'i-lucide-package',
        ),
      )
    }

    if (can('categories_read')) {
      catalog.push(
        item(
          'navigation.items.categories',
          '/admin/categories',
          'i-lucide-tags',
        ),
      )
    }

    if (catalog.length) {
      groups.push({
        label: t('navigation.groups.catalog'),
        icon: 'i-lucide-library-big',
        defaultOpen: true,
        children: catalog,
      })
    }

    const production: NavigationItem[] = []

    if (can('batches_read')) {
      production.push(
        item('navigation.items.batches', '/admin/batches', 'i-lucide-boxes'),
      )
    }

    if (can('verifications_read')) {
      production.push(
        item(
          'navigation.items.verifications',
          '/admin/verifications',
          'i-lucide-shield-check',
        ),
        item(
          'navigation.items.claims',
          '/admin/claims',
          'i-lucide-badge-check',
        ),
        item(
          'navigation.items.invalidations',
          '/admin/invalidations',
          'i-lucide-shield-off',
        ),
      )
    }

    if (production.length) {
      groups.push({
        label: t('navigation.groups.production'),
        icon: 'i-lucide-factory',
        defaultOpen: true,
        children: production,
      })
    }

    const content: NavigationItem[] = []

    if (can('reviews_read')) {
      content.push(
        item(
          'navigation.items.reviews',
          '/admin/reviews',
          'i-lucide-newspaper',
        ),
      )
    }

    if (can('announcements_read')) {
      content.push(
        item(
          'navigation.items.announcements',
          '/admin/announcements',
          'i-lucide-megaphone',
        ),
      )
    }

    if (can('media_read')) {
      content.push(
        item('navigation.items.media', '/admin/media', 'i-lucide-images'),
      )
    }

    if (content.length) {
      groups.push({
        label: t('navigation.groups.content'),
        icon: 'i-lucide-newspaper',
        defaultOpen: true,
        children: content,
      })
    }

    const administration: NavigationItem[] = []

    if (can('users_read')) {
      administration.push(
        item('navigation.items.users', '/admin/users', 'i-lucide-users'),
      )
    }

    if (can('roles_read')) {
      administration.push(
        item('navigation.items.roles', '/admin/roles', 'i-lucide-key-round'),
      )
    }

    if (administration.length) {
      groups.push({
        label: t('navigation.groups.administration'),
        icon: 'i-lucide-shield',
        defaultOpen: true,
        children: administration,
      })
    }

    if (can('shop_items_read') || can('shop_orders_read')) {
      groups.push({
        label: t('navigation.groups.loyalty'),
        icon: 'i-lucide-gift',
        defaultOpen: true,
        children: [
          item('navigation.items.shop', '/admin/shop', 'i-lucide-store'),
        ],
      })
    }

    return groups
  })

  const items = computed<NavigationItem[]>(() => {
    if (!user.value) {
      return publicItems.value
    }

    return user.value.staff ? staffItems.value : customerItems.value
  })

  return {
    items,
    publicItems,
    customerItems,
    staffItems,
  }
}
