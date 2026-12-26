<script setup lang="ts">
import type { AdminShopOrder, ShopOrderStatus } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'shop_orders_read',
})

const route = useRoute()
const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const orderId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminShopOrder>(
  () => `/api/admin/shop/orders/${encodeURIComponent(orderId.value)}`,
  { query: { locale } },
)
const { data: order, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !order.value) {
    throw createError({
      statusCode: loadError.value?.statusCode ?? 500,
      fatal: true,
    })
  }
}

watch(
  loadError,
  (value) => {
    if (value) {
      throw createError({
        statusCode: value.statusCode ?? 500,
        fatal: true,
      })
    }
  },
  { immediate: true },
)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

function statusColor(
  status: ShopOrderStatus,
): 'success' | 'warning' | 'error' | 'neutral' {
  if (status === 'completed') {
    return 'success'
  }

  if (status === 'refunded') {
    return 'error'
  }

  return status === 'pending' ? 'warning' : 'neutral'
}

const canRefund = computed(
  () =>
    Boolean(order.value) &&
    can('shop_orders_refund') &&
    (order.value?.status === 'completed' || order.value?.status === 'pending'),
)

const refundOpen = ref(false)
const refundDescription = ref('')
const refunding = ref(false)
const refundError = ref<string | null>(null)

function askRefund() {
  refundError.value = null
  refundDescription.value = ''
  refundOpen.value = true
}

async function confirmRefund() {
  if (!order.value || refunding.value) {
    return
  }

  refunding.value = true
  refundError.value = null

  try {
    await $fetch(
      `/api/admin/shop/orders/${encodeURIComponent(order.value.id)}/refund`,
      {
        method: 'POST',
        query: { locale: locale.value },
        body: {
          description: refundDescription.value.trim() || null,
        },
      },
    )
    refundOpen.value = false
    await refresh()
    toast.add({
      title: t('adminShop.messages.orderRefunded'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    refundError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    refunding.value = false
  }
}

useSeoMeta({
  title: () =>
    t('adminShop.orders.orderId', { id: order.value?.id.slice(0, 8) ?? '' }),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !order" variant="detail" />
  <UContainer v-else-if="order" class="py-12">
    <UButton
      :to="localePath('/admin/shop/orders')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('adminShop.orders.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.orders.title') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('adminShop.orders.orderId', { id: order.id.slice(0, 8) }) }}
        </h1>
        <p class="mt-2 font-mono text-xs text-muted">{{ order.id }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UBadge :color="statusColor(order.status)" variant="subtle" size="lg">
          {{ t(`shop.orderStatuses.${order.status}`) }}
        </UBadge>
        <UButton
          v-if="canRefund"
          color="error"
          variant="soft"
          icon="i-lucide-rotate-ccw"
          data-testid="admin-order-refund"
          @click="askRefund"
        >
          {{ t('adminShop.orders.refund') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">{{ t('adminShop.orders.item') }}</h2>
        <div class="mt-4 flex items-start gap-4">
          <div class="w-32 shrink-0 overflow-hidden rounded-lg">
            <ShopItemImage :src="order.item.imageUrl" :alt="order.item.name" />
          </div>
          <div class="min-w-0">
            <h3 class="font-semibold">
              <NuxtLink
                v-if="can('shop_items_read')"
                :to="localePath(`/admin/shop/items/${order.item.id}`)"
                class="text-primary hover:underline"
              >
                {{ order.item.name }}
              </NuxtLink>
              <span v-else>{{ order.item.name }}</span>
            </h3>
            <p class="mt-1 text-sm text-muted">
              {{ t(`shop.itemTypes.${order.item.type}`) }}
            </p>
            <p class="mt-2 font-semibold text-primary">
              {{
                t('adminShop.items.pointsPrice', {
                  points: n(order.totalPoints),
                })
              }}
            </p>
          </div>
        </div>

        <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.orders.status') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ t(`shop.orderStatuses.${order.status}`) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.orders.createdAt') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(order.createdAt), 'long') }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.orders.customer') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.name') }}</dt>
            <dd class="mt-1 font-medium">
              <NuxtLink
                v-if="can('users_read')"
                :to="localePath(`/admin/users/${order.customer.id}`)"
                class="text-primary hover:underline"
              >
                {{ order.customer.fullName || t('claims.detail.notSet') }}
              </NuxtLink>
              <span v-else>{{
                order.customer.fullName || t('claims.detail.notSet')
              }}</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.phone') }}</dt>
            <dd class="mt-1 font-mono" dir="ltr">
              {{ order.customer.phone ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('profile.fields.email') }}</dt>
            <dd class="mt-1 break-all" dir="ltr">
              {{ order.customer.email ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.orders.customerBalance') }}
            </dt>
            <dd class="mt-1 font-semibold">
              {{
                t('adminShop.transactions.balance', {
                  points: n(order.customer.availablePoints),
                })
              }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard class="lg:col-span-2">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <h2 class="text-lg font-semibold">
            {{ t('adminShop.orders.inventoryStatus') }}
          </h2>
          <UButton
            v-if="order.inventory && can('user_inventory_read')"
            :to="localePath(`/admin/shop/inventory/${order.inventory.id}`)"
            size="sm"
            color="neutral"
            variant="soft"
            icon="i-lucide-package-check"
          >
            {{ t('adminShop.inventory.view') }}
          </UButton>
        </div>

        <p v-if="!order.inventory" class="mt-4 text-sm text-muted">
          {{ t('adminShop.orders.noInventory') }}
        </p>

        <dl v-else class="mt-4 grid gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.orders.inventoryStatus') }}
            </dt>
            <dd class="mt-1">
              <UBadge
                :color="
                  order.inventory.status === 'available'
                    ? 'success'
                    : order.inventory.status === 'redeemed'
                      ? 'primary'
                      : 'neutral'
                "
                variant="subtle"
                size="sm"
              >
                {{ t(`shop.inventoryStatuses.${order.inventory.status}`) }}
              </UBadge>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.orders.redemptionCode') }}
            </dt>
            <dd class="mt-1 font-mono" dir="ltr">
              {{ order.inventory.redemptionCode ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.expiresAt') }}
            </dt>
            <dd class="mt-1">
              {{
                order.inventory.expiresAt
                  ? d(new Date(order.inventory.expiresAt), 'short')
                  : '—'
              }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.redeemedAt') }}
            </dt>
            <dd class="mt-1">
              {{
                order.inventory.redeemedAt
                  ? d(new Date(order.inventory.redeemedAt), 'short')
                  : '—'
              }}
            </dd>
          </div>
        </dl>
      </UCard>
    </div>

    <UModal
      v-model:open="refundOpen"
      :title="t('adminShop.orders.refundTitle')"
      :description="
        t('adminShop.orders.refundDescription', {
          points: n(order.totalPoints),
          customer:
            order.customer.fullName ||
            order.customer.phone ||
            order.customer.email ||
            '',
        })
      "
    >
      <template #body>
        <div class="space-y-4">
          <UAlert
            v-if="refundError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="refundError"
          />
          <UFormField
            :label="t('adminShop.orders.refundNote')"
            name="refundNote"
          >
            <UTextarea
              v-model="refundDescription"
              :rows="3"
              class="w-full"
              :placeholder="t('adminShop.orders.refundNotePlaceholder')"
              data-testid="admin-order-refund-note"
            />
          </UFormField>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="refunding"
            @click="refundOpen = false"
          >
            {{ t('roles.actions.cancel') }}
          </UButton>
          <UButton
            color="error"
            :loading="refunding"
            data-testid="admin-order-refund-confirm"
            @click="confirmRefund"
          >
            {{ t('adminShop.orders.refundSubmit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
