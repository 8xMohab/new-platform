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
      <UButton :to="localePath('/shop')" icon="i-lucide-shopping-bag">
        {{ t('navigation.items.shop') }}
      </UButton>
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
