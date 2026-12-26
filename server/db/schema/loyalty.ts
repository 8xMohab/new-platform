import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { claims } from './claims'
import { shopOrders } from './shop'
import { users } from './users'

export const loyaltyTransactionDirectionEnum = pgEnum(
  'loyalty_transaction_direction',
  ['credit', 'debit'],
)

export const loyaltyTransactionTypeEnum = pgEnum('loyalty_transaction_type', [
  'product_verification_earning',
  'shop_purchase',
  'shop_refund',
  'manual_adjustment',
  'claim_revocation',
  'claim_unrevocation',
])

export const loyaltyTransactions = pgTable(
  'loyalty_transactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by').references(() => users.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    direction: loyaltyTransactionDirectionEnum('direction').notNull(),
    type: loyaltyTransactionTypeEnum('type').notNull(),
    points: integer('points').notNull(),
    shopOrderId: uuid('shop_order_id').references(() => shopOrders.id),
    claimId: uuid('claim_id').references(() => claims.id),
    description: text('description'),
  },
  (table) => [
    check('loyalty_transactions_points_check', sql`${table.points} > 0`),
    check(
      'loyalty_transactions_reference_check',
      sql`NOT (${table.shopOrderId} IS NOT NULL AND ${table.claimId} IS NOT NULL)`,
    ),
  ],
)
