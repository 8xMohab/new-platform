import { randomBytes } from 'node:crypto'
import { and, desc, eq, isNotNull, lte, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  CustomerInventoryItem,
  CustomerLoyaltyTransaction,
  CustomerShopOrder,
  PublicShopItem,
  PublicShopItemDetail,
  ShopOrderStatus,
} from '#shared/types/shop'
import { PUBLIC_SHOP_ITEMS_LIMIT } from '#shared/validation/shop'
import { getDb } from '../db'
import {
  loyaltyTransactions,
  media,
  shopItems,
  shopOrders,
  shopItemTranslations,
  userInventory,
  users,
} from '../db/schema'
import { localized } from '../utils/localized'
import { buildMediaUrl } from '../utils/r2'
import { createNotification } from './notifications'

function resolveImage(
  mediaKey: string | null | undefined,
  legacyImageUrl: string | null | undefined,
): string | null {
  return mediaKey ? buildMediaUrl(mediaKey) : (legacyImageUrl ?? null)
}

function isAvailable(stock: number | null): boolean {
  return stock === null || stock > 0
}

/** Marks available inventory rows whose expiry has passed as expired. */
export async function expireOverdueInventory(): Promise<void> {
  await getDb()
    .update(userInventory)
    .set({ status: 'expired' })
    .where(
      and(
        eq(userInventory.status, 'available'),
        isNotNull(userInventory.expiresAt),
        lte(userInventory.expiresAt, new Date()),
      ),
    )
}

export async function listPublicShopItems(
  locale: SupportedLocale,
): Promise<PublicShopItem[]> {
  const active = alias(shopItemTranslations, 'public_shop_item_active')
  const fallback = alias(shopItemTranslations, 'public_shop_item_fallback')

  const rows = await getDb()
    .select({
      id: shopItems.id,
      name: localized(active.name, fallback.name, 'name'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      type: shopItems.type,
      price: shopItems.price,
      stock: shopItems.stock,
      expiryEnabled: shopItems.expiryEnabled,
      expiryDays: shopItems.expiryDays,
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
      mediaKey: media.key,
      imageAlt: media.alt,
      legacyImageUrl: shopItems.imageUrl,
    })
    .from(shopItems)
    .leftJoin(
      active,
      and(eq(active.shopItemId, shopItems.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.shopItemId, shopItems.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .where(and(eq(shopItems.status, 'active'), isNotNull(fallback.shopItemId)))
    .orderBy(desc(shopItems.createdAt), desc(shopItems.id))
    .limit(PUBLIC_SHOP_ITEMS_LIMIT)

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: resolveImage(row.mediaKey, row.legacyImageUrl),
    imageAlt: row.mediaKey ? (row.imageAlt ?? null) : null,
    type: row.type,
    price: row.price,
    stock: row.stock,
    expiryEnabled: row.expiryEnabled,
    expiryDays: row.expiryDays,
    available: isAvailable(row.stock),
    locale: row.locale,
  }))
}

export async function getPublicShopItem(
  itemId: string,
  locale: SupportedLocale,
): Promise<PublicShopItemDetail | null> {
  const active = alias(shopItemTranslations, 'public_shop_detail_active')
  const fallback = alias(shopItemTranslations, 'public_shop_detail_fallback')

  const [row] = await getDb()
    .select({
      id: shopItems.id,
      name: localized(active.name, fallback.name, 'name'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      redemptionInstructions: localized(
        active.redemptionInstructions,
        fallback.redemptionInstructions,
        'redemptionInstructions',
      ),
      type: shopItems.type,
      price: shopItems.price,
      stock: shopItems.stock,
      expiryEnabled: shopItems.expiryEnabled,
      expiryDays: shopItems.expiryDays,
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
      mediaKey: media.key,
      imageAlt: media.alt,
      legacyImageUrl: shopItems.imageUrl,
    })
    .from(shopItems)
    .leftJoin(
      active,
      and(eq(active.shopItemId, shopItems.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.shopItemId, shopItems.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .where(
      and(
        eq(shopItems.id, itemId),
        eq(shopItems.status, 'active'),
        isNotNull(fallback.shopItemId),
      ),
    )
    .limit(1)

  if (!row) {
    return null
  }

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    redemptionInstructions: row.redemptionInstructions ?? null,
    imageUrl: resolveImage(row.mediaKey, row.legacyImageUrl),
    imageAlt: row.mediaKey ? (row.imageAlt ?? null) : null,
    type: row.type,
    price: row.price,
    stock: row.stock,
    expiryEnabled: row.expiryEnabled,
    expiryDays: row.expiryDays,
    available: isAvailable(row.stock),
    locale: row.locale,
  }
}

export async function listCustomerShopOrders(
  userId: string,
  locale: SupportedLocale,
): Promise<CustomerShopOrder[]> {
  await expireOverdueInventory()

  const active = alias(shopItemTranslations, 'customer_order_active')
  const fallback = alias(shopItemTranslations, 'customer_order_fallback')

  const rows = await getDb()
    .select({
      id: shopOrders.id,
      shopItemId: shopOrders.shopItemId,
      itemName: localized(active.name, fallback.name, 'item_name'),
      itemType: shopItems.type,
      mediaKey: media.key,
      imageAlt: media.alt,
      legacyImageUrl: shopItems.imageUrl,
      totalPoints: shopOrders.totalPoints,
      status: shopOrders.status,
      createdAt: shopOrders.createdAt,
      inventoryId: userInventory.id,
      inventoryStatus: userInventory.status,
      redemptionCode: userInventory.redemptionCode,
      expiresAt: userInventory.expiresAt,
      redeemedAt: userInventory.redeemedAt,
    })
    .from(shopOrders)
    .innerJoin(shopItems, eq(shopOrders.shopItemId, shopItems.id))
    .leftJoin(
      active,
      and(eq(active.shopItemId, shopItems.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.shopItemId, shopItems.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .leftJoin(userInventory, eq(userInventory.shopOrderId, shopOrders.id))
    .where(eq(shopOrders.userId, userId))
    .orderBy(desc(shopOrders.createdAt), desc(shopOrders.id))
    .limit(500)

  return rows.map((row) => ({
    id: row.id,
    shopItemId: row.shopItemId,
    itemName: row.itemName ?? '',
    itemType: row.itemType,
    itemImageUrl: resolveImage(row.mediaKey, row.legacyImageUrl),
    totalPoints: row.totalPoints,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    inventory: row.inventoryId
      ? {
          id: row.inventoryId,
          status: row.inventoryStatus!,
          redemptionCode:
            row.inventoryStatus === 'redeemed' ? row.redemptionCode : null,
          expiresAt: row.expiresAt?.toISOString() ?? null,
          redeemedAt: row.redeemedAt?.toISOString() ?? null,
        }
      : null,
  }))
}

export async function listCustomerInventory(
  userId: string,
  locale: SupportedLocale,
): Promise<CustomerInventoryItem[]> {
  await expireOverdueInventory()

  const active = alias(shopItemTranslations, 'customer_inventory_active')
  const fallback = alias(shopItemTranslations, 'customer_inventory_fallback')

  const rows = await getDb()
    .select({
      id: userInventory.id,
      orderId: userInventory.shopOrderId,
      shopItemId: userInventory.shopItemId,
      itemName: localized(active.name, fallback.name, 'item_name'),
      itemType: shopItems.type,
      mediaKey: media.key,
      imageAlt: media.alt,
      legacyImageUrl: shopItems.imageUrl,
      redemptionInstructions: localized(
        active.redemptionInstructions,
        fallback.redemptionInstructions,
        'redemption_instructions',
      ),
      status: userInventory.status,
      redemptionCode: userInventory.redemptionCode,
      acquiredAt: userInventory.acquiredAt,
      expiresAt: userInventory.expiresAt,
      redeemedAt: userInventory.redeemedAt,
    })
    .from(userInventory)
    .innerJoin(shopItems, eq(userInventory.shopItemId, shopItems.id))
    .leftJoin(
      active,
      and(eq(active.shopItemId, shopItems.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.shopItemId, shopItems.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .leftJoin(media, eq(shopItems.imageMediaId, media.id))
    .where(eq(userInventory.userId, userId))
    .orderBy(desc(userInventory.acquiredAt), desc(userInventory.id))
    .limit(500)

  return rows.map((row) => ({
    id: row.id,
    orderId: row.orderId,
    shopItemId: row.shopItemId,
    itemName: row.itemName ?? '',
    itemType: row.itemType,
    itemImageUrl: resolveImage(row.mediaKey, row.legacyImageUrl),
    redemptionInstructions: row.redemptionInstructions ?? null,
    status: row.status,
    redemptionCode: row.status === 'redeemed' ? row.redemptionCode : null,
    acquiredAt: row.acquiredAt.toISOString(),
    expiresAt: row.expiresAt?.toISOString() ?? null,
    redeemedAt: row.redeemedAt?.toISOString() ?? null,
  }))
}

export async function listCustomerTransactions(
  userId: string,
  locale: SupportedLocale,
): Promise<CustomerLoyaltyTransaction[]> {
  const active = alias(shopItemTranslations, 'customer_ledger_active')
  const fallback = alias(shopItemTranslations, 'customer_ledger_fallback')

  const rows = await getDb()
    .select({
      id: loyaltyTransactions.id,
      direction: loyaltyTransactions.direction,
      type: loyaltyTransactions.type,
      points: loyaltyTransactions.points,
      description: loyaltyTransactions.description,
      createdAt: loyaltyTransactions.createdAt,
      claimId: loyaltyTransactions.claimId,
      shopOrderId: loyaltyTransactions.shopOrderId,
      shopItemName: localized(active.name, fallback.name, 'shop_item_name'),
    })
    .from(loyaltyTransactions)
    .leftJoin(shopOrders, eq(loyaltyTransactions.shopOrderId, shopOrders.id))
    .leftJoin(shopItems, eq(shopOrders.shopItemId, shopItems.id))
    .leftJoin(
      active,
      and(eq(active.shopItemId, shopItems.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.shopItemId, shopItems.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .where(eq(loyaltyTransactions.userId, userId))
    .orderBy(desc(loyaltyTransactions.createdAt), desc(loyaltyTransactions.id))
    .limit(500)

  return rows.map((row) => ({
    id: row.id,
    direction: row.direction,
    type: row.type,
    points: row.points,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
    claimId: row.claimId,
    shopOrderId: row.shopOrderId,
    shopItemName: row.shopItemName ?? null,
  }))
}

export interface RedeemShopItemResult {
  order: {
    id: string
    shopItemId: string
    totalPoints: number
    status: ShopOrderStatus
    createdAt: string
  }
  inventory: {
    id: string
    status: 'available'
    acquiredAt: string
    expiresAt: string | null
    redeemedAt: string | null
  }
  remainingPoints: number
}

/**
 * Redeems one shop item for the signed-in customer. Points, stock, order,
 * inventory, ledger entry, and notification succeed or fail atomically.
 */
export async function redeemShopItem(
  actor: AuthUser,
  itemId: string,
): Promise<RedeemShopItemResult> {
  if (actor.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  return getDb().transaction(async (tx) => {
    // Lock the customer before the shop item to match admin refund ordering
    // and avoid deadlocks between concurrent purchases and refunds.
    const [customer] = await tx
      .select({
        id: users.id,
        staff: users.staff,
        status: users.status,
        availablePoints: users.availablePoints,
      })
      .from(users)
      .where(eq(users.id, actor.id))
      .limit(1)
      .for('update')

    if (!customer || customer.staff) {
      throwApiError(403, 'AUTH_FORBIDDEN')
    }

    if (customer.status !== 'active') {
      throwApiError(403, 'AUTH_ACCOUNT_INACTIVE')
    }

    const [item] = await tx
      .select({
        id: shopItems.id,
        type: shopItems.type,
        status: shopItems.status,
        price: shopItems.price,
        stock: shopItems.stock,
        expiryEnabled: shopItems.expiryEnabled,
        expiryDays: shopItems.expiryDays,
      })
      .from(shopItems)
      .where(eq(shopItems.id, itemId))
      .limit(1)
      .for('update')

    if (!item) {
      throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
    }

    if (item.status !== 'active') {
      throwApiError(409, 'SHOP_ITEM_UNAVAILABLE')
    }

    if (item.stock !== null && item.stock <= 0) {
      throwApiError(409, 'SHOP_OUT_OF_STOCK')
    }

    if (customer.availablePoints < item.price) {
      throwApiError(409, 'SHOP_INSUFFICIENT_POINTS', {
        required: item.price,
        available: customer.availablePoints,
      })
    }

    if (item.stock !== null) {
      await tx
        .update(shopItems)
        .set({ stock: item.stock - 1 })
        .where(eq(shopItems.id, item.id))
    }

    const remainingPoints = customer.availablePoints - item.price

    await tx
      .update(users)
      .set({ availablePoints: remainingPoints })
      .where(eq(users.id, customer.id))

    const [order] = await tx
      .insert(shopOrders)
      .values({
        createdBy: actor.id,
        userId: customer.id,
        shopItemId: item.id,
        totalPoints: item.price,
        status: 'completed',
      })
      .returning({
        id: shopOrders.id,
        createdAt: shopOrders.createdAt,
      })

    if (!order) {
      throw new Error('Inserting the shop order returned no row.')
    }

    const redemptionCode = randomBytes(5).toString('hex').toUpperCase()
    const expiresAt =
      item.expiryEnabled && item.expiryDays > 0
        ? new Date(Date.now() + item.expiryDays * 24 * 60 * 60 * 1000)
        : null
    const [inventory] = await tx
      .insert(userInventory)
      .values({
        userId: customer.id,
        shopItemId: item.id,
        shopOrderId: order.id,
        status: 'available',
        redemptionCode,
        expiresAt,
      })
      .returning({
        id: userInventory.id,
        status: userInventory.status,
        redemptionCode: userInventory.redemptionCode,
        acquiredAt: userInventory.acquiredAt,
        expiresAt: userInventory.expiresAt,
        redeemedAt: userInventory.redeemedAt,
      })

    if (!inventory) {
      throw new Error('Inserting the inventory row returned no row.')
    }

    if (item.price > 0) {
      await tx.insert(loyaltyTransactions).values({
        userId: customer.id,
        direction: 'debit',
        type: 'shop_purchase',
        points: item.price,
        shopOrderId: order.id,
        createdBy: actor.id,
      })
    }

    await createNotification(tx, {
      userId: customer.id,
      type: 'shop.order_created',
      data: {
        orderId: order.id,
        shopItemId: item.id,
        points: item.price,
      },
    })

    return {
      order: {
        id: order.id,
        shopItemId: item.id,
        totalPoints: item.price,
        status: 'completed',
        createdAt: order.createdAt.toISOString(),
      },
      inventory: {
        id: inventory.id,
        status: 'available',
        acquiredAt: inventory.acquiredAt.toISOString(),
        expiresAt: inventory.expiresAt?.toISOString() ?? null,
        redeemedAt: inventory.redeemedAt?.toISOString() ?? null,
      },
      remainingPoints,
    }
  })
}

export interface RedeemInventoryResult {
  id: string
  status: 'redeemed'
  redemptionCode: string
  redeemedAt: string
}

export async function redeemInventoryItem(
  actor: AuthUser,
  inventoryId: string,
): Promise<RedeemInventoryResult> {
  if (actor.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  await expireOverdueInventory()

  return getDb().transaction(async (tx) => {
    const [row] = await tx
      .select({
        id: userInventory.id,
        status: userInventory.status,
        redemptionCode: userInventory.redemptionCode,
        expiresAt: userInventory.expiresAt,
      })
      .from(userInventory)
      .where(
        and(
          eq(userInventory.id, inventoryId),
          eq(userInventory.userId, actor.id),
        ),
      )
      .limit(1)
      .for('update')

    if (!row) {
      throwApiError(404, 'INVENTORY_NOT_FOUND')
    }

    if (row.status === 'expired') {
      throwApiError(409, 'INVENTORY_EXPIRED')
    }

    if (row.status !== 'available') {
      throwApiError(409, 'INVENTORY_NOT_AVAILABLE')
    }

    if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
      throwApiError(409, 'INVENTORY_EXPIRED')
    }

    const redemptionCode =
      row.redemptionCode ?? randomBytes(5).toString('hex').toUpperCase()
    const [updated] = await tx
      .update(userInventory)
      .set({
        status: 'redeemed',
        redemptionCode,
        redeemedAt: new Date(),
      })
      .where(eq(userInventory.id, row.id))
      .returning({
        id: userInventory.id,
        status: userInventory.status,
        redemptionCode: userInventory.redemptionCode,
        redeemedAt: userInventory.redeemedAt,
      })

    if (!updated || !updated.redeemedAt) {
      throw new Error('Redeeming the inventory item returned no row.')
    }

    return {
      id: updated.id,
      status: 'redeemed',
      redemptionCode: updated.redemptionCode ?? redemptionCode,
      redeemedAt: updated.redeemedAt.toISOString(),
    }
  })
}
