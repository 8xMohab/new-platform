import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'
import { users } from './users'

export const invalidationReasonEnum = pgEnum('invalidation_reason', [
  'stolen',
  'excessive_scans',
  'suspected_counterfeit',
  'manual',
])

export const invalidations = pgTable(
  'invalidations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    segmentId: uuid('segment_id')
      .notNull()
      .references(() => segments.id),
    unitNumber: integer('unit_number').notNull(),
    reason: invalidationReasonEnum('reason').notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
  },
  (table) => [
    unique('invalidations_segment_unit_unique').on(
      table.segmentId,
      table.unitNumber,
    ),
    check('invalidations_unit_number_check', sql`${table.unitNumber} > 0`),
  ],
)
