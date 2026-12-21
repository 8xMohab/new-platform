import {
  and,
  count,
  desc,
  eq,
  inArray,
  isNotNull,
  notInArray,
  sql,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminCategory,
  AdminCategoryDetail,
  AdminCategoryOptions,
  AdminCategoryProduct,
  AdminCategoryReview,
  AdminCategoryTranslation,
} from '#shared/types/categories'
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
import { isUniqueViolation } from '../utils/db-error'
import { localized } from '../utils/localized'

export interface SaveAdminCategoryInput {
  translations: AdminCategoryTranslation[]
  productIds: string[]
  reviewIds: string[]
}

const localeOrder = new Map(
  supportedLocales.map(({ code }, index) => [code, index] as const),
)

function sortTranslations(
  translations: AdminCategoryTranslation[],
): AdminCategoryTranslation[] {
  return translations.sort(
    (first, second) =>
      (localeOrder.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (localeOrder.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

function toTranslation(row: {
  locale: string
  name: string
  slug: string
  description: string
}): AdminCategoryTranslation {
  return {
    locale: row.locale as SupportedLocale,
    name: row.name,
    slug: row.slug,
    description: row.description,
  }
}

async function loadTranslations(
  categoryIds: string[],
): Promise<Map<string, AdminCategoryTranslation[]>> {
  const grouped = new Map<string, AdminCategoryTranslation[]>()

  if (categoryIds.length === 0) {
    return grouped
  }

  const rows = await getDb()
    .select()
    .from(categoryTranslations)
    .where(inArray(categoryTranslations.categoryId, categoryIds))

  for (const row of rows) {
    grouped.set(row.categoryId, [
      ...(grouped.get(row.categoryId) ?? []),
      toTranslation(row),
    ])
  }

  for (const [id, translations] of grouped) {
    grouped.set(id, sortTranslations(translations))
  }

  return grouped
}

async function loadCounts(categoryIds: string[]): Promise<{
  products: Map<string, number>
  reviews: Map<string, number>
}> {
  const empty = {
    products: new Map<string, number>(),
    reviews: new Map<string, number>(),
  }

  if (categoryIds.length === 0) {
    return empty
  }

  const db = getDb()

  const [productCounts, reviewCounts] = await Promise.all([
    db
      .select({
        categoryId: productCategories.categoryId,
        value: count().mapWith(Number),
      })
      .from(productCategories)
      .where(inArray(productCategories.categoryId, categoryIds))
      .groupBy(productCategories.categoryId),
    db
      .select({
        categoryId: reviewCategories.categoryId,
        value: count().mapWith(Number),
      })
      .from(reviewCategories)
      .where(inArray(reviewCategories.categoryId, categoryIds))
      .groupBy(reviewCategories.categoryId),
  ])

  return {
    products: new Map(
      productCounts.map((row) => [row.categoryId, row.value] as const),
    ),
    reviews: new Map(
      reviewCounts.map((row) => [row.categoryId, row.value] as const),
    ),
  }
}

function toAdminCategory(
  row: typeof categories.$inferSelect,
  translations: AdminCategoryTranslation[],
  productCount: number,
  reviewCount: number,
): AdminCategory {
  return {
    id: row.id,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    translations,
    productCount,
    reviewCount,
  }
}

export async function listAdminCategories(): Promise<AdminCategory[]> {
  const db = getDb()
  const rows = await db
    .select()
    .from(categories)
    .orderBy(desc(categories.updatedAt), desc(categories.createdAt))

  const categoryIds = rows.map((row) => row.id)
  const [translations, counts] = await Promise.all([
    loadTranslations(categoryIds),
    loadCounts(categoryIds),
  ])

  return rows.map((row) =>
    toAdminCategory(
      row,
      translations.get(row.id) ?? [],
      counts.products.get(row.id) ?? 0,
      counts.reviews.get(row.id) ?? 0,
    ),
  )
}

async function loadCategoryProducts(
  categoryId: string,
  locale: SupportedLocale,
): Promise<AdminCategoryProduct[]> {
  const active = alias(productTranslations, 'admin_category_product_active')
  const fallback = alias(productTranslations, 'admin_category_product_fallback')

  const rows = await getDb()
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      name: localized(active.name, fallback.name, 'name'),
    })
    .from(productCategories)
    .innerJoin(products, eq(productCategories.productId, products.id))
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
    .where(eq(productCategories.categoryId, categoryId))

  const collator = new Intl.Collator(locale)

  return rows.sort(
    (first, second) =>
      collator.compare(first.brand, second.brand) ||
      collator.compare(first.name, second.name),
  )
}

async function loadCategoryReviews(
  categoryId: string,
  locale: SupportedLocale,
): Promise<AdminCategoryReview[]> {
  const active = alias(reviewTranslations, 'admin_category_review_active')
  const fallback = alias(reviewTranslations, 'admin_category_review_fallback')

  const rows = await getDb()
    .select({
      id: reviews.id,
      status: reviews.status,
      title: sql<string>`coalesce(${active.title}, ${fallback.title}, ${reviews.id}::text)`,
      slug: sql<string>`coalesce(${active.slug}, ${fallback.slug}, ${reviews.id}::text)`,
    })
    .from(reviewCategories)
    .innerJoin(reviews, eq(reviewCategories.reviewId, reviews.id))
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
    .where(eq(reviewCategories.categoryId, categoryId))
    .orderBy(desc(reviews.updatedAt), desc(reviews.id))

  return rows
}

async function assertCategoryAssociations(
  tx: Pick<ReturnType<typeof getDb>, 'select'>,
  productIds: string[],
  reviewIds: string[],
): Promise<void> {
  if (productIds.length) {
    const linkedProducts = await tx
      .select({ id: products.id })
      .from(products)
      .where(inArray(products.id, productIds))

    if (linkedProducts.length !== productIds.length) {
      throwApiError(400, 'CATEGORIES_PRODUCT_INVALID')
    }
  }

  if (reviewIds.length) {
    const linkedReviews = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(inArray(reviews.id, reviewIds))

    if (linkedReviews.length !== reviewIds.length) {
      throwApiError(400, 'CATEGORIES_REVIEW_INVALID')
    }
  }
}

export async function getAdminCategoryOptions(
  locale: SupportedLocale,
): Promise<AdminCategoryOptions> {
  const activeProduct = alias(
    productTranslations,
    'category_option_product_active',
  )
  const fallbackProduct = alias(
    productTranslations,
    'category_option_product_fallback',
  )
  const activeReview = alias(
    reviewTranslations,
    'category_option_review_active',
  )
  const fallbackReview = alias(
    reviewTranslations,
    'category_option_review_fallback',
  )

  const [productRows, reviewRows] = await Promise.all([
    getDb()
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
      .where(
        and(eq(products.status, true), isNotNull(fallbackProduct.productId)),
      ),
    getDb()
      .select({
        id: reviews.id,
        status: reviews.status,
        title: sql<string>`coalesce(${activeReview.title}, ${fallbackReview.title})`,
        slug: sql<string>`coalesce(${activeReview.slug}, ${fallbackReview.slug})`,
      })
      .from(reviews)
      .leftJoin(
        activeReview,
        and(
          eq(activeReview.reviewId, reviews.id),
          eq(activeReview.locale, locale),
        ),
      )
      .leftJoin(
        fallbackReview,
        and(
          eq(fallbackReview.reviewId, reviews.id),
          eq(fallbackReview.locale, fallbackLocale),
        ),
      )
      .where(isNotNull(fallbackReview.reviewId)),
  ])

  const collator = new Intl.Collator(locale)

  return {
    products: productRows.sort(
      (first, second) =>
        collator.compare(first.brand, second.brand) ||
        collator.compare(first.name, second.name),
    ),
    reviews: reviewRows.sort(
      (first, second) =>
        collator.compare(first.title, second.title) ||
        collator.compare(first.id, second.id),
    ),
  }
}

export async function getAdminCategory(
  categoryId: string,
  locale: SupportedLocale,
): Promise<AdminCategoryDetail | null> {
  const [category] = await getDb()
    .select()
    .from(categories)
    .where(eq(categories.id, categoryId))
    .limit(1)

  if (!category) {
    return null
  }

  const [translations, products, reviews] = await Promise.all([
    loadTranslations([categoryId]),
    loadCategoryProducts(categoryId, locale),
    loadCategoryReviews(categoryId, locale),
  ])

  return {
    ...toAdminCategory(
      category,
      translations.get(categoryId) ?? [],
      products.length,
      reviews.length,
    ),
    products,
    reviews,
  }
}

export async function createAdminCategory(
  actor: AuthUser,
  input: SaveAdminCategoryInput,
): Promise<AdminCategoryDetail> {
  try {
    const categoryId = await getDb().transaction(async (tx) => {
      await assertCategoryAssociations(tx, input.productIds, input.reviewIds)

      const [created] = await tx
        .insert(categories)
        .values({ createdBy: actor.id })
        .returning({ id: categories.id })

      const id = created!.id

      await tx.insert(categoryTranslations).values(
        input.translations.map((translation) => ({
          categoryId: id,
          locale: translation.locale,
          name: translation.name,
          slug: translation.slug,
          description: translation.description,
        })),
      )

      if (input.productIds.length) {
        await tx.insert(productCategories).values(
          input.productIds.map((productId) => ({
            categoryId: id,
            productId,
          })),
        )
      }

      if (input.reviewIds.length) {
        await tx.insert(reviewCategories).values(
          input.reviewIds.map((reviewId) => ({
            categoryId: id,
            reviewId,
          })),
        )
      }

      return id
    })

    const category = await getAdminCategory(categoryId, fallbackLocale)

    if (!category) {
      throwApiError(500, 'CATEGORIES_NOT_FOUND')
    }

    return category
  } catch (error) {
    if (isUniqueViolation(error, 'category_translations_locale_slug_unique')) {
      throwApiError(409, 'CATEGORIES_SLUG_TAKEN')
    }

    throw error
  }
}

export async function updateAdminCategory(
  categoryId: string,
  input: SaveAdminCategoryInput,
): Promise<AdminCategoryDetail> {
  const incomingLocales = input.translations.map(
    (translation) => translation.locale,
  )

  try {
    await getDb().transaction(async (tx) => {
      const [category] = await tx
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, categoryId))
        .limit(1)
        .for('update')

      if (!category) {
        throwApiError(404, 'CATEGORIES_NOT_FOUND')
      }

      await assertCategoryAssociations(tx, input.productIds, input.reviewIds)

      await tx
        .delete(categoryTranslations)
        .where(
          and(
            eq(categoryTranslations.categoryId, categoryId),
            notInArray(categoryTranslations.locale, incomingLocales),
          ),
        )

      for (const translation of input.translations) {
        await tx
          .insert(categoryTranslations)
          .values({
            categoryId,
            locale: translation.locale,
            name: translation.name,
            slug: translation.slug,
            description: translation.description,
          })
          .onConflictDoUpdate({
            target: [
              categoryTranslations.categoryId,
              categoryTranslations.locale,
            ],
            set: {
              name: translation.name,
              slug: translation.slug,
              description: translation.description,
            },
          })
      }

      await tx
        .update(categories)
        .set({ updatedAt: new Date() })
        .where(eq(categories.id, categoryId))

      await tx
        .delete(productCategories)
        .where(eq(productCategories.categoryId, categoryId))

      if (input.productIds.length) {
        await tx.insert(productCategories).values(
          input.productIds.map((productId) => ({
            categoryId,
            productId,
          })),
        )
      }

      await tx
        .delete(reviewCategories)
        .where(eq(reviewCategories.categoryId, categoryId))

      if (input.reviewIds.length) {
        await tx.insert(reviewCategories).values(
          input.reviewIds.map((reviewId) => ({
            categoryId,
            reviewId,
          })),
        )
      }
    })
  } catch (error) {
    if (isUniqueViolation(error, 'category_translations_locale_slug_unique')) {
      throwApiError(409, 'CATEGORIES_SLUG_TAKEN')
    }

    throw error
  }

  const updated = await getAdminCategory(categoryId, fallbackLocale)

  if (!updated) {
    throwApiError(404, 'CATEGORIES_NOT_FOUND')
  }

  return updated
}

export async function archiveAdminCategory(categoryId: string): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [category] = await tx
      .select({ id: categories.id, status: categories.status })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1)
      .for('update')

    if (!category) {
      throwApiError(404, 'CATEGORIES_NOT_FOUND')
    }

    if (!category.status) {
      return
    }

    await tx
      .update(categories)
      .set({ status: false, updatedAt: new Date() })
      .where(eq(categories.id, categoryId))
  })
}

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [category] = await tx
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1)
      .for('update')

    if (!category) {
      throwApiError(404, 'CATEGORIES_NOT_FOUND')
    }

    const [linkedProducts, linkedReviews] = await Promise.all([
      tx
        .select({ value: count().mapWith(Number) })
        .from(productCategories)
        .where(eq(productCategories.categoryId, categoryId)),
      tx
        .select({ value: count().mapWith(Number) })
        .from(reviewCategories)
        .where(eq(reviewCategories.categoryId, categoryId)),
    ])

    if (
      (linkedProducts[0]?.value ?? 0) > 0 ||
      (linkedReviews[0]?.value ?? 0) > 0
    ) {
      throwApiError(409, 'CATEGORIES_IN_USE')
    }

    await tx.delete(categories).where(eq(categories.id, categoryId))
  })
}
