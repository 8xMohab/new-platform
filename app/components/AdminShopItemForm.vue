<script setup lang="ts">
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type { MediaSelection } from '#shared/types/media'
import { MAX_SHOP_ITEM_EXPIRY_DAYS } from '#shared/validation/shop'
import type {
  AdminShopItem,
  SaveShopItemPayload,
  ShopItemStatus,
  ShopItemType,
} from '#shared/types/shop'

interface TranslationDraft {
  name: string
  description: string
  redemptionInstructions: string
}

type TranslationDrafts = Record<SupportedLocale, TranslationDraft>

const props = withDefaults(
  defineProps<{
    item?: AdminShopItem | null
    submitLabel: string
    cancelTo: string
    submitting?: boolean
    errorMessage?: string | null
  }>(),
  {
    item: null,
    submitting: false,
    errorMessage: null,
  },
)

const emit = defineEmits<{
  submit: [payload: SaveShopItemPayload]
}>()

const { t } = useI18n()

const typeValues: ShopItemType[] = [
  'coupon',
  'voucher',
  'gift_card',
  'physical_item',
  'other',
]
const statusValues: ShopItemStatus[] = ['active', 'inactive', 'discontinued']

const typeItems = computed(() =>
  typeValues.map((value) => ({
    value,
    label: t(`shop.itemTypes.${value}`),
  })),
)
const statusItems = computed(() =>
  statusValues.map((value) => ({
    value,
    label: t(`shop.itemStatuses.${value}`),
  })),
)

function createDrafts(): TranslationDrafts {
  return Object.fromEntries(
    supportedLocales.map(({ code }) => [
      code,
      { name: '', description: '', redemptionInstructions: '' },
    ]),
  ) as TranslationDrafts
}

const drafts = ref<TranslationDrafts>(createDrafts())
const imageSelection = ref<MediaSelection | null>(null)
const type = ref<ShopItemType>('coupon')
const status = ref<ShopItemStatus>('active')
const price = ref('0')
const trackStock = ref(false)
const stock = ref('0')
const expiryEnabled = ref(false)
const expiryDays = ref('30')
const localError = ref<string | null>(null)

watch(
  () => props.item,
  (item) => {
    const next = createDrafts()

    if (item) {
      for (const translation of item.translations) {
        next[translation.locale] = {
          name: translation.name,
          description: translation.description,
          redemptionInstructions: translation.redemptionInstructions,
        }
      }
    }

    drafts.value = next
    imageSelection.value = item?.imageUrl
      ? {
          id: item.imageMediaId,
          url: item.imageUrl,
          alt: item.imageAlt,
        }
      : null
    type.value = item?.type ?? 'coupon'
    status.value = item?.status ?? 'active'
    price.value = item ? String(item.price) : '0'
    trackStock.value = item ? item.stock !== null : false
    stock.value = item?.stock !== null && item ? String(item.stock) : '0'
    expiryEnabled.value = item?.expiryEnabled ?? false
    expiryDays.value = item?.expiryEnabled ? String(item.expiryDays) : '30'
  },
  { immediate: true },
)

const displayedError = computed(() => localError.value ?? props.errorMessage)

function buildPayload(): SaveShopItemPayload | null {
  const priceInput = String(price.value ?? '').trim()
  const parsedPrice = Number(priceInput)

  if (priceInput === '' || !Number.isInteger(parsedPrice) || parsedPrice < 0) {
    localError.value = t('adminShop.form.invalidPrice')

    return null
  }

  let parsedStock: number | null = null

  if (trackStock.value) {
    const stockInput = String(stock.value ?? '').trim()
    parsedStock = Number(stockInput)

    if (
      stockInput === '' ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      localError.value = t('adminShop.form.invalidStock')

      return null
    }
  }

  let parsedExpiryDays = 0

  if (expiryEnabled.value) {
    const expiryInput = String(expiryDays.value ?? '').trim()
    parsedExpiryDays = Number(expiryInput)

    if (
      expiryInput === '' ||
      !Number.isInteger(parsedExpiryDays) ||
      parsedExpiryDays < 1 ||
      parsedExpiryDays > MAX_SHOP_ITEM_EXPIRY_DAYS
    ) {
      localError.value = t('adminShop.form.invalidExpiryDays')

      return null
    }
  }

  const selection = imageSelection.value
  const legacyImageUrl =
    selection && !selection.id ? selection.url?.trim() : null

  if (legacyImageUrl) {
    try {
      const url = new URL(legacyImageUrl)

      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Invalid protocol')
      }
    } catch {
      localError.value = t('adminShop.errors.mediaInvalid')

      return null
    }
  }

  const translations: SaveShopItemPayload['translations'] = []

  for (const { code } of supportedLocales) {
    const draft = drafts.value[code]
    const name = draft.name.trim()
    const description = draft.description.trim()
    const redemptionInstructions = draft.redemptionInstructions.trim()

    if (!name && !description && !redemptionInstructions) {
      continue
    }

    if (!name || !description) {
      localError.value = t('adminShop.form.invalidTranslation', {
        locale: t(`locales.${code}`),
      })

      return null
    }

    translations.push({
      locale: code,
      name,
      description,
      redemptionInstructions,
    })
  }

  if (!translations.some((translation) => translation.locale === 'en')) {
    localError.value = t('adminShop.form.translationRequired')

    return null
  }

  return {
    type: type.value,
    status: status.value,
    price: parsedPrice,
    stock: parsedStock,
    expiryEnabled: expiryEnabled.value,
    expiryDays: parsedExpiryDays,
    imageMediaId: selection?.id ?? null,
    imageUrl: legacyImageUrl || null,
    translations,
  }
}

function handleSubmit() {
  if (props.submitting) {
    return
  }

  localError.value = null
  const payload = buildPayload()

  if (payload) {
    emit('submit', payload)
  }
}
</script>

<template>
  <form class="space-y-6" novalidate @submit.prevent="handleSubmit">
    <UAlert
      v-if="displayedError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :description="displayedError"
    />

    <UCard>
      <div class="grid gap-5 sm:grid-cols-2">
        <UFormField
          :label="t('adminShop.form.image')"
          name="imageMediaId"
          class="sm:col-span-2"
        >
          <div class="max-w-md">
            <Suspense>
              <LazyMediaPicker
                v-model="imageSelection"
                test-id="shop-item-image"
              />
              <template #fallback>
                <div aria-busy="true">
                  <USkeleton class="h-10 w-full rounded-md" />
                  <p class="sr-only" role="status">{{ t('common.loading') }}</p>
                </div>
              </template>
            </Suspense>
          </div>
        </UFormField>

        <UFormField :label="t('adminShop.form.type')" name="type">
          <USelect
            v-model="type"
            :items="typeItems"
            class="w-full"
            data-testid="shop-item-type"
          />
        </UFormField>

        <UFormField :label="t('adminShop.form.status')" name="status">
          <USelect
            v-model="status"
            :items="statusItems"
            class="w-full"
            data-testid="shop-item-status"
          />
        </UFormField>

        <UFormField :label="t('adminShop.form.price')" name="price">
          <UInput
            v-model="price"
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            class="w-full"
            data-testid="shop-item-price"
          />
        </UFormField>

        <div class="space-y-3">
          <UCheckbox
            v-model="trackStock"
            :label="t('adminShop.form.trackStock')"
            data-testid="shop-item-track-stock"
          />
          <UFormField
            v-if="trackStock"
            :label="t('adminShop.form.stock')"
            name="stock"
          >
            <UInput
              v-model="stock"
              type="number"
              min="0"
              step="1"
              inputmode="numeric"
              class="w-full"
              data-testid="shop-item-stock"
            />
          </UFormField>
          <p v-else class="text-xs leading-5 text-muted">
            {{ t('adminShop.form.stockUntrackedHint') }}
          </p>
        </div>

        <div class="space-y-3">
          <UCheckbox
            v-model="expiryEnabled"
            :label="t('adminShop.form.expiryEnabled')"
            data-testid="shop-item-expiry-enabled"
          />
          <UFormField
            v-if="expiryEnabled"
            :label="t('adminShop.form.expiryDays')"
            name="expiryDays"
            :hint="t('adminShop.form.expiryDaysHint')"
          >
            <UInput
              v-model="expiryDays"
              type="number"
              min="1"
              step="1"
              inputmode="numeric"
              class="w-full"
              data-testid="shop-item-expiry-days"
            />
          </UFormField>
        </div>
      </div>
    </UCard>

    <UCard v-for="{ code } in supportedLocales" :key="code">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-semibold">{{ t(`locales.${code}`) }}</h2>
            <p class="mt-1 text-sm text-muted">
              {{ t('adminShop.form.translationHint') }}
            </p>
          </div>
          <UBadge color="neutral" variant="subtle" size="sm">
            {{ code }}
          </UBadge>
        </div>
      </template>

      <div class="grid gap-5">
        <UFormField :label="t('adminShop.form.name')" :name="`${code}-name`">
          <UInput
            v-model="drafts[code].name"
            class="w-full"
            :data-testid="`shop-item-${code}-name`"
          />
        </UFormField>

        <UFormField
          :label="t('adminShop.form.description')"
          :name="`${code}-description`"
        >
          <UTextarea
            v-model="drafts[code].description"
            :rows="4"
            autoresize
            class="w-full"
            :data-testid="`shop-item-${code}-description`"
          />
        </UFormField>

        <UFormField
          :label="t('adminShop.form.redemptionInstructions')"
          :name="`${code}-redemption-instructions`"
        >
          <UTextarea
            v-model="drafts[code].redemptionInstructions"
            :rows="4"
            autoresize
            class="w-full"
            :data-testid="`shop-item-${code}-instructions`"
          />
        </UFormField>
      </div>
    </UCard>

    <div class="flex flex-wrap gap-3">
      <UButton
        type="submit"
        icon="i-lucide-save"
        :loading="submitting"
        data-testid="shop-item-submit"
      >
        {{ submitLabel }}
      </UButton>
      <UButton :to="cancelTo" color="neutral" variant="ghost">
        {{ t('common.cancel') }}
      </UButton>
    </div>
  </form>
</template>
