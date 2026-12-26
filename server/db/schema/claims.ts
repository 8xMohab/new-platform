import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'
import { users } from './users'

export const claimStatusEnum = pgEnum('claim_status', ['active', 'revoked'])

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
    status: claimStatusEnum('status').notNull().default('active'),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    revokedBy: uuid('revoked_by').references(() => users.id),
    revocationReason: text('revocation_reason'),
  },
  (table) => [
    uniqueIndex('claims_segment_unit_active_unique')
      .on(table.segmentId, table.unitNumber)
      .where(sql`${table.status} = 'active'`),
    check('claims_unit_number_check', sql`${table.unitNumber} > 0`),
    check('claims_points_awarded_check', sql`${table.pointsAwarded} >= 0`),
    check(
      'claims_revoked_check',
      sql`(${table.status} = 'active' AND ${table.revokedAt} IS NULL AND ${table.revokedBy} IS NULL AND ${table.revocationReason} IS NULL) OR (${table.status} = 'revoked' AND ${table.revokedAt} IS NOT NULL AND ${table.revokedBy} IS NOT NULL)`,
    ),
  ],
)
