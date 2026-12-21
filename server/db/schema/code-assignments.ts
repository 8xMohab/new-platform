import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'
import { users } from './users'

export const codeAssignmentStatusEnum = pgEnum('code_assignment_status', [
  'active',
  'revoked',
])

export const codeAssignments = pgTable(
  'code_assignments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    segmentId: uuid('segment_id')
      .notNull()
      .references(() => segments.id),
    codeSlot: integer('code_slot').notNull(),
    unitNumber: integer('unit_number').notNull(),
    status: codeAssignmentStatusEnum('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    revokedBy: uuid('revoked_by').references(() => users.id),
  },
  (table) => [
    unique('code_assignments_segment_code_slot_unique').on(
      table.segmentId,
      table.codeSlot,
    ),
    uniqueIndex('code_assignments_segment_unit_active_unique')
      .on(table.segmentId, table.unitNumber)
      .where(sql`${table.status} = 'active'`),
    check('code_assignments_code_slot_check', sql`${table.codeSlot} > 0`),
    check('code_assignments_unit_number_check', sql`${table.unitNumber} > 0`),
    check(
      'code_assignments_revoked_check',
      sql`(${table.status} = 'active' AND ${table.revokedAt} IS NULL AND ${table.revokedBy} IS NULL) OR (${table.status} = 'revoked' AND ${table.revokedAt} IS NOT NULL AND ${table.revokedBy} IS NOT NULL)`,
    ),
  ],
)
