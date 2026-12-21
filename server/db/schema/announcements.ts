import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { users } from './users'

export const announcementAudienceEnum = pgEnum('announcement_audience', [
  'customers',
  'staff',
  'all',
])

export const announcements = pgTable('announcements', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => users.id),
  audience: announcementAudienceEnum('audience').notNull().default('all'),
  ctaUrl: text('cta_url'),
  recipientCount: integer('recipient_count').notNull().default(0),
})

export const announcementTranslations = pgTable(
  'announcement_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    announcementId: uuid('announcement_id')
      .notNull()
      .references(() => announcements.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    ctaLabel: text('cta_label'),
  },
  (table) => [
    unique('announcement_translations_announcement_locale_unique').on(
      table.announcementId,
      table.locale,
    ),
  ],
)
