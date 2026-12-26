<script setup lang="ts">
import type { CustomerLoyaltyTransaction } from '#shared/types/shop'

definePageMeta({
  middleware: 'auth',
})

const { t, d, n, locale, localeProperties } = useI18n()
const localePath = useLocalePath()
const { user } = usePermissions()
const getErrorMessage = useApiError()

const {
  data: transactions,
  pending,
  error,
  refresh,
} = useLazyFetch<CustomerLoyaltyTransaction[]>('/api/account/transactions', {
  query: { locale },
})

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

useSeoMeta({ title: () => t('shop.transactions.metaTitle') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/account')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('shop.actions.backToAccount') }}
    </UButton>

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-primary">
          {{ t('shop.transactions.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">
          {{ t('shop.transactions.title') }}
        </h1>
        <p class="mt-2 max-w-2xl leading-7 text-muted">
          {{ t('shop.transactions.description') }}
        </p>
      </div>
      <UCard :ui="{ body: 'px-5 py-3' }">
        <p class="text-xs text-muted">
          {{ t('shop.transactions.balanceLabel') }}
        </p>
        <p class="mt-1 text-2xl font-bold text-primary">
          {{ n(user?.availablePoints ?? 0) }}
        </p>
      </UCard>
    </div>

    <div
      v-if="pending && !transactions?.length"
      class="mt-8 space-y-3"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <USkeleton v-for="index in 5" :key="index" class="h-20 rounded-lg" />
    </div>

    <UAlert
      v-else-if="error"
      class="mt-8"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="t('shop.transactions.errorTitle')"
      :description="getErrorMessage(error)"
    >
      <template #actions>
        <UButton color="error" variant="soft" @click="refresh()">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="!transactions?.length"
      class="mt-8 rounded-lg border border-dashed border-default px-6 py-16 text-center"
    >
      <span
        class="mx-auto flex size-12 items-center justify-center rounded-xl bg-elevated text-dimmed"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-coins" class="size-6" />
      </span>
      <p class="mt-4 font-medium">{{ t('shop.transactions.emptyTitle') }}</p>
      <p class="mt-1 text-sm leading-6 text-muted">
        {{ t('shop.transactions.emptyDescription') }}
      </p>
    </div>

    <ul v-else class="mt-8 space-y-3">
      <li
        v-for="entry in transactions"
        :key="entry.id"
        class="rounded-lg bg-default p-4 ring ring-default"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ t(`shop.ledgerTypes.${entry.type}`) }}
              </UBadge>
              <span class="text-xs text-muted">
                {{ d(new Date(entry.createdAt), 'short') }}
              </span>
            </div>
            <p class="mt-2 text-sm font-medium">
              {{ entry.shopItemName || entry.description || entry.id }}
            </p>
            <p
              v-if="entry.description && entry.shopItemName"
              class="mt-1 text-sm text-muted"
            >
              {{ entry.description }}
            </p>
            <div class="mt-1 flex flex-wrap gap-2 text-xs text-muted">
              <span v-if="entry.shopOrderId" class="font-mono">
                {{
                  t('shop.transactions.orderReference', {
                    id: entry.shopOrderId,
                  })
                }}
              </span>
              <span v-if="entry.claimId" class="font-mono">
                {{
                  t('shop.transactions.claimReference', { id: entry.claimId })
                }}
              </span>
            </div>
          </div>

          <div class="text-end">
            <p
              class="text-lg font-bold"
              :class="
                entry.direction === 'credit' ? 'text-success' : 'text-error'
              "
              dir="ltr"
            >
              {{ entry.direction === 'credit' ? '+' : '-'
              }}{{ n(entry.points) }}
            </p>
            <p class="text-xs text-muted">
              {{ t(`shop.ledgerDirections.${entry.direction}`) }}
            </p>
          </div>
        </div>
      </li>
    </ul>
  </UContainer>
</template>
