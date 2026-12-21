import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  notInArray,
  or,
  sql,
  type Column,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { PublicCategory } from '#shared/types/categories'
import type {
  PublicProduct,
  PublicProductDetail,
  PublicProductPage,
} from '#shared/types/products'
import type { PublicReview } from '#shared/types/reviews'
import { createExcerpt } from '#shared/utils/text'
import { getDb } from '../db'
import {
  categories,
  categoryTranslations,
  media,
  productCategories,
  productTranslations,
  products,
  reviewCategories,
  reviewProducts,
  reviewTranslations,
  reviews,
} from '../db/schema'
import type { TimestampCursor } from '../utils/cursor'
import { renderMarkdownContent } from '../utils/markdown'
import { buildMediaUrl } from '../utils/r2'

const SHORT_DESCRIPTION_LENGTH = 160
const RELATED_REVIEWS_LIMIT = 3

interface ProductRow {
  id: string
  createdAt: Date
  brand: string
  name: string
  slug: string
  description: string
  content: string | null
  locale: SupportedLocale
  imageMediaKey: string | null
  imageMediaAlt: string | null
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
      content: sql<
        string | null
      >`case when ${active.productId} is not null then ${active.content} else ${fallback.content} end`.as(
        'content',
      ),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
      imageMediaKey: sql<string | null>`${media.key}`.as('imageMediaKey'),
      imageMediaAlt: sql<string | null>`${media.alt}`.as('imageMediaAlt'),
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
    .leftJoin(media, eq(products.imageMediaId, media.id))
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
    imageUrl: row.imageMediaKey ? buildMediaUrl(row.imageMediaKey) : null,
    imageAlt: row.imageMediaAlt,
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

/** Category of the latest published review linked to any of the given categories. */
async function getLatestReviewCategoryId(
  categoryIds: string[],
): Promise<string | null> {
  if (categoryIds.length === 0) {
    return null
  }

  const fallback = alias(reviewTranslations, 'review_latest_category_fallback')

  const [row] = await getDb()
    .select({ categoryId: reviewCategories.categoryId })
    .from(reviews)
    .innerJoin(reviewCategories, eq(reviewCategories.reviewId, reviews.id))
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
    .orderBy(desc(reviews.publishedAt), desc(reviews.id))
    .limit(1)

  return row?.categoryId ?? null
}

/**
 * Latest published reviews for the product page. Reviews linked directly to
 * the product come first, followed by reviews linked to the product's review
 * category; duplicates are excluded from the category part.
 */
async function getRelatedReviews(
  productId: string,
  categoryId: string | null,
  locale: SupportedLocale,
  limit: number,
): Promise<PublicReview[]> {
  const active = alias(reviewTranslations, 'review_translation_active')
  const fallback = alias(reviewTranslations, 'review_translation_fallback')

  const selectReviews = () =>
    getDb()
      .select({
        id: reviews.id,
        coverImageUrl: reviews.coverImageUrl,
        coverMediaKey: media.key,
        coverMediaAlt: media.alt,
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
      .leftJoin(media, eq(reviews.coverMediaId, media.id))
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

  const directReviews = await selectReviews()
    .innerJoin(reviewProducts, eq(reviewProducts.reviewId, reviews.id))
    .where(
      and(
        eq(reviews.status, 'published'),
        eq(reviewProducts.productId, productId),
        isNotNull(fallback.reviewId),
      ),
    )
    .orderBy(desc(reviews.publishedAt), desc(reviews.id))
    .limit(limit)

  if (directReviews.length >= limit || !categoryId) {
    return directReviews.map(toPublicReview)
  }

  const directIds = directReviews.map((review) => review.id)
  const categoryReviews = await selectReviews()
    .innerJoin(reviewCategories, eq(reviewCategories.reviewId, reviews.id))
    .where(
      and(
        eq(reviews.status, 'published'),
        eq(reviewCategories.categoryId, categoryId),
        isNotNull(fallback.reviewId),
        directIds.length ? notInArray(reviews.id, directIds) : undefined,
      ),
    )
    .orderBy(desc(reviews.publishedAt), desc(reviews.id))
    .limit(limit - directReviews.length)

  return [...directReviews, ...categoryReviews].map(toPublicReview)
}

interface ReviewRow {
  id: string
  coverImageUrl: string | null
  coverMediaKey: string | null
  coverMediaAlt: string | null
  title: string
  slug: string
  description: string
  locale: SupportedLocale
}

function toPublicReview(row: ReviewRow): PublicReview {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    locale: row.locale,
    coverImageUrl: row.coverMediaKey
      ? buildMediaUrl(row.coverMediaKey)
      : row.coverImageUrl,
    coverImageAlt: row.coverMediaAlt,
  }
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

export async function listPublicProductsByCategory(
  categoryId: string,
  locale: SupportedLocale,
  limit: number,
): Promise<PublicProduct[]> {
  const sources = productTranslationSources()

  const rows = await publicProductQuery(locale, sources)
    .innerJoin(
      productCategories,
      and(
        eq(productCategories.productId, products.id),
        eq(productCategories.categoryId, categoryId),
      ),
    )
    .where(and(...isPubliclyReadable(sources)))
    .orderBy(sql`${productCreatedKey} desc`, desc(products.id))
    .limit(limit)

  const categoriesByProduct = await getCategoriesForProducts(
    rows.map((row) => row.id),
    locale,
  )

  return rows.map((row) =>
    toPublicProduct(row, categoriesByProduct.get(row.id) ?? []),
  )
}

export interface GetPublicProductInput {
  locale: SupportedLocale
  /** Localized slug of the product. */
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
        // either the active translation or the fallback one.
        or(
          eq(sources.active.slug, input.slug),
          eq(sources.fallback.slug, input.slug),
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

  const categoryIds = categoryList.map((category) => category.id)
  const reviewCategoryId = await getLatestReviewCategoryId(categoryIds)
  const reviewCategory = reviewCategoryId
    ? (categoryList.find((category) => category.id === reviewCategoryId) ??
      null)
    : null

  return {
    ...toPublicProduct(product, categoryList),
    description: product.description,
    contentHtml: renderMarkdownContent(product.content),
    reviews: await getRelatedReviews(
      product.id,
      reviewCategoryId,
      input.locale,
      RELATED_REVIEWS_LIMIT,
    ),
    reviewCategory,
  }
}
