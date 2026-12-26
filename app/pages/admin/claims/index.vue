<script setup lang="ts">
definePageMeta({
  requiredPermission: 'verifications_read',
})

const { t } = useI18n()
const { can } = usePermissions()

const canRevoke = computed(() => can('verifications_revoke'))
const listKey = ref(0)

function onBulkCompleted() {
  listKey.value += 1
}

useSeoMeta({ title: () => t('claims.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.claims') }]"
    />

    <p class="text-sm font-medium text-primary">
      {{ t('claims.management.eyebrow') }}
    </p>
    <h1 class="mt-1 text-3xl font-bold tracking-tight">
      {{ t('claims.management.title') }}
    </h1>
    <p class="mt-2 max-w-2xl leading-7 text-muted">
      {{ t('claims.management.description') }}
    </p>

    <div v-if="canRevoke" class="mt-8">
      <AdminBulkOperation
        :title="t('claims.bulk.title')"
        :description="t('claims.bulk.description')"
        :actions="['revoke_claim', 'unrevoke_claim']"
        test-id="claims-bulk-revoke"
        @completed="onBulkCompleted"
      />
    </div>

    <div class="mt-8">
      <AdminClaimsList :key="listKey" />
    </div>
  </UContainer>
</template>
