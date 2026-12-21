import {
  boolean,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { categories } from './categories'
import { media } from './media'
import { users } from './users'

export const products = pgTable('products', {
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
  sku: text('sku').notNull().unique(),
  brand: text('brand').notNull(),
  status: boolean('status').notNull().default(true),
  imageMediaId: uuid('image_media_id').references(() => media.id, {
    onDelete: 'set null',
  }),
})

export const productTranslations = pgTable(
  'product_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull(),
    content: text('content'),
  },
  (table) => [
    unique('product_translations_product_locale_unique').on(
      table.productId,
      table.locale,
    ),
    unique('product_translations_locale_slug_unique').on(
      table.locale,
      table.slug,
    ),
  ],
)

export const productCategories = pgTable(
  'product_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
  },
  (table) => [
    unique('product_categories_product_category_unique').on(
      table.productId,
      table.categoryId,
    ),
  ],
)
