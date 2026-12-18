import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  pgTable,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'
import { users } from './users'

export const claims = pgTable(
  'claims',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    segmentId: uuid('segment_id')
      .notNull()
      .references(() => segments.id),
    unitNumber: integer('unit_number').notNull(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => users.id),
    pointsAwarded: integer('points_awarded').notNull().default(0),
    claimedAt: timestamp('claimed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique('claims_segment_unit_unique').on(table.segmentId, table.unitNumber),
    check('claims_unit_number_check', sql`${table.unitNumber} > 0`),
    check('claims_points_awarded_check', sql`${table.pointsAwarded} >= 0`),
  ],
)
