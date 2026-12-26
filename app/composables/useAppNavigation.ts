import { docPages } from '#shared/config/docs'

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
    item('navigation.items.contact', '/contact', 'i-lucide-mail'),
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
        item('navigation.items.contact', '/contact', 'i-lucide-mail'),
      ],
    },
    item('navigation.items.shop', '/shop', 'i-lucide-shopping-bag'),
    item(
      'navigation.items.shopOrders',
      '/shop/orders',
      'i-lucide-receipt-text',
    ),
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
          item('navigation.items.contact', '/contact', 'i-lucide-mail'),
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

    const site: NavigationItem[] = []

    if (can('site_control_read')) {
      site.push(
        item(
          'navigation.items.siteControl',
          '/admin/site-control',
          'i-lucide-construction',
        ),
      )
    }

    if (can('announcements_read')) {
      site.push(
        item(
          'navigation.items.announcements',
          '/admin/announcements',
          'i-lucide-megaphone',
        ),
      )
    }

    if (site.length) {
      groups.push({
        label: t('navigation.groups.site'),
        icon: 'i-lucide-construction',
        defaultOpen: true,
        children: site,
      })
    }

    const verification: NavigationItem[] = []

    if (can('batches_read')) {
      verification.push(
        item('navigation.items.batches', '/admin/batches', 'i-lucide-boxes'),
      )
    }

    if (can('verifications_read')) {
      verification.push(
        item(
          'navigation.items.verifications',
          '/admin/verifications',
          'i-lucide-shield-check',
        ),
        item(
          'navigation.items.invalidations',
          '/admin/invalidations',
          'i-lucide-shield-off',
        ),
      )
    }

    if (verification.length) {
      groups.push({
        label: t('navigation.groups.verification'),
        icon: 'i-lucide-shield-check',
        defaultOpen: true,
        children: verification,
      })
    }

    const loyalty: NavigationItem[] = []

    if (
      can('shop_items_read') ||
      can('shop_items_create') ||
      can('shop_orders_read') ||
      can('user_inventory_read') ||
      can('user_transactions_read') ||
      can('loyalty_transactions_adjust')
    ) {
      loyalty.push(
        item('navigation.items.shop', '/admin/shop', 'i-lucide-store'),
      )
    }

    if (can('shop_items_read')) {
      loyalty.push(
        item(
          'navigation.items.shopItems',
          '/admin/shop/items',
          'i-lucide-gift',
        ),
        item(
          'navigation.items.shopStock',
          '/admin/shop/stock',
          'i-lucide-warehouse',
        ),
      )
    }

    if (can('shop_orders_read')) {
      loyalty.push(
        item(
          'navigation.items.shopOrders',
          '/admin/shop/orders',
          'i-lucide-receipt-text',
        ),
      )
    }

    if (can('user_inventory_read')) {
      loyalty.push(
        item(
          'navigation.items.shopInventory',
          '/admin/shop/inventory',
          'i-lucide-package-check',
        ),
      )
    }

    if (can('user_transactions_read') || can('loyalty_transactions_adjust')) {
      loyalty.push(
        item(
          'navigation.items.shopTransactions',
          '/admin/shop/transactions',
          'i-lucide-book-open-text',
        ),
      )
    }

    if (can('verifications_read')) {
      loyalty.push(
        item(
          'navigation.items.claims',
          '/admin/claims',
          'i-lucide-badge-check',
        ),
      )
    }

    if (loyalty.length) {
      groups.push({
        label: t('navigation.groups.loyalty'),
        icon: 'i-lucide-gift',
        defaultOpen: true,
        children: loyalty,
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

    groups.push({
      label: t('navigation.groups.documentation'),
      icon: 'i-lucide-book-open-text',
      defaultOpen: true,
      children: [
        item('docs.nav.home', '/admin/docs', 'i-lucide-book-open-text'),
        ...docPages.map((page) =>
          item(`docs.nav.${page.slug}`, `/admin/docs/${page.slug}`, page.icon),
        ),
      ],
    })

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
