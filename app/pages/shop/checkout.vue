<script setup lang="ts">
import type { AuthUser } from '#shared/types/auth'
import type { PublicShopItemDetail } from '#shared/types/shop'

definePageMeta({
  middleware: 'auth',
})

interface RedeemResponse {
  order: {
    id: string
    shopItemId: string
    totalPoints: number
    status: string
    createdAt: string
  }
  inventory: {
    id: string
    status: string
    redemptionCode: string
  }
  remainingPoints: number
  user: AuthUser
}

const route = useRoute()
const { t, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const { user } = usePermissions()
const { session } = useUserSession()
const getErrorMessage = useApiError()

const itemId = computed(() =>
  typeof route.query.item === 'string' ? route.query.item.trim() : '',
)

const {
  data: item,
  pending,
  error,
  refresh,
} = useLazyFetch<PublicShopItemDetail>(
  () => `/api/shop/items/${encodeURIComponent(itemId.value)}`,
  {
    query: { locale },
    immediate: Boolean(itemId.value),
  },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

const isStaff = computed(() => Boolean(user.value?.staff))
const insufficientPoints = computed(
  () =>
    Boolean(item.value && user.value) &&
    (user.value?.availablePoints ?? 0) < (item.value?.price ?? 0),
)
const remainingAfter = computed(
  () => (user.value?.availablePoints ?? 0) - (item.value?.price ?? 0),
)

const redeeming = ref(false)
const redeemError = ref<string | null>(null)
const redeemed = ref<RedeemResponse | null>(null)

async function confirmRedemption() {
  if (redeeming.value || !item.value) {
    return
  }

  redeeming.value = true
  redeemError.value = null

  try {
    const result = await $fetch<RedeemResponse>(
      `/api/shop/items/${encodeURIComponent(item.value.id)}/redeem`,
      { method: 'POST' },
    )

    const current = session.value
    session.value = current
      ? { ...current, user: result.user }
      : { user: result.user }
    redeemed.value = result
    toast.add({
      title: t('shop.checkout.success'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (redeemErrorValue) {
    redeemError.value = getErrorMessage(redeemErrorValue, 'errors.validation')
  } finally {
    redeeming.value = false
  }
}

useSeoMeta({
  title: () => t('shop.checkout.metaTitle'),
})
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/shop')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('shop.actions.backToShop') }}
    </UButton>

    <div class="mt-6">
      <p class="text-sm font-medium text-primary">
        {{ t('shop.checkout.eyebrow') }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">
        {{ t('shop.checkout.title') }}
      </h1>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('shop.checkout.description') }}
      </p>
    </div>

    <UCard
      v-if="redeemed"
      class="mx-auto mt-8 max-w-2xl"
      :ui="{ body: 'space-y-4' }"
    >
      <UAlert
        color="success"
        variant="soft"
        icon="i-lucide-party-popper"
        :title="t('shop.checkout.success')"
        :description="
          t('shop.checkout.successWithCode', {
            code: redeemed.inventory.redemptionCode,
          })
        "
      />

      <dl class="grid gap-4 sm:grid-cols-2">
        <div>
          <dt class="text-xs text-muted">{{ t('shop.orders.orderLabel') }}</dt>
          <dd class="mt-1 font-mono text-xs">{{ redeemed.order.id }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">
            {{ t('shop.inventory.redemptionCode') }}
          </dt>
          <dd class="mt-1 font-mono font-semibold" dir="ltr">
            {{ redeemed.inventory.redemptionCode }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-muted">
            {{ t('shop.checkout.costLabel') }}
          </dt>
          <dd class="mt-1 font-semibold">
            {{
              t('shop.detail.priceValue', {
                points: n(redeemed.order.totalPoints),
              })
            }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-muted">
            {{ t('shop.checkout.afterLabel') }}
          </dt>
          <dd class="mt-1 font-semibold">
            {{ n(redeemed.remainingPoints) }}
          </dd>
        </div>
      </dl>

      <div class="flex flex-wrap gap-2">
        <UButton :to="localePath('/shop/orders')" icon="i-lucide-receipt-text">
          {{ t('shop.actions.viewOrders') }}
        </UButton>
        <UButton
          :to="localePath('/account/inventory')"
          color="neutral"
          variant="soft"
          icon="i-lucide-package-check"
        >
          {{ t('shop.actions.viewInventory') }}
        </UButton>
      </div>
    </UCard>

    <div
      v-else-if="!itemId"
      class="mx-auto mt-8 max-w-2xl rounded-lg border border-dashed border-default px-6 py-14 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-shopping-bag" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('shop.checkout.missingItemTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('shop.checkout.missingItemDescription') }}
      </p>
      <UButton class="mt-5" :to="localePath('/shop')">
        {{ t('shop.actions.backToShop') }}
      </UButton>
    </div>

    <div
      v-else-if="pending && !item"
      class="mx-auto mt-8 max-w-2xl space-y-4"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton class="h-40 rounded-lg" />
      <USkeleton class="h-16 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error && !item"
      class="mx-auto mt-8 max-w-2xl"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('shop.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="item"
      class="mx-auto mt-8 grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <UCard>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div class="w-full overflow-hidden rounded-lg sm:w-40">
            <ShopItemImage
              :src="item.imageUrl"
              :alt="item.imageAlt ?? item.name"
            />
          </div>
          <div class="min-w-0">
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ t(`shop.itemTypes.${item.type}`) }}
            </UBadge>
            <h2 class="mt-2 text-xl font-semibold">{{ item.name }}</h2>
            <p class="mt-2 line-clamp-3 text-sm leading-6 text-muted">
              {{ item.description }}
            </p>
          </div>
        </div>
      </UCard>

      <UCard :ui="{ body: 'space-y-4' }">
        <h2 class="text-lg font-semibold">
          {{ t('shop.checkout.summaryTitle') }}
        </h2>

        <dl class="space-y-2 text-sm">
          <div class="flex items-center justify-between gap-3">
            <dt class="text-muted">{{ t('shop.checkout.balanceLabel') }}</dt>
            <dd class="font-medium">{{ n(user?.availablePoints ?? 0) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-muted">{{ t('shop.checkout.costLabel') }}</dt>
            <dd class="font-semibold text-primary">
              {{ n(item.price) }}
            </dd>
          </div>
          <div
            class="flex items-center justify-between gap-3 border-t border-default pt-2"
          >
            <dt class="font-medium">{{ t('shop.checkout.afterLabel') }}</dt>
            <dd
              class="font-bold"
              :class="remainingAfter < 0 ? 'text-error' : ''"
            >
              {{ n(remainingAfter) }}
            </dd>
          </div>
        </dl>

        <UAlert
          v-if="isStaff"
          color="neutral"
          variant="soft"
          icon="i-lucide-info"
          :title="t('shop.detail.customerOnlyTitle')"
          :description="t('shop.detail.customerOnlyDescription')"
        />
        <UAlert
          v-else-if="!item.available"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="t('shop.checkout.outOfStock')"
        />
        <UAlert
          v-else-if="insufficientPoints"
          color="warning"
          variant="soft"
          icon="i-lucide-coins"
          :description="t('shop.checkout.insufficientPoints')"
        />
        <UAlert
          v-if="redeemError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="redeemError"
        />

        <UButton
          v-if="!isStaff"
          block
          size="lg"
          icon="i-lucide-gift"
          :loading="redeeming"
          :disabled="!item.available || insufficientPoints"
          data-testid="shop-checkout-confirm"
          @click="confirmRedemption"
        >
          {{ t('shop.actions.confirmRedemption') }}
        </UButton>
      </UCard>
    </div>
  </UContainer>
</template>
