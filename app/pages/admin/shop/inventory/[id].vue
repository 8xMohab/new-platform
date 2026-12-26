<script setup lang="ts">
import type { AdminInventoryItem, InventoryStatus } from '#shared/types/shop'

definePageMeta({
  requiredPermission: 'user_inventory_read',
})

const route = useRoute()
const { t, d, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const inventoryId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminInventoryItem>(
  () => `/api/admin/shop/inventory/${encodeURIComponent(inventoryId.value)}`,
  { query: { locale } },
)
const { data: item, pending, error: loadError, refresh } = pageRequest

if (import.meta.server) {
  await pageRequest
  if (loadError.value || !item.value) {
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

const statusItems = computed(() =>
  (['available', 'redeemed', 'expired', 'revoked'] as InventoryStatus[]).map(
    (value) => ({ value, label: t(`shop.inventoryStatuses.${value}`) }),
  ),
)

const editStatus = ref<InventoryStatus>('available')
const editCode = ref('')
const editExpiresAt = ref('')
const clearExpiry = ref(false)
const saving = ref(false)
const saveError = ref<string | null>(null)

watch(
  item,
  (value) => {
    if (!value) {
      return
    }

    editStatus.value = value.status
    editCode.value = value.redemptionCode ?? ''
    editExpiresAt.value = value.expiresAt ? value.expiresAt.slice(0, 10) : ''
    clearExpiry.value = false
  },
  { immediate: true },
)

async function saveInventory() {
  if (!item.value || saving.value) {
    return
  }

  saving.value = true
  saveError.value = null

  try {
    await $fetch(
      `/api/admin/shop/inventory/${encodeURIComponent(item.value.id)}`,
      {
        method: 'PUT',
        query: { locale: locale.value },
        body: {
          status: editStatus.value,
          redemptionCode: editCode.value.trim() || null,
          expiresAt: clearExpiry.value ? null : editExpiresAt.value || null,
        },
      },
    )
    await refresh()
    toast.add({
      title: t('adminShop.messages.inventoryUpdated'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    saveError.value = getErrorMessage(error, 'errors.validation')
  } finally {
    saving.value = false
  }
}

useSeoMeta({
  title: () => item.value?.itemName || t('adminShop.inventoryDetail.metaTitle'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !item" variant="form" />
  <UContainer v-else-if="item" class="py-12">
    <UButton
      :to="localePath('/admin/shop/inventory')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('adminShop.inventory.back') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.inventoryDetail.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ item.itemName || t('adminShop.inventoryDetail.title') }}
        </h1>
        <div class="mt-3 flex flex-wrap gap-2">
          <UBadge
            :color="
              item.status === 'available'
                ? 'success'
                : item.status === 'redeemed'
                  ? 'primary'
                  : 'neutral'
            "
            variant="subtle"
          >
            {{ t(`shop.inventoryStatuses.${item.status}`) }}
          </UBadge>
          <UBadge color="neutral" variant="subtle">
            {{ t(`shop.itemTypes.${item.itemType}`) }}
          </UBadge>
        </div>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.inventoryDetail.detailsTitle') }}
        </h2>
        <div class="mt-4 max-w-xs overflow-hidden rounded-lg">
          <ShopItemImage :src="item.itemImageUrl" :alt="item.itemName" />
        </div>
        <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventoryDetail.redemptionCode') }}
            </dt>
            <dd class="mt-1 font-mono font-semibold" dir="ltr">
              {{ item.redemptionCode ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.acquiredAt') }}
            </dt>
            <dd class="mt-1">{{ d(new Date(item.acquiredAt), 'long') }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.expiresAt') }}
            </dt>
            <dd class="mt-1">
              {{ item.expiresAt ? d(new Date(item.expiresAt), 'long') : '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.redeemedAt') }}
            </dt>
            <dd class="mt-1">
              {{ item.redeemedAt ? d(new Date(item.redeemedAt), 'long') : '—' }}
            </dd>
          </div>
          <div v-if="can('shop_orders_read')" class="sm:col-span-2">
            <dt class="text-xs text-muted">
              {{ t('adminShop.inventory.order') }}
            </dt>
            <dd class="mt-1 font-mono text-xs">
              <NuxtLink
                :to="localePath(`/admin/shop/orders/${item.orderId}`)"
                class="text-primary hover:underline"
              >
                {{ item.orderId }}
              </NuxtLink>
            </dd>
          </div>
        </dl>

        <div class="mt-5 border-t border-default pt-4">
          <h3 class="text-sm font-semibold">
            {{ t('adminShop.inventoryDetail.instructions') }}
          </h3>
          <p
            v-if="item.redemptionInstructions"
            class="mt-2 whitespace-pre-line text-sm leading-6 text-muted"
          >
            {{ item.redemptionInstructions }}
          </p>
          <p v-else class="mt-2 text-sm text-muted">
            {{ t('adminShop.inventoryDetail.noInstructions') }}
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.inventoryDetail.customerTitle') }}
        </h2>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.name') }}</dt>
            <dd class="mt-1 font-medium">
              <NuxtLink
                v-if="can('users_read')"
                :to="localePath(`/admin/users/${item.customer.id}`)"
                class="text-primary hover:underline"
              >
                {{ item.customer.fullName || t('claims.detail.notSet') }}
              </NuxtLink>
              <span v-else>{{
                item.customer.fullName || t('claims.detail.notSet')
              }}</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('claims.detail.phone') }}</dt>
            <dd class="mt-1 font-mono" dir="ltr">
              {{ item.customer.phone ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('profile.fields.email') }}</dt>
            <dd class="mt-1 break-all" dir="ltr">
              {{ item.customer.email ?? '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('account.labels.points') }}</dt>
            <dd class="mt-1 font-semibold">
              {{ item.customer.availablePoints }}
            </dd>
          </div>
        </dl>

        <div
          v-if="can('user_inventory_update')"
          class="mt-6 space-y-4 border-t border-default pt-5"
        >
          <div>
            <h3 class="text-lg font-semibold">
              {{ t('adminShop.inventoryDetail.updateTitle') }}
            </h3>
            <p class="mt-1 text-sm text-muted">
              {{ t('adminShop.inventoryDetail.updateDescription') }}
            </p>
          </div>

          <UAlert
            v-if="saveError"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="saveError"
          />

          <UFormField
            :label="t('adminShop.inventoryDetail.status')"
            name="status"
          >
            <USelect
              v-model="editStatus"
              :items="statusItems"
              class="w-full"
              data-testid="admin-inventory-status"
            />
          </UFormField>

          <UFormField
            :label="t('adminShop.inventoryDetail.redemptionCode')"
            name="redemptionCode"
          >
            <UInput
              v-model="editCode"
              dir="ltr"
              class="w-full"
              data-testid="admin-inventory-code"
            />
          </UFormField>

          <UFormField
            :label="t('adminShop.inventoryDetail.expiresAt')"
            name="expiresAt"
          >
            <UInput
              v-model="editExpiresAt"
              type="date"
              class="w-full"
              :disabled="clearExpiry"
              data-testid="admin-inventory-expires"
            />
          </UFormField>

          <UCheckbox
            v-model="clearExpiry"
            :label="t('adminShop.inventoryDetail.clearExpiry')"
            data-testid="admin-inventory-clear-expiry"
          />

          <UButton
            :loading="saving"
            icon="i-lucide-save"
            data-testid="admin-inventory-save"
            @click="saveInventory"
          >
            {{ t('adminShop.inventoryDetail.save') }}
          </UButton>
        </div>
      </UCard>
    </div>
  </UContainer>
</template>
