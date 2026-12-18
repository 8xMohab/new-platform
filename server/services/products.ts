import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  or,
  sql,
  type Column,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type {
  PublicCategory,
  PublicProduct,
  PublicProductDetail,
  PublicProductPage,
  PublicReview,
} from '#shared/types/products'
import { createExcerpt } from '#shared/utils/text'
import { isUuid } from '#shared/utils/uuid'
import { getDb } from '../db'
import {
  categories,
  categoryTranslations,
  productCategories,
  productTranslations,
  products,
  reviewCategories,
  reviewTranslations,
  reviews,
} from '../db/schema'
import type { TimestampCursor } from '../utils/cursor'

const SHORT_DESCRIPTION_LENGTH = 160
const RELATED_REVIEWS_LIMIT = 6

interface ProductRow {
  id: string
  createdAt: Date
  brand: string
  name: string
  slug: string
  description: string
  contentPath: string | null
  locale: SupportedLocale
}

/**
 * Lists are ordered by creation time with the id as a tie-breaker. Truncating
 * to milliseconds here keeps the sort key identical to the value serialized in
 * cursors, so rows sharing a millisecond are never skipped between pages.
 */
const productCreatedKey = sql`date_trunc('milliseconds', ${products.createdAt})`

/** Resolves to the active translation and falls back to English. */
function localized(active: Column, fallback: Column, name: string) {
  return sql<string>`coalesce(${active}, ${fallback})`.as(name)
}

function productTranslationSources() {
  return {
    active: alias(productTranslations, 'product_translation_active'),
    fallback: alias(productTranslations, 'product_translation_fallback'),
  }
}

function publicProductQuery(
  locale: SupportedLocale,
  sources: ReturnType<typeof productTranslationSources>,
) {
  const { active, fallback } = sources

  return getDb()
    .select({
      id: products.id,
      createdAt: products.createdAt,
      brand: products.brand,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      contentPath: sql<
        string | null
      >`case when ${active.productId} is not null then ${active.contentPath} else ${fallback.contentPath} end`.as(
        'content_path',
      ),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(products)
    .leftJoin(
      active,
      and(eq(active.productId, products.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.productId, products.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
}

/**
 * A product is publicly readable only while it is active and has at least the
 * English translation. Products missing it have nothing to display and are
 * treated as missing content rather than rendered with blank fields.
 */
function isPubliclyReadable(
  sources: ReturnType<typeof productTranslationSources>,
) {
  return [eq(products.status, true), isNotNull(sources.fallback.productId)]
}

function toPublicProduct(
  row: ProductRow,
  categories: PublicCategory[],
): PublicProduct {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    locale: row.locale,
    brand: row.brand,
    shortDescription: createExcerpt(row.description, SHORT_DESCRIPTION_LENGTH),
    categories,
  }
}

/** Localized active categories for many products, keyed by product id. */
async function getCategoriesForProducts(
  productIds: string[],
  locale: SupportedLocale,
): Promise<Map<string, PublicCategory[]>> {
  const grouped = new Map<string, PublicCategory[]>()

  if (productIds.length === 0) {
    return grouped
  }

  const active = alias(categoryTranslations, 'category_translation_active')
  const fallback = alias(categoryTranslations, 'category_translation_fallback')

  const rows = await getDb()
    .select({
      productId: productCategories.productId,
      id: categories.id,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(productCategories)
    .innerJoin(categories, eq(productCategories.categoryId, categories.id))
    .leftJoin(
      active,
      and(eq(active.categoryId, categories.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.categoryId, categories.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .where(
      and(
        inArray(productCategories.productId, productIds),
        eq(categories.status, true),
        isNotNull(fallback.categoryId),
      ),
    )

  for (const { productId, ...category } of rows) {
    grouped.set(productId, [...(grouped.get(productId) ?? []), category])
  }

  const collator = new Intl.Collator(locale)

  for (const categoryList of grouped.values()) {
    categoryList.sort((a, b) => collator.compare(a.name, b.name))
  }

  return grouped
}

/** Published reviews linked to any of the given categories. */
async function getRelatedReviews(
  categoryIds: string[],
  locale: SupportedLocale,
): Promise<PublicReview[]> {
  if (categoryIds.length === 0) {
    return []
  }

  const active = alias(reviewTranslations, 'review_translation_active')
  const fallback = alias(reviewTranslations, 'review_translation_fallback')

  const rows = await getDb()
    .select({
      id: reviews.id,
      title: localized(active.title, fallback.title, 'title'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(reviews)
    .innerJoin(reviewCategories, eq(reviewCategories.reviewId, reviews.id))
    .leftJoin(
      active,
      and(eq(active.reviewId, reviews.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.reviewId, reviews.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .where(
      and(
        eq(reviews.status, 'published'),
        inArray(reviewCategories.categoryId, categoryIds),
        isNotNull(fallback.reviewId),
      ),
    )
    .orderBy(desc(reviews.publishedAt))

  // A review tagged with several of the product's categories joins once per tag.
  const seen = new Set<string>()

  return rows
    .filter((row) => {
      if (seen.has(row.id)) {
        return false
      }

      seen.add(row.id)

      return true
    })
    .slice(0, RELATED_REVIEWS_LIMIT)
}

export interface ListPublicProductsInput {
  locale: SupportedLocale
  limit: number
  cursor: TimestampCursor | null
}

export async function listPublicProducts(
  input: ListPublicProductsInput,
): Promise<PublicProductPage> {
  const sources = productTranslationSources()

  const rows = await publicProductQuery(input.locale, sources)
    .where(
      and(
        ...isPubliclyReadable(sources),
        input.cursor
          ? sql`(${productCreatedKey}, ${products.id}) < (${input.cursor.createdAt}::timestamptz, ${input.cursor.id}::uuid)`
          : undefined,
      ),
    )
    .orderBy(sql`${productCreatedKey} desc`, desc(products.id))
    .limit(input.limit + 1)

  const hasMore = rows.length > input.limit
  const pageRows = hasMore ? rows.slice(0, input.limit) : rows
  const categoriesByProduct = await getCategoriesForProducts(
    pageRows.map((row) => row.id),
    input.locale,
  )

  const lastRow = pageRows.at(-1)

  return {
    items: pageRows.map((row) =>
      toPublicProduct(row, categoriesByProduct.get(row.id) ?? []),
    ),
    nextCursor:
      hasMore && lastRow
        ? encodeTimestampCursor({
            createdAt: lastRow.createdAt.toISOString(),
            id: lastRow.id,
          })
        : null,
  }
}

export interface GetPublicProductInput {
  locale: SupportedLocale
  /**
   * Localized slug, or a product UUID used by editorial previews to resolve
   * the canonical slug.
   */
  slug: string
}

export async function getPublicProductBySlug(
  input: GetPublicProductInput,
): Promise<PublicProductDetail | null> {
  const sources = productTranslationSources()

  const [product] = await publicProductQuery(input.locale, sources)
    .where(
      and(
        ...isPubliclyReadable(sources),
        // Slugs are localized, so a product can be reached by the slug of
        // either the active translation or the fallback one. Editorial
        // previews address the product by its stable ID instead.
        or(
          eq(sources.active.slug, input.slug),
          eq(sources.fallback.slug, input.slug),
          isUuid(input.slug) ? eq(products.id, input.slug) : undefined,
        ),
      ),
    )
    .limit(1)

  if (!product) {
    return null
  }

  const categoryList =
    (await getCategoriesForProducts([product.id], input.locale)).get(
      product.id,
    ) ?? []

  return {
    ...toPublicProduct(product, categoryList),
    description: product.description,
    contentPath: product.contentPath,
    reviews: await getRelatedReviews(
      categoryList.map((category) => category.id),
      input.locale,
    ),
  }
}
