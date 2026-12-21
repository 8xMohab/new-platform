import { and, desc, eq, inArray, isNotNull, notInArray, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminReview,
  AdminReviewOptionCategory,
  AdminReviewOptionProduct,
  AdminReviewOptions,
  AdminReviewTranslation,
} from '#shared/types/reviews'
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
import { isUniqueViolation } from '../utils/db-error'
import { localized } from '../utils/localized'
import { buildMediaUrl } from '../utils/r2'

export interface SaveAdminReviewInput {
  coverImageUrl?: string | null
  coverMediaId?: string | null
  categoryIds: string[]
  productIds: string[]
  translations: AdminReviewTranslation[]
}

async function assertMediaExists(
  tx: Pick<ReturnType<typeof getDb>, 'select'>,
  mediaId: string,
): Promise<void> {
  const [row] = await tx
    .select({ id: media.id })
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1)

  if (!row) {
    throwApiError(400, 'REVIEWS_MEDIA_INVALID')
  }
}

function normalizeCoverImageUrl(
  value: string | null | undefined,
): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)]
}

function sortByLocaleOrder(
  translations: AdminReviewTranslation[],
): AdminReviewTranslation[] {
  const order = new Map(
    supportedLocales.map(({ code }, index) => [code, index] as const),
  )

  return translations.sort(
    (first, second) =>
      (order.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

async function assertReviewRelations(
  tx: Pick<ReturnType<typeof getDb>, 'select'>,
  categoryIds: string[],
  productIds: string[],
  existingReviewId?: string,
): Promise<void> {
  if (categoryIds.length) {
    const activeCategories = await tx
      .select({ id: categories.id })
      .from(categories)
      .innerJoin(
        categoryTranslations,
        and(
          eq(categoryTranslations.categoryId, categories.id),
          eq(categoryTranslations.locale, fallbackLocale),
        ),
      )
      .where(
        and(inArray(categories.id, categoryIds), eq(categories.status, true)),
      )

    const linkedCategories = existingReviewId
      ? await tx
          .select({ categoryId: reviewCategories.categoryId })
          .from(reviewCategories)
          .where(
            and(
              eq(reviewCategories.reviewId, existingReviewId),
              inArray(reviewCategories.categoryId, categoryIds),
            ),
          )
      : []

    const validCategoryIds = new Set([
      ...activeCategories.map((category) => category.id),
      ...linkedCategories.map((category) => category.categoryId),
    ])

    if (validCategoryIds.size !== categoryIds.length) {
      throwApiError(400, 'REVIEWS_CATEGORY_INVALID')
    }
  }

  if (productIds.length) {
    const activeProducts = await tx
      .select({ id: products.id })
      .from(products)
      .innerJoin(
        productTranslations,
        and(
          eq(productTranslations.productId, products.id),
          eq(productTranslations.locale, fallbackLocale),
        ),
      )
      .where(and(inArray(products.id, productIds), eq(products.status, true)))

    const linkedProducts = existingReviewId
      ? await tx
          .select({ productId: reviewProducts.productId })
          .from(reviewProducts)
          .where(
            and(
              eq(reviewProducts.reviewId, existingReviewId),
              inArray(reviewProducts.productId, productIds),
            ),
          )
      : []

    const validProductIds = new Set([
      ...activeProducts.map((product) => product.id),
      ...linkedProducts.map((product) => product.productId),
    ])

    if (validProductIds.size !== productIds.length) {
      throwApiError(400, 'REVIEWS_PRODUCT_INVALID')
    }
  }
}

async function loadAdminReviews(
  locale: SupportedLocale,
  reviewId?: string,
): Promise<AdminReview[]> {
  const db = getDb()
  const rows = await db
    .select()
    .from(reviews)
    .where(reviewId ? eq(reviews.id, reviewId) : undefined)
    .orderBy(desc(reviews.updatedAt), desc(reviews.createdAt))

  if (!rows.length) {
    return []
  }

  const reviewIds = rows.map((row) => row.id)
  const translationRows = await db
    .select()
    .from(reviewTranslations)
    .where(inArray(reviewTranslations.reviewId, reviewIds))

  const translationsByReview = new Map<string, AdminReviewTranslation[]>()

  for (const translation of translationRows) {
    const list = translationsByReview.get(translation.reviewId) ?? []

    list.push({
      locale: translation.locale as SupportedLocale,
      title: translation.title,
      slug: translation.slug,
      description: translation.description,
      content: translation.content,
    })
    translationsByReview.set(translation.reviewId, list)
  }

  for (const [id, translations] of translationsByReview) {
    translationsByReview.set(id, sortByLocaleOrder(translations))
  }

  const activeCategory = alias(
    categoryTranslations,
    'admin_review_category_active',
  )
  const fallbackCategory = alias(
    categoryTranslations,
    'admin_review_category_fallback',
  )

  const categoryRows = await db
    .select({
      reviewId: reviewCategories.reviewId,
      id: categories.id,
      name: sql<string>`coalesce(${activeCategory.name}, ${fallbackCategory.name}, ${categories.id}::text)`,
      slug: sql<string>`coalesce(${activeCategory.slug}, ${fallbackCategory.slug}, ${categories.id}::text)`,
    })
    .from(reviewCategories)
    .innerJoin(categories, eq(reviewCategories.categoryId, categories.id))
    .leftJoin(
      activeCategory,
      and(
        eq(activeCategory.categoryId, categories.id),
        eq(activeCategory.locale, locale),
      ),
    )
    .leftJoin(
      fallbackCategory,
      and(
        eq(fallbackCategory.categoryId, categories.id),
        eq(fallbackCategory.locale, fallbackLocale),
      ),
    )
    .where(inArray(reviewCategories.reviewId, reviewIds))

  const categoriesByReview = new Map<string, AdminReviewOptionCategory[]>()

  for (const { reviewId: ownerId, ...category } of categoryRows) {
    categoriesByReview.set(ownerId, [
      ...(categoriesByReview.get(ownerId) ?? []),
      category,
    ])
  }

  const activeProduct = alias(
    productTranslations,
    'admin_review_product_active',
  )
  const fallbackProduct = alias(
    productTranslations,
    'admin_review_product_fallback',
  )

  const productRows = await db
    .select({
      reviewId: reviewProducts.reviewId,
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      name: sql<string>`coalesce(${activeProduct.name}, ${fallbackProduct.name}, ${products.sku})`,
    })
    .from(reviewProducts)
    .innerJoin(products, eq(reviewProducts.productId, products.id))
    .leftJoin(
      activeProduct,
      and(
        eq(activeProduct.productId, products.id),
        eq(activeProduct.locale, locale),
      ),
    )
    .leftJoin(
      fallbackProduct,
      and(
        eq(fallbackProduct.productId, products.id),
        eq(fallbackProduct.locale, fallbackLocale),
      ),
    )
    .where(inArray(reviewProducts.reviewId, reviewIds))

  const productsByReview = new Map<string, AdminReviewOptionProduct[]>()

  for (const { reviewId: ownerId, ...product } of productRows) {
    productsByReview.set(ownerId, [
      ...(productsByReview.get(ownerId) ?? []),
      product,
    ])
  }

  const collator = new Intl.Collator(locale)

  for (const categoryList of categoriesByReview.values()) {
    categoryList.sort((first, second) =>
      collator.compare(first.name, second.name),
    )
  }

  for (const productList of productsByReview.values()) {
    productList.sort(
      (first, second) =>
        collator.compare(first.brand, second.brand) ||
        collator.compare(first.name, second.name),
    )
  }

  const coverMediaIds = [
    ...new Set(
      rows
        .map((row) => row.coverMediaId)
        .filter((value): value is string => Boolean(value)),
    ),
  ]
  const mediaRows = coverMediaIds.length
    ? await db
        .select({ id: media.id, key: media.key, alt: media.alt })
        .from(media)
        .where(inArray(media.id, coverMediaIds))
    : []
  const mediaById = new Map(mediaRows.map((row) => [row.id, row] as const))

  return rows.map((row) => {
    const mediaRow = row.coverMediaId
      ? mediaById.get(row.coverMediaId)
      : undefined

    return {
      id: row.id,
      status: row.status,
      coverImageUrl: mediaRow ? buildMediaUrl(mediaRow.key) : row.coverImageUrl,
      coverMediaId: row.coverMediaId,
      coverImageAlt: mediaRow?.alt ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      translations: translationsByReview.get(row.id) ?? [],
      categories: categoriesByReview.get(row.id) ?? [],
      products: productsByReview.get(row.id) ?? [],
    }
  })
}

export async function listAdminReviews(
  locale: SupportedLocale,
): Promise<AdminReview[]> {
  return loadAdminReviews(locale)
}

export async function getAdminReview(
  reviewId: string,
  locale: SupportedLocale,
): Promise<AdminReview | null> {
  const [review] = await loadAdminReviews(locale, reviewId)

  return review ?? null
}

export async function getAdminReviewOptions(
  locale: SupportedLocale,
): Promise<AdminReviewOptions> {
  const db = getDb()
  const activeCategory = alias(
    categoryTranslations,
    'review_option_category_active',
  )
  const fallbackCategory = alias(
    categoryTranslations,
    'review_option_category_fallback',
  )

  const categoryRows = await db
    .select({
      id: categories.id,
      name: localized(activeCategory.name, fallbackCategory.name, 'name'),
      slug: localized(activeCategory.slug, fallbackCategory.slug, 'slug'),
    })
    .from(categories)
    .leftJoin(
      activeCategory,
      and(
        eq(activeCategory.categoryId, categories.id),
        eq(activeCategory.locale, locale),
      ),
    )
    .leftJoin(
      fallbackCategory,
      and(
        eq(fallbackCategory.categoryId, categories.id),
        eq(fallbackCategory.locale, fallbackLocale),
      ),
    )
    .where(
      and(eq(categories.status, true), isNotNull(fallbackCategory.categoryId)),
    )

  const activeProduct = alias(
    productTranslations,
    'review_option_product_active',
  )
  const fallbackProduct = alias(
    productTranslations,
    'review_option_product_fallback',
  )

  const productRows = await db
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      name: localized(activeProduct.name, fallbackProduct.name, 'name'),
    })
    .from(products)
    .leftJoin(
      activeProduct,
      and(
        eq(activeProduct.productId, products.id),
        eq(activeProduct.locale, locale),
      ),
    )
    .leftJoin(
      fallbackProduct,
      and(
        eq(fallbackProduct.productId, products.id),
        eq(fallbackProduct.locale, fallbackLocale),
      ),
    )
    .where(and(eq(products.status, true), isNotNull(fallbackProduct.productId)))

  const collator = new Intl.Collator(locale)

  return {
    categories: categoryRows.sort((first, second) =>
      collator.compare(first.name, second.name),
    ),
    products: productRows.sort(
      (first, second) =>
        collator.compare(first.brand, second.brand) ||
        collator.compare(first.name, second.name),
    ),
  }
}

export async function createAdminReview(
  actor: AuthUser,
  input: SaveAdminReviewInput,
): Promise<{ id: string }> {
  const categoryIds = uniqueIds(input.categoryIds)
  const productIds = uniqueIds(input.productIds)

  try {
    const reviewId = await getDb().transaction(async (tx) => {
      await assertReviewRelations(tx, categoryIds, productIds)

      if (input.coverMediaId) {
        await assertMediaExists(tx, input.coverMediaId)
      }

      const [created] = await tx
        .insert(reviews)
        .values({
          createdBy: actor.id,
          updatedBy: actor.id,
          coverMediaId: input.coverMediaId ?? null,
          coverImageUrl: input.coverMediaId
            ? null
            : normalizeCoverImageUrl(input.coverImageUrl),
        })
        .returning({ id: reviews.id })

      const id = created!.id

      await tx.insert(reviewTranslations).values(
        input.translations.map((translation) => ({
          reviewId: id,
          locale: translation.locale,
          title: translation.title,
          slug: translation.slug,
          description: translation.description,
          content: translation.content,
        })),
      )

      if (categoryIds.length) {
        await tx.insert(reviewCategories).values(
          categoryIds.map((categoryId) => ({
            reviewId: id,
            categoryId,
          })),
        )
      }

      if (productIds.length) {
        await tx.insert(reviewProducts).values(
          productIds.map((productId) => ({
            reviewId: id,
            productId,
          })),
        )
      }

      return id
    })

    return { id: reviewId }
  } catch (error) {
    if (isUniqueViolation(error, 'review_translations_locale_slug_unique')) {
      throwApiError(409, 'REVIEWS_SLUG_TAKEN')
    }

    throw error
  }
}

export async function updateAdminReview(
  actor: AuthUser,
  reviewId: string,
  input: SaveAdminReviewInput,
): Promise<void> {
  const categoryIds = uniqueIds(input.categoryIds)
  const productIds = uniqueIds(input.productIds)
  const incomingLocales = input.translations.map(
    (translation) => translation.locale,
  )

  try {
    await getDb().transaction(async (tx) => {
      const [review] = await tx
        .select({
          id: reviews.id,
          status: reviews.status,
          coverMediaId: reviews.coverMediaId,
          coverImageUrl: reviews.coverImageUrl,
        })
        .from(reviews)
        .where(eq(reviews.id, reviewId))
        .limit(1)
        .for('update')

      if (!review) {
        throwApiError(404, 'REVIEWS_NOT_FOUND')
      }

      if (
        review.status === 'published' &&
        !incomingLocales.includes(fallbackLocale)
      ) {
        throwApiError(400, 'REVIEWS_TRANSLATION_REQUIRED')
      }

      const nextMediaId =
        input.coverMediaId === undefined
          ? review.coverMediaId
          : input.coverMediaId

      if (nextMediaId) {
        await assertMediaExists(tx, nextMediaId)
      }

      const nextCoverImageUrl = nextMediaId
        ? null
        : input.coverImageUrl !== undefined
          ? normalizeCoverImageUrl(input.coverImageUrl)
          : review.coverImageUrl

      await assertReviewRelations(tx, categoryIds, productIds, reviewId)

      await tx
        .delete(reviewTranslations)
        .where(
          and(
            eq(reviewTranslations.reviewId, reviewId),
            notInArray(reviewTranslations.locale, incomingLocales),
          ),
        )

      for (const translation of input.translations) {
        await tx
          .insert(reviewTranslations)
          .values({
            reviewId,
            locale: translation.locale,
            title: translation.title,
            slug: translation.slug,
            description: translation.description,
            content: translation.content,
          })
          .onConflictDoUpdate({
            target: [reviewTranslations.reviewId, reviewTranslations.locale],
            set: {
              title: translation.title,
              slug: translation.slug,
              description: translation.description,
              content: translation.content,
            },
          })
      }

      await tx
        .delete(reviewCategories)
        .where(eq(reviewCategories.reviewId, reviewId))

      if (categoryIds.length) {
        await tx.insert(reviewCategories).values(
          categoryIds.map((categoryId) => ({
            reviewId,
            categoryId,
          })),
        )
      }

      await tx
        .delete(reviewProducts)
        .where(eq(reviewProducts.reviewId, reviewId))

      if (productIds.length) {
        await tx.insert(reviewProducts).values(
          productIds.map((productId) => ({
            reviewId,
            productId,
          })),
        )
      }

      await tx
        .update(reviews)
        .set({
          coverMediaId: nextMediaId,
          coverImageUrl: nextCoverImageUrl,
          updatedBy: actor.id,
          updatedAt: new Date(),
        })
        .where(eq(reviews.id, reviewId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'review_translations_locale_slug_unique')) {
      throwApiError(409, 'REVIEWS_SLUG_TAKEN')
    }

    throw error
  }
}

export async function publishAdminReview(
  actor: AuthUser,
  reviewId: string,
): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [review] = await tx
      .select({ id: reviews.id, status: reviews.status })
      .from(reviews)
      .where(eq(reviews.id, reviewId))
      .limit(1)
      .for('update')

    if (!review) {
      throwApiError(404, 'REVIEWS_NOT_FOUND')
    }

    const translations = await tx
      .select({ locale: reviewTranslations.locale })
      .from(reviewTranslations)
      .where(eq(reviewTranslations.reviewId, reviewId))

    if (
      !translations.some((translation) => translation.locale === fallbackLocale)
    ) {
      throwApiError(400, 'REVIEWS_TRANSLATION_REQUIRED')
    }

    if (review.status === 'published') {
      return
    }

    await tx
      .update(reviews)
      .set({
        status: 'published',
        publishedAt: new Date(),
        publishedBy: actor.id,
        updatedBy: actor.id,
        updatedAt: new Date(),
      })
      .where(eq(reviews.id, reviewId))
  })
}

export async function archiveAdminReview(
  actor: AuthUser,
  reviewId: string,
): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [review] = await tx
      .select({ id: reviews.id, status: reviews.status })
      .from(reviews)
      .where(eq(reviews.id, reviewId))
      .limit(1)
      .for('update')

    if (!review) {
      throwApiError(404, 'REVIEWS_NOT_FOUND')
    }

    if (review.status === 'archived') {
      return
    }

    await tx
      .update(reviews)
      .set({
        status: 'archived',
        updatedBy: actor.id,
        updatedAt: new Date(),
      })
      .where(eq(reviews.id, reviewId))
  })
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [review] = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(eq(reviews.id, reviewId))
      .limit(1)
      .for('update')

    if (!review) {
      throwApiError(404, 'REVIEWS_NOT_FOUND')
    }

    await tx.delete(reviews).where(eq(reviews.id, reviewId))
  })
}
