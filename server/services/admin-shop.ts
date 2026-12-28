import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminInventoryItem,
  AdminLoyaltyTransaction,
  AdminShopOrder,
  AdminShopOverview,
  CustomerShopOption,
  ShopCustomerSummary,
} from '#shared/types/shop'
import type {
  ListAdminInventoryQuery,
  ListAdminShopOrdersQuery,
  ListAdminTransactionsQuery,
  ManualLoyaltyAdjustmentInput,
  RefundShopOrderInput,
  UpdateInventoryInput,
} from '#shared/validation/shop'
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
import { expireOverdueInventory } from './shop'

function searchPattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, (character) => `\\${character}`)}%`
}

function resolveImage(
  mediaKey: string | null | undefined,
  legacyImageUrl: string | null | undefined,
): string | null {
  return mediaKey ? buildMediaUrl(mediaKey) : (legacyImageUrl ?? null)
}

function customerSummary(row: {
  customerId: string
  customerFullName: string | null
  customerPhone: string | null
  customerAvailablePoints: number
}): ShopCustomerSummary {
  return {
    id: row.customerId,
    fullName: row.customerFullName,
    email: null,
    phone: row.customerPhone,
    availablePoints: row.customerAvailablePoints,
  }
}

export async function getAdminShopOverview(): Promise<AdminShopOverview> {
  await expireOverdueInventory()
  const db = getDb()

  const [
    itemTotal,
    itemActive,
    itemOutOfStock,
    orderTotal,
    orderCompleted,
    orderRefunded,
    inventoryTotal,
    inventoryAvailable,
    inventoryRedeemed,
    transactionRows,
  ] = await Promise.all([
    db.select({ value: count().mapWith(Number) }).from(shopItems),
    db
      .select({ value: count().mapWith(Number) })
      .from(shopItems)
      .where(eq(shopItems.status, 'active')),
    db
      .select({ value: count().mapWith(Number) })
      .from(shopItems)
      .where(eq(shopItems.stock, 0)),
    db.select({ value: count().mapWith(Number) }).from(shopOrders),
    db
      .select({ value: count().mapWith(Number) })
      .from(shopOrders)
      .where(eq(shopOrders.status, 'completed')),
    db
      .select({ value: count().mapWith(Number) })
      .from(shopOrders)
      .where(eq(shopOrders.status, 'refunded')),
    db.select({ value: count().mapWith(Number) }).from(userInventory),
    db
      .select({ value: count().mapWith(Number) })
      .from(userInventory)
      .where(eq(userInventory.status, 'available')),
    db
      .select({ value: count().mapWith(Number) })
      .from(userInventory)
      .where(eq(userInventory.status, 'redeemed')),
    db
      .select({
        total: count().mapWith(Number),
        creditPoints: sql<number>`coalesce(sum(case when ${loyaltyTransactions.direction} = 'credit' then ${loyaltyTransactions.points} else 0 end), 0)::int`,
        debitPoints: sql<number>`coalesce(sum(case when ${loyaltyTransactions.direction} = 'debit' then ${loyaltyTransactions.points} else 0 end), 0)::int`,
      })
      .from(loyaltyTransactions),
  ])

  return {
    items: {
      total: itemTotal[0]?.value ?? 0,
      active: itemActive[0]?.value ?? 0,
      outOfStock: itemOutOfStock[0]?.value ?? 0,
    },
    orders: {
      total: orderTotal[0]?.value ?? 0,
      completed: orderCompleted[0]?.value ?? 0,
      refunded: orderRefunded[0]?.value ?? 0,
    },
    inventory: {
      total: inventoryTotal[0]?.value ?? 0,
      available: inventoryAvailable[0]?.value ?? 0,
      redeemed: inventoryRedeemed[0]?.value ?? 0,
    },
    transactions: {
      total: transactionRows[0]?.total ?? 0,
      creditPoints: transactionRows[0]?.creditPoints ?? 0,
      debitPoints: transactionRows[0]?.debitPoints ?? 0,
    },
  }
}

async function queryAdminOrders(
  locale: SupportedLocale,
  orderId?: string,
  filters?: ListAdminShopOrdersQuery,
): Promise<AdminShopOrder[]> {
  await expireOverdueInventory()
  const active = alias(shopItemTranslations, 'admin_order_item_active')
  const fallback = alias(shopItemTranslations, 'admin_order_item_fallback')
  const pattern = filters?.search ? searchPattern(filters.search) : null

  const rows = await getDb()
    .select({
      orderId: shopOrders.id,
      orderStatus: shopOrders.status,
      orderTotalPoints: shopOrders.totalPoints,
      orderCreatedAt: shopOrders.createdAt,
      itemId: shopItems.id,
      itemType: shopItems.type,
      itemMediaKey: media.key,
      itemLegacyImageUrl: shopItems.imageUrl,
      itemName: localized(active.name, fallback.name, 'item_name'),
      customerId: users.id,
      customerFullName: users.fullName,
      customerPhone: users.phone,
      customerAvailablePoints: users.availablePoints,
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
    .innerJoin(users, eq(shopOrders.userId, users.id))
    .leftJoin(userInventory, eq(userInventory.shopOrderId, shopOrders.id))
    .where(
      and(
        orderId ? eq(shopOrders.id, orderId) : undefined,
        filters?.status ? eq(shopOrders.status, filters.status) : undefined,
        pattern
          ? or(
              sql`${shopOrders.id}::text ilike ${pattern}`,
              sql`coalesce(${active.name}, ${fallback.name}) ilike ${pattern}`,
              ilike(users.fullName, pattern),
              ilike(users.phone, pattern),
            )
          : undefined,
      ),
    )
    .orderBy(desc(shopOrders.createdAt), desc(shopOrders.id))
    .limit(orderId ? 1 : 500)

  return rows.map((row) => ({
    id: row.orderId,
    status: row.orderStatus,
    totalPoints: row.orderTotalPoints,
    createdAt: row.orderCreatedAt.toISOString(),
    customer: customerSummary(row),
    item: {
      id: row.itemId,
      name: row.itemName ?? '',
      type: row.itemType,
      imageUrl: resolveImage(row.itemMediaKey, row.itemLegacyImageUrl),
    },
    inventory: row.inventoryId
      ? {
          id: row.inventoryId,
          status: row.inventoryStatus!,
          redemptionCode: row.redemptionCode,
          expiresAt: row.expiresAt?.toISOString() ?? null,
          redeemedAt: row.redeemedAt?.toISOString() ?? null,
        }
      : null,
  }))
}

export async function listAdminShopOrders(
  query: ListAdminShopOrdersQuery,
  locale: SupportedLocale,
): Promise<AdminShopOrder[]> {
  return queryAdminOrders(locale, undefined, query)
}

export async function getAdminShopOrder(
  orderId: string,
  locale: SupportedLocale,
): Promise<AdminShopOrder | null> {
  const [order] = await queryAdminOrders(locale, orderId)

  return order ?? null
}

function normalizeDescription(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

export async function refundShopOrder(
  actor: AuthUser,
  orderId: string,
  input: RefundShopOrderInput,
): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, orderId))
      .limit(1)
      .for('update')

    if (!order) {
      throwApiError(404, 'SHOP_ORDERS_NOT_FOUND')
    }

    if (order.status === 'refunded') {
      throwApiError(409, 'SHOP_ORDERS_ALREADY_REFUNDED')
    }

    if (order.status === 'cancelled') {
      throwApiError(409, 'SHOP_ORDERS_NOT_REFUNDABLE')
    }

    const [customer] = await tx
      .select({ id: users.id, availablePoints: users.availablePoints })
      .from(users)
      .where(eq(users.id, order.userId))
      .limit(1)
      .for('update')

    if (!customer) {
      throwApiError(404, 'USERS_NOT_FOUND')
    }

    const [item] = await tx
      .select({ id: shopItems.id, stock: shopItems.stock })
      .from(shopItems)
      .where(eq(shopItems.id, order.shopItemId))
      .limit(1)
      .for('update')

    await tx
      .update(shopOrders)
      .set({ status: 'refunded' })
      .where(eq(shopOrders.id, order.id))

    await tx
      .update(users)
      .set({ availablePoints: customer.availablePoints + order.totalPoints })
      .where(eq(users.id, customer.id))

    if (item && item.stock !== null) {
      await tx
        .update(shopItems)
        .set({ stock: item.stock + 1 })
        .where(eq(shopItems.id, item.id))
    }

    await tx
      .update(userInventory)
      .set({ status: 'revoked' })
      .where(eq(userInventory.shopOrderId, order.id))

    if (order.totalPoints > 0) {
      await tx.insert(loyaltyTransactions).values({
        userId: customer.id,
        direction: 'credit',
        type: 'shop_refund',
        points: order.totalPoints,
        shopOrderId: order.id,
        createdBy: actor.id,
        description: normalizeDescription(input.description),
      })
    }

    await createNotification(tx, {
      userId: customer.id,
      type: 'shop.order_refunded',
      data: {
        orderId: order.id,
        shopItemId: order.shopItemId,
        points: order.totalPoints,
      },
    })
  })
}

async function queryAdminInventory(
  locale: SupportedLocale,
  inventoryId?: string,
  filters?: ListAdminInventoryQuery,
): Promise<AdminInventoryItem[]> {
  await expireOverdueInventory()
  const active = alias(shopItemTranslations, 'admin_inventory_active')
  const fallback = alias(shopItemTranslations, 'admin_inventory_fallback')
  const pattern = filters?.search ? searchPattern(filters.search) : null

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
      customerId: users.id,
      customerFullName: users.fullName,
      customerPhone: users.phone,
      customerAvailablePoints: users.availablePoints,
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
    .innerJoin(users, eq(userInventory.userId, users.id))
    .where(
      and(
        inventoryId ? eq(userInventory.id, inventoryId) : undefined,
        filters?.status ? eq(userInventory.status, filters.status) : undefined,
        pattern
          ? or(
              sql`coalesce(${active.name}, ${fallback.name}) ilike ${pattern}`,
              ilike(userInventory.redemptionCode, pattern),
              ilike(users.fullName, pattern),
              ilike(users.phone, pattern),
              sql`${userInventory.id}::text ilike ${pattern}`,
              sql`${userInventory.shopOrderId}::text ilike ${pattern}`,
            )
          : undefined,
      ),
    )
    .orderBy(desc(userInventory.acquiredAt), desc(userInventory.id))
    .limit(inventoryId ? 1 : 500)

  return rows.map((row) => ({
    id: row.id,
    orderId: row.orderId,
    shopItemId: row.shopItemId,
    itemName: row.itemName ?? '',
    itemType: row.itemType,
    itemImageUrl: resolveImage(row.mediaKey, row.legacyImageUrl),
    redemptionInstructions: row.redemptionInstructions ?? null,
    status: row.status,
    redemptionCode: row.redemptionCode,
    acquiredAt: row.acquiredAt.toISOString(),
    expiresAt: row.expiresAt?.toISOString() ?? null,
    redeemedAt: row.redeemedAt?.toISOString() ?? null,
    customer: customerSummary(row),
  }))
}

export async function listAdminInventory(
  query: ListAdminInventoryQuery,
  locale: SupportedLocale,
): Promise<AdminInventoryItem[]> {
  return queryAdminInventory(locale, undefined, query)
}

export async function getAdminInventoryItem(
  inventoryId: string,
  locale: SupportedLocale,
): Promise<AdminInventoryItem | null> {
  const [item] = await queryAdminInventory(locale, inventoryId)

  return item ?? null
}

export async function updateAdminInventoryItem(
  inventoryId: string,
  input: UpdateInventoryInput,
  locale: SupportedLocale,
): Promise<AdminInventoryItem> {
  const [existing] = await getDb()
    .select()
    .from(userInventory)
    .where(eq(userInventory.id, inventoryId))
    .limit(1)

  if (!existing) {
    throwApiError(404, 'INVENTORY_NOT_FOUND')
  }

  const updates: Partial<typeof userInventory.$inferInsert> = {}

  if (input.status !== undefined) {
    updates.status = input.status

    if (input.status === 'redeemed' && !existing.redeemedAt) {
      updates.redeemedAt = new Date()
    } else if (input.status === 'available') {
      updates.redeemedAt = null
    }
  }

  if (input.redemptionCode !== undefined) {
    updates.redemptionCode = normalizeDescription(input.redemptionCode)
  }

  if (input.expiresAt !== undefined) {
    updates.expiresAt = input.expiresAt ? new Date(input.expiresAt) : null
  }

  if (Object.keys(updates).length) {
    await getDb()
      .update(userInventory)
      .set(updates)
      .where(eq(userInventory.id, inventoryId))
  }

  const item = await getAdminInventoryItem(inventoryId, locale)

  if (!item) {
    throwApiError(404, 'INVENTORY_NOT_FOUND')
  }

  return item
}

async function queryAdminTransactions(
  locale: SupportedLocale,
  filters: ListAdminTransactionsQuery,
): Promise<AdminLoyaltyTransaction[]> {
  const active = alias(shopItemTranslations, 'admin_ledger_active')
  const fallback = alias(shopItemTranslations, 'admin_ledger_fallback')
  const creator = alias(users, 'admin_ledger_creator')
  const pattern = filters.search ? searchPattern(filters.search) : null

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
      customerId: users.id,
      customerFullName: users.fullName,
      customerPhone: users.phone,
      customerAvailablePoints: users.availablePoints,
      creatorId: creator.id,
      creatorFullName: creator.fullName,
      creatorEmail: creator.email,
      creatorPhone: creator.phone,
    })
    .from(loyaltyTransactions)
    .innerJoin(users, eq(loyaltyTransactions.userId, users.id))
    .leftJoin(creator, eq(loyaltyTransactions.createdBy, creator.id))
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
    .where(
      and(
        filters.direction
          ? eq(loyaltyTransactions.direction, filters.direction)
          : undefined,
        filters.type ? eq(loyaltyTransactions.type, filters.type) : undefined,
        filters.userId ? eq(users.id, filters.userId) : undefined,
        pattern
          ? or(
              sql`${loyaltyTransactions.id}::text ilike ${pattern}`,
              ilike(loyaltyTransactions.description, pattern),
              sql`coalesce(${active.name}, ${fallback.name}) ilike ${pattern}`,
              ilike(users.fullName, pattern),
              ilike(users.phone, pattern),
            )
          : undefined,
      ),
    )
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
    customer: customerSummary(row),
    createdBy: row.creatorId
      ? {
          id: row.creatorId,
          fullName: row.creatorFullName,
          email: row.creatorEmail,
          phone: row.creatorPhone,
        }
      : null,
  }))
}

export async function listAdminTransactions(
  query: ListAdminTransactionsQuery,
  locale: SupportedLocale,
): Promise<AdminLoyaltyTransaction[]> {
  return queryAdminTransactions(locale, query)
}

export interface AdjustLoyaltyPointsResult {
  id: string
  remainingPoints: number
}

export async function adjustLoyaltyPoints(
  actor: AuthUser,
  input: ManualLoyaltyAdjustmentInput,
): Promise<AdjustLoyaltyPointsResult> {
  return getDb().transaction(async (tx) => {
    const [target] = await tx
      .select({
        id: users.id,
        staff: users.staff,
        availablePoints: users.availablePoints,
      })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1)
      .for('update')

    if (!target) {
      throwApiError(404, 'USERS_NOT_FOUND')
    }

    if (target.staff) {
      throwApiError(400, 'LOYALTY_CUSTOMER_REQUIRED')
    }

    if (input.direction === 'debit' && target.availablePoints < input.points) {
      throwApiError(409, 'LOYALTY_INSUFFICIENT_POINTS', {
        required: input.points,
        available: target.availablePoints,
      })
    }

    const remainingPoints =
      input.direction === 'credit'
        ? target.availablePoints + input.points
        : target.availablePoints - input.points

    await tx
      .update(users)
      .set({ availablePoints: remainingPoints })
      .where(eq(users.id, target.id))

    const [created] = await tx
      .insert(loyaltyTransactions)
      .values({
        userId: target.id,
        direction: input.direction,
        type: 'manual_adjustment',
        points: input.points,
        createdBy: actor.id,
        description: input.description,
      })
      .returning({ id: loyaltyTransactions.id })

    if (!created) {
      throw new Error('Inserting the loyalty transaction returned no row.')
    }

    return {
      id: created.id,
      remainingPoints,
    }
  })
}

export async function listAdminShopCustomers(
  search?: string,
): Promise<CustomerShopOption[]> {
  const pattern = search ? searchPattern(search) : null
  const rows = await getDb()
    .select({
      id: users.id,
      fullName: users.fullName,
      phone: users.phone,
      availablePoints: users.availablePoints,
    })
    .from(users)
    .where(
      and(
        eq(users.staff, false),
        pattern
          ? or(
              sql`${users.id}::text ilike ${pattern}`,
              ilike(users.fullName, pattern),
              ilike(users.phone, pattern),
            )
          : undefined,
      ),
    )
    .orderBy(users.fullName, users.phone)
    .limit(500)

  return rows.map((row) => ({ ...row, email: null }))
}
