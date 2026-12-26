<script setup lang="ts">
import type { PublicShopItemDetail } from '#shared/types/shop'

const route = useRoute()
const { t, n, locale } = useI18n()
const localePath = useLocalePath()
const { user } = usePermissions()

const itemId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<PublicShopItemDetail>(
  () => `/api/shop/items/${encodeURIComponent(itemId.value)}`,
  { query: { locale } },
)
const { data: item, error: loadError, pending } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !item.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 404,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 404,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const isStaff = computed(() => Boolean(user.value?.staff))

const stockText = computed(() => {
  if (!item.value) {
    return ''
  }

  if (item.value.stock === null) {
    return t('shop.stock.untracked')
  }

  if (item.value.stock <= 0) {
    return t('shop.stock.outOfStock')
  }

  return t('shop.stock.available', { count: n(item.value.stock) })
})

useSeoMeta({
  title: () => item.value?.name ?? t('shop.meta.title'),
  description: () => item.value?.description ?? t('shop.meta.description'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !item" variant="detail" />
  <UContainer v-else-if="item" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('navigation.items.shop'), to: '/shop' },
        { label: item.name },
      ]"
    />

    <div
      class="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]"
    >
      <div class="overflow-hidden rounded-lg ring ring-default">
        <ShopItemImage :src="item.imageUrl" :alt="item.imageAlt ?? item.name" />
      </div>

      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="neutral" variant="subtle">
            {{ t(`shop.itemTypes.${item.type}`) }}
          </UBadge>
          <UBadge
            :color="item.available ? 'success' : 'error'"
            variant="subtle"
          >
            {{ stockText }}
          </UBadge>
          <UBadge
            v-if="item.locale !== locale"
            color="warning"
            variant="subtle"
          >
            <UIcon name="i-lucide-languages" class="size-3.5" />
            {{
              t('shop.fallbackNotice', {
                locale: t(`locales.${item.locale}`),
              })
            }}
          </UBadge>
        </div>

        <h1 class="mt-3 text-3xl font-bold tracking-tight text-balance">
          {{ item.name }}
        </h1>
        <p class="mt-4 whitespace-pre-line leading-7 text-muted">
          {{ item.description }}
        </p>

        <UCard class="mt-6">
          <p class="text-sm text-muted">{{ t('shop.detail.priceLabel') }}</p>
          <p class="mt-1 text-3xl font-bold text-primary">
            {{ t('shop.detail.priceValue', { points: n(item.price) }) }}
          </p>
          <p
            v-if="item.expiryEnabled"
            class="mt-2 flex items-center gap-2 text-sm text-muted"
          >
            <UIcon name="i-lucide-calendar-clock" class="size-4 shrink-0" />
            {{
              t('shop.detail.expiryNote', {
                days: n(item.expiryDays),
              })
            }}
          </p>

          <UAlert
            v-if="isStaff"
            class="mt-5"
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            :title="t('shop.detail.customerOnlyTitle')"
            :description="t('shop.detail.customerOnlyDescription')"
          />

          <UButton
            v-else
            class="mt-5"
            block
            size="lg"
            icon="i-lucide-gift"
            :disabled="!item.available"
            :to="{
              path: localePath('/shop/checkout'),
              query: { item: item.id },
            }"
          >
            {{ t('shop.actions.redeem') }}
          </UButton>
        </UCard>
      </div>
    </div>

    <UCard class="mt-8">
      <h2 class="text-lg font-semibold">
        {{ t('shop.detail.redemptionInstructionsTitle') }}
      </h2>
      <p
        v-if="item.redemptionInstructions"
        class="mt-3 whitespace-pre-line leading-7 text-muted"
      >
        {{ item.redemptionInstructions }}
      </p>
      <p v-else class="mt-3 text-sm text-muted">
        {{ t('shop.detail.noInstructions') }}
      </p>
    </UCard>
  </UContainer>
</template>
