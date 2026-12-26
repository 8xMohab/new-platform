import { desc, eq, inArray } from 'drizzle-orm'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminShopItem,
  AdminShopItemTranslation,
} from '#shared/types/shop'
import type {
  CreateShopItemInput,
  ListAdminShopItemsQuery,
  UpdateShopItemInput,
} from '#shared/validation/shop'
import { getDb } from '../db'
import { media, shopItems, shopItemTranslations } from '../db/schema'
import { isForeignKeyViolation } from '../utils/db-error'
import { buildMediaUrl } from '../utils/r2'

function sortTranslations(
  translations: AdminShopItemTranslation[],
): AdminShopItemTranslation[] {
  const order = new Map(
    supportedLocales.map(({ code }, index) => [code, index] as const),
  )

  return translations.sort(
    (first, second) =>
      (order.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

async function assertMediaExists(
  tx: Pick<ReturnType<typeof getDb>, 'select'>,
  mediaId: string,
): Promise<void> {
  const [row] = await tx
    .select({ id: media.id })
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1)

  if (!row) {
    throwApiError(400, 'SHOP_MEDIA_INVALID')
  }
}

function assertTranslationsIncludeFallback(
  translations: CreateShopItemInput['translations'],
): void {
  if (
    !translations.some((translation) => translation.locale === fallbackLocale)
  ) {
    throwApiError(400, 'SHOP_TRANSLATION_REQUIRED')
  }
}

function normalizeImageUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function normalizeInstructions(
  value: string | null | undefined,
): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function translationValues(
  itemId: string,
  translations: CreateShopItemInput['translations'],
) {
  return translations.map((translation) => ({
    shopItemId: itemId,
    locale: translation.locale,
    name: translation.name,
    description: translation.description,
    redemptionInstructions: normalizeInstructions(
      translation.redemptionInstructions,
    ),
  }))
}

async function loadTranslations(
  itemIds: string[],
): Promise<Map<string, AdminShopItemTranslation[]>> {
  const map = new Map<string, AdminShopItemTranslation[]>()

  if (!itemIds.length) {
    return map
  }

  const rows = await getDb()
    .select({
      shopItemId: shopItemTranslations.shopItemId,
      locale: shopItemTranslations.locale,
      name: shopItemTranslations.name,
      description: shopItemTranslations.description,
      redemptionInstructions: shopItemTranslations.redemptionInstructions,
    })
    .from(shopItemTranslations)
    .where(inArray(shopItemTranslations.shopItemId, itemIds))

  for (const row of rows) {
    const list = map.get(row.shopItemId) ?? []

    list.push({
      locale: row.locale as SupportedLocale,
      name: row.name,
      description: row.description,
      redemptionInstructions: row.redemptionInstructions ?? '',
    })
    map.set(row.shopItemId, list)
  }

  for (const [id, list] of map) {
    map.set(id, sortTranslations(list))
  }

  return map
}

function mapAdminItem(
  row: {
    item: typeof shopItems.$inferSelect
    mediaKey: string | null
    imageAlt: string | null
  },
  translations: AdminShopItemTranslation[],
): AdminShopItem {
  return {
    id: row.item.id,
    type: row.item.type,
    status: row.item.status,
    price: row.item.price,
    stock: row.item.stock,
    expiryEnabled: row.item.expiryEnabled,
    expiryDays: row.item.expiryDays,
    imageMediaId: row.item.imageMediaId,
    imageUrl: row.mediaKey ? buildMediaUrl(row.mediaKey) : row.item.imageUrl,
    imageAlt: row.mediaKey ? (row.imageAlt ?? null) : null,
    createdAt: row.item.createdAt.toISOString(),
    updatedAt: row.item.updatedAt.toISOString(),
    translations,
  }
}

export async function listAdminShopItems(
  query: ListAdminShopItemsQuery = {},
): Promise<AdminShopItem[]> {
  const rows = await getDb()
    .select({
      item: shopItems,
      mediaKey: media.key,
      imageAlt: media.alt,
    })
    .from(shopItems)
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .orderBy(desc(shopItems.updatedAt), desc(shopItems.createdAt))

  const translations = await loadTranslations(rows.map((row) => row.item.id))
  const term = query.search?.toLocaleLowerCase()
  const result = rows.map((row) =>
    mapAdminItem(row, translations.get(row.item.id) ?? []),
  )

  return result.filter((item) => {
    if (query.status && item.status !== query.status) {
      return false
    }

    if (query.type && item.type !== query.type) {
      return false
    }

    if (!term) {
      return true
    }

    return [
      item.type,
      item.status,
      ...item.translations.flatMap((translation) => [
        translation.name,
        translation.description,
        translation.redemptionInstructions,
      ]),
    ].some((value) => value.toLocaleLowerCase().includes(term))
  })
}

export async function getAdminShopItem(
  itemId: string,
): Promise<AdminShopItem | null> {
  const [row] = await getDb()
    .select({
      item: shopItems,
      mediaKey: media.key,
      imageAlt: media.alt,
    })
    .from(shopItems)
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .where(eq(shopItems.id, itemId))
    .limit(1)

  if (!row) {
    return null
  }

  const translations = await loadTranslations([row.item.id])

  return mapAdminItem(row, translations.get(row.item.id) ?? [])
}

export async function createAdminShopItem(
  actor: AuthUser,
  input: CreateShopItemInput,
): Promise<{ id: string }> {
  assertTranslationsIncludeFallback(input.translations)

  return getDb().transaction(async (tx) => {
    if (input.imageMediaId) {
      await assertMediaExists(tx, input.imageMediaId)
    }

    const [created] = await tx
      .insert(shopItems)
      .values({
        createdBy: actor.id,
        updatedBy: actor.id,
        type: input.type,
        status: input.status ?? 'active',
        price: input.price,
        stock: input.stock ?? null,
        expiryEnabled: input.expiryEnabled ?? false,
        expiryDays: input.expiryEnabled ? (input.expiryDays ?? 0) : 0,
        imageMediaId: input.imageMediaId ?? null,
        imageUrl: input.imageMediaId ? null : normalizeImageUrl(input.imageUrl),
      })
      .returning({ id: shopItems.id })

    if (!created) {
      throw new Error('Inserting the shop item returned no row.')
    }

    await tx
      .insert(shopItemTranslations)
      .values(translationValues(created.id, input.translations))

    return { id: created.id }
  })
}

export async function updateAdminShopItem(
  actor: AuthUser,
  itemId: string,
  input: UpdateShopItemInput,
): Promise<AdminShopItem> {
  assertTranslationsIncludeFallback(input.translations)

  await getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(shopItems)
      .where(eq(shopItems.id, itemId))
      .limit(1)
      .for('update')

    if (!existing) {
      throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
    }

    const nextMediaId =
      input.imageMediaId === undefined
        ? existing.imageMediaId
        : input.imageMediaId

    if (nextMediaId) {
      await assertMediaExists(tx, nextMediaId)
    }

    const nextImageUrl = nextMediaId
      ? null
      : input.imageUrl !== undefined
        ? normalizeImageUrl(input.imageUrl)
        : existing.imageUrl
    const nextExpiryEnabled = input.expiryEnabled ?? existing.expiryEnabled
    const nextExpiryDays = nextExpiryEnabled
      ? input.expiryDays !== undefined
        ? input.expiryDays
        : existing.expiryDays
      : 0

    await tx
      .update(shopItems)
      .set({
        updatedBy: actor.id,
        type: input.type,
        status: input.status ?? existing.status,
        price: input.price,
        stock: input.stock === undefined ? existing.stock : input.stock,
        expiryEnabled: nextExpiryEnabled,
        expiryDays: nextExpiryDays,
        imageMediaId: nextMediaId,
        imageUrl: nextImageUrl,
      })
      .where(eq(shopItems.id, itemId))

    await tx
      .delete(shopItemTranslations)
      .where(eq(shopItemTranslations.shopItemId, itemId))

    await tx
      .insert(shopItemTranslations)
      .values(translationValues(itemId, input.translations))
  })

  const updated = await getAdminShopItem(itemId)

  if (!updated) {
    throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
  }

  return updated
}

export async function archiveAdminShopItem(
  actor: AuthUser,
  itemId: string,
): Promise<void> {
  const [updated] = await getDb()
    .update(shopItems)
    .set({
      status: 'inactive',
      updatedBy: actor.id,
    })
    .where(eq(shopItems.id, itemId))
    .returning({ id: shopItems.id })

  if (!updated) {
    throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
  }
}

export async function deleteAdminShopItem(itemId: string): Promise<void> {
  try {
    const [deleted] = await getDb()
      .delete(shopItems)
      .where(eq(shopItems.id, itemId))
      .returning({ id: shopItems.id })

    if (!deleted) {
      throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
    }
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      throwApiError(409, 'SHOP_ITEMS_HAS_RECORDS')
    }

    throw error
  }
}
