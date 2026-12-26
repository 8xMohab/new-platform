<script setup lang="ts">
import type { CustomerInventoryItem, InventoryStatus } from '#shared/types/shop'

definePageMeta({
  middleware: 'auth',
})

const { t, d, locale } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const getErrorMessage = useApiError()

const {
  data: items,
  pending,
  error,
  refresh,
} = useLazyFetch<CustomerInventoryItem[]>('/api/account/inventory', {
  query: { locale },
})

function statusColor(
  status: InventoryStatus,
): 'success' | 'primary' | 'warning' | 'neutral' {
  if (status === 'available') {
    return 'success'
  }

  if (status === 'expired') {
    return 'warning'
  }

  return status === 'redeemed' ? 'primary' : 'neutral'
}

const redeemingId = ref<string | null>(null)
const actionError = ref<string | null>(null)
const revealOpen = ref(false)
const redeemReveal = ref<{
  itemName: string
  code: string
  instructions: string | null
} | null>(null)

async function redeemItem(item: CustomerInventoryItem) {
  if (redeemingId.value) {
    return
  }

  redeemingId.value = item.id
  actionError.value = null

  try {
    const result = await $fetch<{
      id: string
      status: 'redeemed'
      redemptionCode: string
      redeemedAt: string
    }>(`/api/account/inventory/${encodeURIComponent(item.id)}/redeem`, {
      method: 'POST',
    })
    await refresh()
    redeemReveal.value = {
      itemName: item.itemName,
      code: result.redemptionCode,
      instructions: item.redemptionInstructions,
    }
    revealOpen.value = true
    toast.add({
      title: t('shop.inventory.redeemSuccess'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (errorValue) {
    actionError.value = getErrorMessage(errorValue, 'errors.validation')
  } finally {
    redeemingId.value = null
  }
}

async function copySecret() {
  if (!redeemReveal.value?.code) {
    return
  }

  try {
    await navigator.clipboard.writeText(redeemReveal.value.code)
    toast.add({
      title: t('shop.inventory.codeCopied'),
      color: 'success',
      icon: 'i-lucide-copy',
    })
  } catch {
    // Clipboard access can be unavailable in insecure contexts.
  }
}

useSeoMeta({ title: () => t('shop.inventory.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs :items="[{ label: t('shop.inventory.title') }]" />

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('shop.inventory.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('shop.inventory.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('shop.inventory.description') }}
        </p>
      </div>
      <UButton
        :to="localePath('/shop/orders')"
        color="neutral"
        variant="soft"
        icon="i-lucide-receipt-text"
      >
        {{ t('shop.actions.viewOrders') }}
      </UButton>
    </div>

    <UAlert
      v-if="actionError"
      class="mt-6"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="actionError"
    />

    <div
      v-if="pending && !items?.length"
      class="mt-8 grid gap-4 lg:grid-cols-2"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 4" :key="index" class="h-56 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('shop.inventory.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!items?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-package-check" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('shop.inventory.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('shop.inventory.emptyDescription') }}
      </p>
      <UButton class="mt-5" :to="localePath('/shop')" icon="i-lucide-gift">
        {{ t('shop.actions.backToShop') }}
      </UButton>
    </div>

    <ul v-else class="mt-8 grid gap-4 lg:grid-cols-2">
      <li
        v-for="item in items"
        :key="item.id"
        class="rounded-lg bg-default p-4 ring ring-default sm:p-5"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div class="w-full overflow-hidden rounded-lg sm:w-36">
            <ShopItemImage :src="item.itemImageUrl" :alt="item.itemName" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="min-w-0">
                <h2 class="truncate text-lg font-semibold">
                  <NuxtLink
                    :to="localePath(`/shop/${item.shopItemId}`)"
                    class="hover:underline"
                  >
                    {{ item.itemName }}
                  </NuxtLink>
                </h2>
                <p class="mt-1 text-xs text-muted">
                  {{
                    t('shop.inventory.acquiredAt', {
                      date: d(new Date(item.acquiredAt), 'short'),
                    })
                  }}
                </p>
              </div>
              <UBadge :color="statusColor(item.status)" variant="subtle">
                {{ t(`shop.inventoryStatuses.${item.status}`) }}
              </UBadge>
            </div>

            <div class="mt-3 space-y-1 text-xs text-muted">
              <p v-if="item.expiresAt">
                {{
                  t('shop.inventory.expiresAt', {
                    date: d(new Date(item.expiresAt), 'short'),
                  })
                }}
              </p>
              <p v-if="item.redeemedAt">
                {{
                  t('shop.inventory.redeemedAt', {
                    date: d(new Date(item.redeemedAt), 'short'),
                  })
                }}
              </p>
              <p class="font-mono" dir="ltr">{{ item.orderId }}</p>
            </div>

            <div
              v-if="item.status === 'redeemed' && item.redemptionCode"
              class="mt-3 rounded-lg border border-primary/40 bg-primary/5 px-3 py-2"
            >
              <p class="text-xs text-muted">
                {{ t('shop.inventory.redemptionCode') }}
              </p>
              <p
                class="mt-1 font-mono font-semibold tracking-wider text-highlighted"
                dir="ltr"
                :data-testid="`inventory-code-${item.id}`"
              >
                {{ item.redemptionCode }}
              </p>
            </div>
            <div
              v-else-if="item.status === 'available'"
              class="mt-3 rounded-lg border border-dashed border-default bg-elevated/40 px-3 py-2"
            >
              <p class="text-xs text-muted">
                {{ t('shop.inventory.secretLabel') }}
              </p>
              <p class="mt-1 font-mono text-lg tracking-[0.35em] text-muted">
                ••••••
              </p>
              <p class="mt-1 text-xs text-muted">
                {{ t('shop.inventory.secretHidden') }}
              </p>
            </div>

            <div v-if="item.redemptionInstructions" class="mt-3">
              <p class="text-xs font-medium text-muted">
                {{ t('shop.inventory.instructionsTitle') }}
              </p>
              <p class="mt-1 whitespace-pre-line text-sm leading-6">
                {{ item.redemptionInstructions }}
              </p>
            </div>

            <UButton
              v-if="item.status === 'available'"
              class="mt-4"
              size="sm"
              icon="i-lucide-check-check"
              :loading="redeemingId === item.id"
              :disabled="Boolean(redeemingId)"
              :data-testid="`inventory-redeem-${item.id}`"
              @click="redeemItem(item)"
            >
              {{ t('shop.inventory.redeemAction') }}
            </UButton>
          </div>
        </div>
      </li>
    </ul>

    <UModal
      v-model:open="revealOpen"
      :title="t('shop.inventory.redeemSuccessTitle')"
      :description="t('shop.inventory.redeemSuccessDescription')"
    >
      <template #body>
        <div v-if="redeemReveal" class="space-y-4">
          <div
            class="rounded-lg border border-dashed border-primary/50 bg-primary/5 p-4 text-center"
          >
            <p class="text-xs font-medium text-muted">
              {{ t('shop.inventory.redemptionCode') }} ·
              {{ redeemReveal.itemName }}
            </p>
            <p
              class="mt-3 font-mono text-2xl font-bold tracking-widest break-all text-primary"
              dir="ltr"
              data-testid="inventory-revealed-secret"
            >
              {{ redeemReveal.code }}
            </p>
            <UButton
              class="mt-3"
              size="sm"
              color="neutral"
              variant="soft"
              icon="i-lucide-copy"
              data-testid="inventory-copy-secret"
              @click="copySecret"
            >
              {{ t('shop.inventory.copyCode') }}
            </UButton>
          </div>

          <div v-if="redeemReveal.instructions">
            <p class="text-xs font-medium text-muted">
              {{ t('shop.inventory.instructionsTitle') }}
            </p>
            <p class="mt-1 whitespace-pre-line text-sm leading-6">
              {{ redeemReveal.instructions }}
            </p>
          </div>

          <div class="flex justify-end">
            <UButton
              color="neutral"
              variant="soft"
              data-testid="inventory-reveal-close"
              @click="revealOpen = false"
            >
              {{ t('common.close') }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
