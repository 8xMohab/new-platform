<script setup lang="ts">
interface FooterLink {
  label: string
  to: string
}

interface FooterColumn {
  key: string
  title: string
  links: FooterLink[]
}

const { t } = useI18n()
const localePath = useLocalePath()
const { loggedIn, user } = useUserSession()

const year = new Date().getFullYear()

const columns = computed<FooterColumn[]>(() => {
  const items: FooterColumn[] = [
    {
      key: 'explore',
      title: t('footer.columns.explore'),
      links: [
        {
          label: t('navigation.items.home'),
          to: '/',
        },
        {
          label: t('navigation.items.products'),
          to: '/products',
        },
        {
          label: t('navigation.items.reviews'),
          to: '/reviews',
        },
        {
          label: t('navigation.items.shop'),
          to: '/shop',
        },
      ],
    },
    {
      key: 'company',
      title: t('footer.columns.company'),
      links: [
        {
          label: t('navigation.items.about'),
          to: '/about',
        },
        {
          label: t('navigation.items.contact'),
          to: '/contact',
        },
      ],
    },
  ]

  if (user.value?.staff) {
    items.push({
      key: 'staff',
      title: t('footer.columns.staff'),
      links: [
        {
          label: t('footer.links.dashboard'),
          to: '/admin',
        },
        {
          label: t('footer.links.docs'),
          to: '/admin/docs',
        },
      ],
    })

    return items
  }

  const accountLinks: FooterLink[] = [
    {
      label: t('navigation.items.account'),
      to: '/account',
    },
    {
      label: t('footer.links.rewards'),
      to: '/account/inventory',
    },
    {
      label: t('footer.links.points'),
      to: '/account/transactions',
    },
    {
      label: t('navigation.items.shopOrders'),
      to: '/shop/orders',
    },
  ]

  if (!loggedIn.value) {
    accountLinks.push({
      label: t('navigation.login'),
      to: '/login',
    })
  }

  items.push({
    key: 'account',
    title: t('footer.columns.account'),
    links: accountLinks,
  })

  return items
})
</script>

<template>
  <footer class="border-t border-default bg-elevated/20">
    <UContainer class="py-10 sm:py-12">
      <div
        class="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)] lg:gap-16"
      >
        <div class="max-w-sm">
          <AppBrand />
          <p class="mt-4 text-sm leading-6 text-muted">
            {{ t('footer.tagline') }}
          </p>
        </div>

        <nav
          :aria-label="t('footer.sitemapLabel')"
          class="grid grid-cols-2 gap-8 sm:grid-cols-3"
        >
          <div v-for="column in columns" :key="column.key" class="min-w-0">
            <h2 class="text-sm font-semibold text-highlighted">
              {{ column.title }}
            </h2>
            <ul class="mt-3 space-y-2 text-sm">
              <li v-for="link in column.links" :key="link.to">
                <NuxtLink
                  :to="localePath(link.to)"
                  class="rounded-sm text-muted transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div
        class="mt-10 border-t border-default pt-6 text-xs leading-5 text-muted"
      >
        <p>
          {{
            t('footer.copyright', {
              year,
              name: t('app.name'),
            })
          }}
        </p>
      </div>
    </UContainer>
  </footer>
</template>
