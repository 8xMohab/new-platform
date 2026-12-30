import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { segments } from './batches'

export const verificationProofs = pgTable(
  'verification_proofs',
  {
    tokenHash: text('token_hash').primaryKey(),
    segmentId: uuid('segment_id')
      .notNull()
      .references(() => segments.id, { onDelete: 'cascade' }),
    unitNumber: integer('unit_number').notNull(),
    codeSlot: integer('code_slot').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
  },
  (table) => [
    check(
      'verification_proofs_unit_number_check',
      sql`${table.unitNumber} > 0`,
    ),
    check('verification_proofs_code_slot_check', sql`${table.codeSlot} > 0`),
    index('verification_proofs_expires_at_idx').on(table.expiresAt),
  ],
)
