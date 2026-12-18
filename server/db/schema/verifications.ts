import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'

export const verificationFailureReasonEnum = pgEnum(
  'verification_failure_reason',
  [
    'invalid_security_code',
    'invalid_segment',
    'invalidated_segment',
    'invalidated_unit',
    'already_claimed',
  ],
)

export const verifications = pgTable(
  'verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    segmentId: uuid('segment_id')
      .notNull()
      .references(() => segments.id),
    unitNumber: integer('unit_number'),
    success: boolean('success').notNull(),
    attemptedAt: timestamp('attempted_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    userAgent: text('user_agent').notNull(),
    userIp: text('user_ip').notNull(),
    failureReason: verificationFailureReasonEnum('failure_reason'),
  },
  (table) => [
    check(
      'verifications_failure_reason_check',
      sql`(${table.success} AND ${table.failureReason} IS NULL) OR (NOT ${table.success} AND ${table.failureReason} IS NOT NULL)`,
    ),
    check(
      'verifications_unit_number_check',
      sql`${table.unitNumber} IS NULL OR ${table.unitNumber} > 0`,
    ),
  ],
)
