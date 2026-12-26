<script setup lang="ts">
import type { AdminShopItem } from '#shared/types/shop'
import { pickTranslation } from '#shared/utils/translation'

definePageMeta({
  requiredPermission: 'shop_items_read',
})

const route = useRoute()
const { t, d, n, locale } = useI18n()
const localePath = useLocalePath()
const { can } = usePermissions()
const toast = useToast()
const getErrorMessage = useApiError()

const itemId = computed(() => String(route.params.id ?? ''))

const pageRequest = useLazyFetch<AdminShopItem>(
  () => `/api/admin/shop/items/${encodeURIComponent(itemId.value)}`,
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

const displayName = computed(
  () =>
    (item.value
      ? pickTranslation(item.value.translations, locale.value)?.name
      : null) ?? '',
)

const statusColor = computed(() => {
  if (item.value?.status === 'active') {
    return 'success'
  }

  return item.value?.status === 'discontinued' ? 'warning' : 'neutral'
})

const deleting = ref(false)
const deleteOpen = ref(false)
const deleteError = ref<string | null>(null)

function askDelete() {
  deleteError.value = null
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!item.value || deleting.value) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    await $fetch(`/api/admin/shop/items/${encodeURIComponent(item.value.id)}`, {
      method: 'DELETE',
    })
    deleteOpen.value = false
    toast.add({
      title: t('adminShop.messages.deleted'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
    await navigateTo(localePath('/admin/shop/items'))
  } catch (error) {
    deleteError.value = getErrorMessage(error)
  } finally {
    deleting.value = false
  }
}

const archiving = ref(false)
const archiveOpen = ref(false)
const archiveError = ref<string | null>(null)

function askArchive() {
  archiveError.value = null
  archiveOpen.value = true
}

async function confirmArchive() {
  if (!item.value || archiving.value) {
    return
  }

  archiving.value = true
  archiveError.value = null

  try {
    await $fetch(
      `/api/admin/shop/items/${encodeURIComponent(item.value.id)}/archive`,
      { method: 'POST' },
    )
    archiveOpen.value = false
    await refresh()
    toast.add({
      title: t('adminShop.messages.archived'),
      color: 'success',
      icon: 'i-lucide-circle-check',
    })
  } catch (error) {
    archiveError.value = getErrorMessage(error)
  } finally {
    archiving.value = false
  }
}

useSeoMeta({
  title: () => displayName.value || t('adminShop.detail.metaTitle'),
})
</script>

<template>
  <AppPageSkeleton v-if="pending && !item" variant="detail" />
  <UContainer v-else-if="item" class="py-12">
    <AppBreadcrumbs
      :items="[
        { label: t('adminShop.title'), to: '/admin/shop' },
        { label: t('navigation.items.shopItems'), to: '/admin/shop/items' },
        { label: displayName },
      ]"
    />

    <div class="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-primary">
          {{ t('adminShop.detail.eyebrow') }}
        </p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
          {{ displayName }}
        </h1>
        <div class="mt-3 flex flex-wrap gap-2">
          <UBadge :color="statusColor" variant="subtle">
            {{ t(`shop.itemStatuses.${item.status}`) }}
          </UBadge>
          <UBadge color="neutral" variant="subtle">
            {{ t(`shop.itemTypes.${item.type}`) }}
          </UBadge>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-if="item.status === 'active'"
          :to="localePath(`/shop/${item.id}`)"
          color="neutral"
          variant="soft"
          icon="i-lucide-external-link"
        >
          {{ t('adminShop.detail.publicLink') }}
        </UButton>
        <UButton
          v-if="can('shop_items_update')"
          :to="localePath(`/admin/shop/items/${item.id}/edit`)"
          icon="i-lucide-pencil"
        >
          {{ t('roles.actions.edit') }}
        </UButton>
        <UButton
          v-if="can('shop_items_archive') && item.status !== 'inactive'"
          color="neutral"
          variant="soft"
          icon="i-lucide-archive"
          @click="askArchive"
        >
          {{ t('adminShop.archive.submit') }}
        </UButton>
        <UButton
          v-if="can('shop_items_delete')"
          color="error"
          variant="soft"
          icon="i-lucide-trash-2"
          @click="askDelete"
        >
          {{ t('adminShop.delete.submit') }}
        </UButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-2">
      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.detail.detailsTitle') }}
        </h2>

        <div
          v-if="item.imageUrl"
          class="mt-4 max-w-sm overflow-hidden rounded-lg"
        >
          <ShopItemImage
            :src="item.imageUrl"
            :alt="item.imageAlt ?? displayName"
          />
        </div>

        <dl class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.price') }}
            </dt>
            <dd class="mt-1 font-semibold text-primary">
              {{ t('adminShop.items.pointsPrice', { points: n(item.price) }) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.stock') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{
                item.stock === null
                  ? t('adminShop.detail.stockUntracked')
                  : item.stock <= 0
                    ? t('adminShop.detail.outOfStock')
                    : t('adminShop.detail.availableStock', {
                        count: n(item.stock),
                      })
              }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('adminShop.detail.type') }}</dt>
            <dd class="mt-1 font-medium">
              {{ t(`shop.itemTypes.${item.type}`) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.expiry') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{
                item.expiryEnabled
                  ? t('adminShop.detail.expiryDays', {
                      days: n(item.expiryDays),
                    })
                  : t('adminShop.detail.expiryDisabled')
              }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.status') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ t(`shop.itemStatuses.${item.status}`) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.createdLabel') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(item.createdAt), 'short') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">
              {{ t('adminShop.detail.updatedLabel') }}
            </dt>
            <dd class="mt-1 font-medium">
              {{ d(new Date(item.updatedAt), 'short') }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold">
          {{ t('adminShop.detail.translationsTitle') }}
        </h2>

        <div v-if="!item.translations.length" class="mt-4 text-sm text-muted">
          {{ t('adminShop.detail.noTranslations') }}
        </div>

        <div v-else class="mt-4 space-y-4">
          <div
            v-for="translation in item.translations"
            :key="translation.locale"
            class="rounded-lg border border-default p-4"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-semibold">{{ translation.name }}</h3>
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ t(`locales.${translation.locale}`) }}
              </UBadge>
            </div>
            <p class="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
              {{ translation.description }}
            </p>
            <div
              v-if="translation.redemptionInstructions"
              class="mt-3 border-t border-default pt-3"
            >
              <p class="text-xs font-medium text-muted">
                {{ t('adminShop.form.redemptionInstructions') }}
              </p>
              <p class="mt-1 whitespace-pre-line text-sm leading-6">
                {{ translation.redemptionInstructions }}
              </p>
            </div>
          </div>
        </div>
      </UCard>
    </div>

    <UModal
      v-model:open="archiveOpen"
      :title="t('adminShop.archive.title')"
      :description="t('adminShop.archive.description', { name: displayName })"
    >
      <template #body>
        <UAlert
          v-if="archiveError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="archiveError"
        />
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="archiveOpen = false">
            {{ t('roles.actions.cancel') }}
          </UButton>
          <UButton
            :loading="archiving"
            icon="i-lucide-archive"
            @click="confirmArchive"
          >
            {{ t('adminShop.archive.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="deleteOpen"
      :title="t('adminShop.delete.title')"
      :description="t('adminShop.delete.description', { name: displayName })"
    >
      <template #body>
        <UAlert
          v-if="deleteError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="deleteError"
        />
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton color="neutral" variant="ghost" @click="deleteOpen = false">
            {{ t('roles.actions.cancel') }}
          </UButton>
          <UButton color="error" :loading="deleting" @click="confirmDelete">
            {{ t('adminShop.delete.submit') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>
