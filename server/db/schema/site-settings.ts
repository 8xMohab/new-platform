import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { users } from './users'

export const siteStateEnum = pgEnum('site_state', [
  'live',
  'coming_soon',
  'maintenance',
])

/**
 * Singleton row (`id = 1`) holding the public site's availability state and
 * the optional service-notice ribbon. Ribbon messages are stored per locale in
 * `site_setting_translations`.
 */
export const siteSettings = pgTable(
  'site_settings',
  {
    id: integer('id').primaryKey(),
    state: siteStateEnum('state').notNull().default('live'),
    ribbonEnabled: boolean('ribbon_enabled').notNull().default(false),
    updatedBy: uuid('updated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [check('site_settings_singleton_check', sql`${table.id} = 1`)],
)

export const siteSettingTranslations = pgTable(
  'site_setting_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    siteSettingId: integer('site_setting_id')
      .notNull()
      .references(() => siteSettings.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    ribbonMessage: text('ribbon_message').notNull(),
  },
  (table) => [
    unique('site_setting_translations_setting_locale_unique').on(
      table.siteSettingId,
      table.locale,
    ),
  ],
)
