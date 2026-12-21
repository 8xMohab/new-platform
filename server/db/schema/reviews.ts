import { sql } from 'drizzle-orm'
import {
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { categories } from './categories'
import { media } from './media'
import { products } from './products'
import { users } from './users'

export const reviewStatusEnum = pgEnum('review_status', [
  'draft',
  'published',
  'archived',
])

export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    updatedBy: uuid('updated_by')
      .notNull()
      .references(() => users.id),
    coverImageUrl: text('cover_image_url'),
    coverMediaId: uuid('cover_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    status: reviewStatusEnum('status').notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    publishedBy: uuid('published_by').references(() => users.id),
  },
  (table) => [
    check(
      'reviews_published_check',
      sql`${table.status} <> 'published' OR (${table.publishedAt} IS NOT NULL AND ${table.publishedBy} IS NOT NULL)`,
    ),
  ],
)

export const reviewTranslations = pgTable(
  'review_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull(),
    content: text('content').notNull(),
  },
  (table) => [
    unique('review_translations_review_locale_unique').on(
      table.reviewId,
      table.locale,
    ),
    unique('review_translations_locale_slug_unique').on(
      table.locale,
      table.slug,
    ),
  ],
)

export const reviewCategories = pgTable(
  'review_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
  },
  (table) => [
    unique('review_categories_review_category_unique').on(
      table.reviewId,
      table.categoryId,
    ),
  ],
)

export const reviewProducts = pgTable(
  'review_products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
  },
  (table) => [
    unique('review_products_review_product_unique').on(
      table.reviewId,
      table.productId,
    ),
  ],
)
