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
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'
import { media } from './media'
import { roles } from './roles'

export const userStatusEnum = pgEnum('user_status', [
  'active',
  'suspended',
  'disabled',
])

export const registrationStatusEnum = pgEnum('registration_status', [
  'provisional',
  'registered',
])

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    createdBy: uuid('created_by').references((): AnyPgColumn => users.id),
    email: text('email').unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    passwordHash: text('password_hash'),
    fullName: text('full_name'),
    phone: text('phone').unique(),
    phoneVerified: boolean('phone_verified').notNull().default(false),
    phoneVerifiedAt: timestamp('phone_verified_at', { withTimezone: true }),
    avatarUrl: text('avatar_url'),
    avatarMediaId: uuid('avatar_media_id').references(
      (): AnyPgColumn => media.id,
      {
        onDelete: 'set null',
      },
    ),
    jobTitle: text('job_title'),
    status: userStatusEnum('status').notNull().default('active'),
    registrationStatus: registrationStatusEnum('registration_status')
      .notNull()
      .default('provisional'),
    availablePoints: integer('available_points').notNull().default(0),
    staff: boolean('staff').notNull().default(false),
    isRoot: boolean('is_root').notNull().default(false),
    roleId: uuid('role_id').references(() => roles.id),
  },
  (table) => [
    check(
      'users_identifier_check',
      sql`(${table.staff} AND ${table.email} IS NOT NULL) OR (NOT ${table.staff} AND ${table.phone} IS NOT NULL)`,
    ),
    check(
      'users_customer_role_check',
      sql`${table.staff} OR ${table.roleId} IS NULL`,
    ),
  ],
)
