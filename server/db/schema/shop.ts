import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { media } from './media'
import { users } from './users'

export const shopItemTypeEnum = pgEnum('shop_item_type', [
  'coupon',
  'voucher',
  'gift_card',
  'physical_item',
  'other',
])

export const shopItemStatusEnum = pgEnum('shop_item_status', [
  'active',
  'inactive',
  'discontinued',
])

export const shopOrderStatusEnum = pgEnum('shop_order_status', [
  'pending',
  'completed',
  'cancelled',
  'refunded',
])

export const inventoryStatusEnum = pgEnum('inventory_status', [
  'available',
  'redeemed',
  'expired',
  'revoked',
])

export const shopItems = pgTable(
  'shop_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    updatedBy: uuid('updated_by')
      .notNull()
      .references(() => users.id),
    imageUrl: text('image_url'),
    imageMediaId: uuid('image_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    type: shopItemTypeEnum('type').notNull(),
    stock: integer('stock'),
    price: integer('price').notNull(),
    expiryEnabled: boolean('expiry_enabled').notNull().default(false),
    expiryDays: integer('expiry_days').notNull().default(0),
    status: shopItemStatusEnum('status').notNull().default('active'),
  },
  (table) => [
    check('shop_items_price_check', sql`${table.price} >= 0`),
    check(
      'shop_items_stock_check',
      sql`${table.stock} IS NULL OR ${table.stock} >= 0`,
    ),
    check('shop_items_expiry_days_check', sql`${table.expiryDays} >= 0`),
    check(
      'shop_items_expiry_enabled_days_check',
      sql`NOT ${table.expiryEnabled} OR ${table.expiryDays} > 0`,
    ),
  ],
)

export const shopItemTranslations = pgTable(
  'shop_item_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    shopItemId: uuid('shop_item_id')
      .notNull()
      .references(() => shopItems.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    redemptionInstructions: text('redemption_instructions'),
  },
  (table) => [
    unique('shop_item_translations_shop_item_locale_unique').on(
      table.shopItemId,
      table.locale,
    ),
  ],
)

export const shopOrders = pgTable(
  'shop_orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    shopItemId: uuid('shop_item_id')
      .notNull()
      .references(() => shopItems.id),
    totalPoints: integer('total_points').notNull(),
    status: shopOrderStatusEnum('status').notNull().default('pending'),
  },
  (table) => [
    check('shop_orders_total_points_check', sql`${table.totalPoints} >= 0`),
  ],
)

export const userInventory = pgTable('user_inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  shopItemId: uuid('shop_item_id')
    .notNull()
    .references(() => shopItems.id),
  shopOrderId: uuid('shop_order_id')
    .notNull()
    .references(() => shopOrders.id),
  status: inventoryStatusEnum('status').notNull().default('available'),
  redemptionCode: text('redemption_code'),
  acquiredAt: timestamp('acquired_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  redeemedAt: timestamp('redeemed_at', { withTimezone: true }),
})
