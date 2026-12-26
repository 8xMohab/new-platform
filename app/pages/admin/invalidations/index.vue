<script setup lang="ts">
definePageMeta({
  requiredPermission: 'verifications_read',
})

const { t } = useI18n()
const { can } = usePermissions()

const canManage = computed(() => can('tokens_revoke'))
const listKey = ref(0)

function onBulkCompleted() {
  listKey.value += 1
}

useSeoMeta({ title: () => t('invalidations.management.title') })
</script>

<template>
  <UContainer class="py-12">
    <AppBreadcrumbs
      class="mb-6"
      :items="[{ label: t('navigation.items.invalidations') }]"
    />

    <p class="text-sm font-medium text-primary">
      {{ t('invalidations.management.eyebrow') }}
    </p>
    <h1 class="mt-1 text-3xl font-bold tracking-tight">
      {{ t('invalidations.management.title') }}
    </h1>
    <p class="mt-2 max-w-2xl leading-7 text-muted">
      {{ t('invalidations.management.description') }}
    </p>

    <div v-if="canManage" class="mt-8">
      <AdminBulkOperation
        :title="t('invalidations.bulk.title')"
        :description="t('invalidations.bulk.description')"
        :actions="['invalidate', 'delete_invalidation']"
        test-id="invalidations-bulk"
        @completed="onBulkCompleted"
      />
    </div>

    <div class="mt-8">
      <AdminInvalidationsList :key="listKey" />
    </div>
  </UContainer>
</template>
