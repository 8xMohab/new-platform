import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { PublicCategory } from '#shared/types/categories'
import type {
  PublicReviewDetail,
  PublicReviewProduct,
  PublicReviewSummary,
} from '#shared/types/reviews'
import { PUBLIC_REVIEWS_LIMIT } from '#shared/validation/reviews'
import { getDb } from '../db'
import {
  categories,
  categoryTranslations,
  media,
  products,
  productTranslations,
  reviewCategories,
  reviewProducts,
  reviewTranslations,
  reviews,
} from '../db/schema'
import { localized } from '../utils/localized'
import { renderMarkdownContent } from '../utils/markdown'
import { buildMediaUrl } from '../utils/r2'

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&')
}

async function resolveCategoryId(
  slug: string,
  locale: SupportedLocale,
): Promise<string | null> {
  const active = alias(categoryTranslations, 'review_filter_category_active')
  const fallback = alias(
    categoryTranslations,
    'review_filter_category_fallback',
  )

  const [category] = await getDb()
    .select({ id: categories.id })
    .from(categories)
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
        eq(categories.status, true),
        isNotNull(fallback.categoryId),
        or(eq(active.slug, slug), eq(fallback.slug, slug)),
      ),
    )
    .orderBy(sql`case when ${active.slug} = ${slug} then 0 else 1 end`)
    .limit(1)

  return category?.id ?? null
}

async function getCategoriesForReviews(
  reviewIds: string[],
  locale: SupportedLocale,
): Promise<Map<string, PublicCategory[]>> {
  const grouped = new Map<string, PublicCategory[]>()

  if (reviewIds.length === 0) {
    return grouped
  }

  const active = alias(
    categoryTranslations,
    'review_category_translation_active',
  )
  const fallback = alias(
    categoryTranslations,
    'review_category_translation_fallback',
  )

  const rows = await getDb()
    .select({
      reviewId: reviewCategories.reviewId,
      id: categories.id,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(reviewCategories)
    .innerJoin(categories, eq(reviewCategories.categoryId, categories.id))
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
        inArray(reviewCategories.reviewId, reviewIds),
        eq(categories.status, true),
        isNotNull(fallback.categoryId),
      ),
    )

  for (const { reviewId, ...category } of rows) {
    grouped.set(reviewId, [...(grouped.get(reviewId) ?? []), category])
  }

  const collator = new Intl.Collator(locale)

  for (const categoryList of grouped.values()) {
    categoryList.sort((first, second) =>
      collator.compare(first.name, second.name),
    )
  }

  return grouped
}

export interface ListPublicReviewsInput {
  locale: SupportedLocale
  search?: string
  category?: string
}

export async function listPublicReviews(
  input: ListPublicReviewsInput,
): Promise<PublicReviewSummary[]> {
  const db = getDb()
  let categoryReviewIds: string[] | null = null

  if (input.category) {
    const categoryId = await resolveCategoryId(input.category, input.locale)

    if (!categoryId) {
      return []
    }

    const links = await db
      .select({ reviewId: reviewCategories.reviewId })
      .from(reviewCategories)
      .where(eq(reviewCategories.categoryId, categoryId))

    if (links.length === 0) {
      return []
    }

    categoryReviewIds = links.map((link) => link.reviewId)
  }

  const active = alias(reviewTranslations, 'review_translation_active')
  const fallback = alias(reviewTranslations, 'review_translation_fallback')
  const searchPattern = input.search
    ? `%${escapeLikePattern(input.search)}%`
    : null

  const rows = await db
    .select({
      id: reviews.id,
      coverImageUrl: reviews.coverImageUrl,
      coverMediaKey: media.key,
      coverMediaAlt: media.alt,
      publishedAt: reviews.publishedAt,
      updatedAt: reviews.updatedAt,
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
      and(eq(active.reviewId, reviews.id), eq(active.locale, input.locale)),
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
        isNotNull(fallback.reviewId),
        categoryReviewIds ? inArray(reviews.id, categoryReviewIds) : undefined,
        searchPattern
          ? sql`(
              coalesce(${active.title}, ${fallback.title}) ilike ${searchPattern}
              or coalesce(${active.description}, ${fallback.description}) ilike ${searchPattern}
            )`
          : undefined,
      ),
    )
    .orderBy(desc(reviews.publishedAt), desc(reviews.id))
    .limit(PUBLIC_REVIEWS_LIMIT)

  const categoriesByReview = await getCategoriesForReviews(
    rows.map((row) => row.id),
    input.locale,
  )

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    locale: row.locale,
    description: row.description,
    coverImageUrl: row.coverMediaKey
      ? buildMediaUrl(row.coverMediaKey)
      : row.coverImageUrl,
    coverImageAlt: row.coverMediaAlt,
    publishedAt: (row.publishedAt ?? row.updatedAt).toISOString(),
    categories: categoriesByReview.get(row.id) ?? [],
  }))
}

async function getProductsForReview(
  reviewId: string,
  locale: SupportedLocale,
): Promise<PublicReviewProduct[]> {
  const active = alias(productTranslations, 'review_product_translation_active')
  const fallback = alias(
    productTranslations,
    'review_product_translation_fallback',
  )

  const rows = await getDb()
    .select({
      id: products.id,
      brand: products.brand,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(reviewProducts)
    .innerJoin(products, eq(reviewProducts.productId, products.id))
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
    .where(
      and(
        eq(reviewProducts.reviewId, reviewId),
        eq(products.status, true),
        isNotNull(fallback.productId),
      ),
    )

  const collator = new Intl.Collator(locale)

  return rows.sort(
    (first, second) =>
      collator.compare(first.brand, second.brand) ||
      collator.compare(first.name, second.name),
  )
}

export interface GetPublicReviewInput {
  locale: SupportedLocale
  /** Localized slug of the review. */
  slug: string
}

export async function getPublicReviewBySlug(
  input: GetPublicReviewInput,
): Promise<PublicReviewDetail | null> {
  const active = alias(reviewTranslations, 'review_detail_translation_active')
  const fallback = alias(
    reviewTranslations,
    'review_detail_translation_fallback',
  )

  const [review] = await getDb()
    .select({
      id: reviews.id,
      coverImageUrl: reviews.coverImageUrl,
      coverMediaKey: media.key,
      coverMediaAlt: media.alt,
      publishedAt: reviews.publishedAt,
      updatedAt: reviews.updatedAt,
      title: localized(active.title, fallback.title, 'title'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      content:
        sql<string>`case when ${active.reviewId} is not null then ${active.content} else ${fallback.content} end`.as(
          'content',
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
      and(eq(active.reviewId, reviews.id), eq(active.locale, input.locale)),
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
        isNotNull(fallback.reviewId),
        or(eq(active.slug, input.slug), eq(fallback.slug, input.slug)),
      ),
    )
    .orderBy(sql`case when ${active.slug} = ${input.slug} then 0 else 1 end`)
    .limit(1)

  if (!review) {
    return null
  }

  const categoriesByReview = await getCategoriesForReviews(
    [review.id],
    input.locale,
  )

  return {
    id: review.id,
    title: review.title,
    slug: review.slug,
    locale: review.locale,
    description: review.description,
    coverImageUrl: review.coverMediaKey
      ? buildMediaUrl(review.coverMediaKey)
      : review.coverImageUrl,
    coverImageAlt: review.coverMediaAlt,
    publishedAt: (review.publishedAt ?? review.updatedAt).toISOString(),
    categories: categoriesByReview.get(review.id) ?? [],
    contentHtml: renderMarkdownContent(review.content) ?? '',
    products: await getProductsForReview(review.id, input.locale),
  }
}
