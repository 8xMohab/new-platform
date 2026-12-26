import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { products } from './products'
import { users } from './users'

export const batches = pgTable('batches', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => users.id),
  label: text('label').notNull(),
  batchNumber: integer('batch_number').notNull().unique(),
  status: boolean('status').notNull().default(true),
})

export const items = pgTable(
  'items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    batchId: uuid('batch_id')
      .notNull()
      .references(() => batches.id),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id),
    quantity: integer('quantity').notNull(),
    loyaltyProgram: boolean('loyalty_program').notNull().default(false),
    loyaltyPointsPerToken: integer('loyalty_points_per_token')
      .notNull()
      .default(0),
    redundancyEnabled: boolean('redundancy_enabled').notNull().default(true),
    redundancyPercentage: integer('redundancy_percentage')
      .notNull()
      .default(10),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check('items_quantity_check', sql`${table.quantity} > 0`),
    check(
      'items_loyalty_points_check',
      sql`${table.loyaltyPointsPerToken} >= 0`,
    ),
    check(
      'items_loyalty_program_points_check',
      sql`not ${table.loyaltyProgram} or ${table.loyaltyPointsPerToken} > 0`,
    ),
    check(
      'items_redundancy_percentage_check',
      sql`${table.redundancyPercentage} >= 0 and ${table.redundancyPercentage} <= 100`,
    ),
    check(
      'items_redundancy_enabled_percentage_check',
      sql`not ${table.redundancyEnabled} or ${table.redundancyPercentage} > 0`,
    ),
  ],
)

export const segments = pgTable(
  'segments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    itemId: uuid('item_id')
      .notNull()
      .references(() => items.id),
    quantity: integer('quantity').notNull(),
    codeQuantity: integer('code_quantity').notNull(),
    keyVersion: integer('key_version').notNull(),
    algorithmVersion: integer('algorithm_version').notNull(),
    status: boolean('status').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
  },
  (table) => [
    check('segments_quantity_check', sql`${table.quantity} > 0`),
    check(
      'segments_code_quantity_check',
      sql`${table.codeQuantity} >= ${table.quantity}`,
    ),
  ],
)
