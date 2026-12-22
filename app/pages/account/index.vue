<script setup lang="ts">
const { t, n } = useI18n()
const localePath = useLocalePath()
const { user } = usePermissions()
const { displayName } = useAuthDisplay()

useSeoMeta({
  title: () => t('account.meta.title'),
  description: () => t('account.meta.description'),
})
</script>

<template>
  <UContainer class="py-12">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('account.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('account.title', { name: displayName }) }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('account.description') }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          :to="localePath('/account/profile')"
          icon="i-lucide-user-pen"
          color="neutral"
          variant="soft"
        >
          {{ t('account.profileAction') }}
        </UButton>
        <UButton :to="localePath('/shop')" icon="i-lucide-shopping-bag">
          {{ t('navigation.items.shop') }}
        </UButton>
        <UButton
          :to="localePath('/shop/orders')"
          color="neutral"
          variant="soft"
          icon="i-lucide-receipt-text"
        >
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
        <UButton
          :to="localePath('/account/transactions')"
          color="neutral"
          variant="soft"
          icon="i-lucide-coins"
        >
          {{ t('shop.actions.viewTransactions') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <UCard>
        <p class="text-sm text-muted">{{ t('account.labels.points') }}</p>
        <p class="mt-2 text-3xl font-bold text-primary">
          {{ n(user?.availablePoints ?? 0) }}
        </p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">{{ t('account.labels.phone') }}</p>
        <p class="mt-2 text-lg font-semibold" dir="ltr">
          {{ user?.phone ?? t('account.values.notSet') }}
        </p>
      </UCard>

      <UCard>
        <p class="text-sm text-muted">
          {{ t('account.labels.registration') }}
        </p>
        <p class="mt-2 text-lg font-semibold">
          {{
            user ? t(`auth.registrationStatus.${user.registrationStatus}`) : ''
          }}
        </p>
      </UCard>
    </div>
  </UContainer>
</template>
