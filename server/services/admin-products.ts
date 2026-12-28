import { and, desc, eq, inArray, isNotNull, notInArray, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminProduct,
  AdminProductCategory,
  AdminProductOptions,
  AdminProductTranslation,
  SaveAdminProductInput,
  SaveAdminProductTranslation,
} from '#shared/types/products'
import { getDb } from '../db'
import {
  categories,
  categoryTranslations,
  media,
  productCategories,
  productTranslations,
  products,
} from '../db/schema'
import { assertPermission } from '../utils/auth'
import { isUniqueViolation } from '../utils/db-error'
import { buildMediaUrl } from '../utils/r2'

const localeOrder = new Map(
  supportedLocales.map(({ code }, index) => [code, index] as const),
)

function normalizeContent(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)]
}

function sortTranslations(
  translations: AdminProductTranslation[],
): AdminProductTranslation[] {
  return translations.sort(
    (first, second) =>
      (localeOrder.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (localeOrder.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

function toAdminTranslation(row: {
  locale: string
  name: string
  slug: string
  description: string
  content: string | null
}): AdminProductTranslation {
  return {
    locale: row.locale as SupportedLocale,
    name: row.name,
    slug: row.slug,
    description: row.description,
    content: row.content,
  }
}

async function loadProductTranslations(
  productIds: string[],
): Promise<Map<string, AdminProductTranslation[]>> {
  const grouped = new Map<string, AdminProductTranslation[]>()

  if (productIds.length === 0) {
    return grouped
  }

  const rows = await getDb()
    .select()
    .from(productTranslations)
    .where(inArray(productTranslations.productId, productIds))

  for (const row of rows) {
    grouped.set(row.productId, [
      ...(grouped.get(row.productId) ?? []),
      toAdminTranslation(row),
    ])
  }

  for (const [id, translations] of grouped) {
    grouped.set(id, sortTranslations(translations))
  }

  return grouped
}

async function loadProductCategories(
  productIds: string[],
  locale: SupportedLocale,
): Promise<Map<string, AdminProductCategory[]>> {
  const grouped = new Map<string, AdminProductCategory[]>()

  if (productIds.length === 0) {
    return grouped
  }

  const active = alias(categoryTranslations, 'admin_product_category_active')
  const fallback = alias(
    categoryTranslations,
    'admin_product_category_fallback',
  )

  const rows = await getDb()
    .select({
      productId: productCategories.productId,
      id: categories.id,
      name: sql<string>`coalesce(${active.name}, ${fallback.name}, ${categories.id}::text)`,
      slug: sql<string>`coalesce(${active.slug}, ${fallback.slug}, ${categories.id}::text)`,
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
    .where(inArray(productCategories.productId, productIds))

  for (const { productId, ...category } of rows) {
    grouped.set(productId, [...(grouped.get(productId) ?? []), category])
  }

  const collator = new Intl.Collator(locale)

  for (const categoryList of grouped.values()) {
    categoryList.sort((first, second) =>
      collator.compare(first.name, second.name),
    )
  }

  return grouped
}

export async function listAdminProducts(
  locale: SupportedLocale = fallbackLocale,
): Promise<AdminProduct[]> {
  const rows = await getDb()
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      imageMediaId: products.imageMediaId,
      imageMediaKey: media.key,
      imageMediaAlt: media.alt,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .leftJoin(media, eq(products.imageMediaId, media.id))
    .orderBy(desc(products.createdAt), desc(products.id))

  const productIds = rows.map((row) => row.id)
  const [translationsByProduct, categoriesByProduct] = await Promise.all([
    loadProductTranslations(productIds),
    loadProductCategories(productIds, locale),
  ])

  return rows.map((row) => ({
    id: row.id,
    sku: row.sku,
    brand: row.brand,
    status: row.status,
    imageMediaId: row.imageMediaId,
    imageUrl: row.imageMediaKey ? buildMediaUrl(row.imageMediaKey) : null,
    imageAlt: row.imageMediaAlt,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    translations: translationsByProduct.get(row.id) ?? [],
    categories: categoriesByProduct.get(row.id) ?? [],
  }))
}

export async function getAdminProduct(
  productId: string,
  locale: SupportedLocale = fallbackLocale,
): Promise<AdminProduct | null> {
  const [product] = await getDb()
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      imageMediaId: products.imageMediaId,
      imageMediaKey: media.key,
      imageMediaAlt: media.alt,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .leftJoin(media, eq(products.imageMediaId, media.id))
    .where(eq(products.id, productId))
    .limit(1)

  if (!product) {
    return null
  }

  const [translationsByProduct, categoriesByProduct] = await Promise.all([
    loadProductTranslations([productId]),
    loadProductCategories([productId], locale),
  ])

  return {
    id: product.id,
    sku: product.sku,
    brand: product.brand,
    status: product.status,
    imageMediaId: product.imageMediaId,
    imageUrl: product.imageMediaKey
      ? buildMediaUrl(product.imageMediaKey)
      : null,
    imageAlt: product.imageMediaAlt,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    translations: translationsByProduct.get(productId) ?? [],
    categories: categoriesByProduct.get(productId) ?? [],
  }
}

export async function getAdminProductOptions(
  locale: SupportedLocale,
): Promise<AdminProductOptions> {
  const active = alias(categoryTranslations, 'product_option_category_active')
  const fallback = alias(
    categoryTranslations,
    'product_option_category_fallback',
  )

  const rows = await getDb()
    .select({
      id: categories.id,
      name: sql<string>`coalesce(${active.name}, ${fallback.name}, ${categories.id}::text)`,
      slug: sql<string>`coalesce(${active.slug}, ${fallback.slug}, ${categories.id}::text)`,
    })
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
    .where(and(eq(categories.status, true), isNotNull(fallback.categoryId)))

  const brandRows = await getDb()
    .selectDistinct({ brand: products.brand })
    .from(products)

  const collator = new Intl.Collator(locale)

  return {
    categories: rows.sort((first, second) =>
      collator.compare(first.name, second.name),
    ),
    brands: brandRows
      .map((row) => row.brand.trim())
      .filter(Boolean)
      .sort((first, second) => collator.compare(first, second)),
  }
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
    throwApiError(400, 'PRODUCTS_MEDIA_INVALID')
  }
}

async function assertProductCategories(
  tx: Pick<ReturnType<typeof getDb>, 'select'>,
  categoryIds: string[],
  existingProductId?: string,
): Promise<void> {
  if (categoryIds.length === 0) {
    return
  }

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

  const linkedCategories = existingProductId
    ? await tx
        .select({ categoryId: productCategories.categoryId })
        .from(productCategories)
        .where(
          and(
            eq(productCategories.productId, existingProductId),
            inArray(productCategories.categoryId, categoryIds),
          ),
        )
    : []

  const validIds = new Set([
    ...activeCategories.map((category) => category.id),
    ...linkedCategories.map((category) => category.categoryId),
  ])

  if (validIds.size !== categoryIds.length) {
    throwApiError(400, 'PRODUCTS_CATEGORY_INVALID')
  }
}

async function replaceProductTranslations(
  tx: Pick<ReturnType<typeof getDb>, 'select' | 'delete' | 'insert'>,
  productId: string,
  translations: SaveAdminProductTranslation[],
  preserveExistingContent: boolean,
): Promise<void> {
  const existingContent = new Map<string, string | null>()

  if (preserveExistingContent) {
    const existing = await tx
      .select({
        locale: productTranslations.locale,
        content: productTranslations.content,
      })
      .from(productTranslations)
      .where(eq(productTranslations.productId, productId))

    for (const row of existing) {
      existingContent.set(row.locale, row.content)
    }
  }

  const incomingLocales = translations.map((translation) => translation.locale)

  await tx
    .delete(productTranslations)
    .where(
      and(
        eq(productTranslations.productId, productId),
        incomingLocales.length
          ? notInArray(productTranslations.locale, incomingLocales)
          : undefined,
      ),
    )

  for (const translation of translations) {
    const content =
      preserveExistingContent && translation.content === undefined
        ? (existingContent.get(translation.locale) ?? null)
        : normalizeContent(translation.content)

    await tx
      .insert(productTranslations)
      .values({ productId, ...translation, content })
      .onConflictDoUpdate({
        target: [productTranslations.productId, productTranslations.locale],
        set: {
          name: translation.name,
          slug: translation.slug,
          description: translation.description,
          content,
        },
      })
  }
}

export async function createAdminProduct(
  actor: AuthUser,
  input: SaveAdminProductInput,
): Promise<{ id: string }> {
  if (!input.status) {
    assertPermission(actor, 'products_archive')
  }

  const categoryIds = uniqueIds(input.categoryIds)

  try {
    const productId = await getDb().transaction(async (tx) => {
      await assertProductCategories(tx, categoryIds)

      if (input.imageMediaId) {
        await assertMediaExists(tx, input.imageMediaId)
      }

      const [created] = await tx
        .insert(products)
        .values({
          createdBy: actor.id,
          sku: input.sku,
          brand: input.brand,
          status: input.status,
          imageMediaId: input.imageMediaId ?? null,
        })
        .returning({ id: products.id })

      const id = created!.id

      await replaceProductTranslations(tx, id, input.translations, false)

      if (categoryIds.length) {
        await tx.insert(productCategories).values(
          categoryIds.map((categoryId) => ({
            productId: id,
            categoryId,
          })),
        )
      }

      return id
    })

    return { id: productId }
  } catch (error) {
    if (isUniqueViolation(error, 'products_sku_unique')) {
      throwApiError(409, 'PRODUCTS_SKU_TAKEN')
    }

    if (isUniqueViolation(error, 'product_translations_locale_slug_unique')) {
      throwApiError(409, 'PRODUCTS_SLUG_TAKEN')
    }

    throw error
  }
}

export async function updateAdminProduct(
  actor: AuthUser,
  productId: string,
  input: SaveAdminProductInput,
): Promise<void> {
  const categoryIds = uniqueIds(input.categoryIds)

  try {
    await getDb().transaction(async (tx) => {
      const [product] = await tx
        .select({
          id: products.id,
          status: products.status,
          imageMediaId: products.imageMediaId,
        })
        .from(products)
        .where(eq(products.id, productId))
        .limit(1)
        .for('update')

      if (!product) {
        throwApiError(404, 'PRODUCTS_NOT_FOUND')
      }

      if (input.status !== product.status) {
        assertPermission(actor, 'products_archive')
      }

      await assertProductCategories(tx, categoryIds, productId)

      const nextImageMediaId =
        input.imageMediaId === undefined
          ? product.imageMediaId
          : input.imageMediaId

      if (nextImageMediaId) {
        await assertMediaExists(tx, nextImageMediaId)
      }

      await replaceProductTranslations(tx, productId, input.translations, true)

      await tx
        .delete(productCategories)
        .where(eq(productCategories.productId, productId))

      if (categoryIds.length) {
        await tx.insert(productCategories).values(
          categoryIds.map((categoryId) => ({
            productId,
            categoryId,
          })),
        )
      }

      await tx
        .update(products)
        .set({
          sku: input.sku,
          brand: input.brand,
          status: input.status,
          imageMediaId: nextImageMediaId,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'products_sku_unique')) {
      throwApiError(409, 'PRODUCTS_SKU_TAKEN')
    }

    if (isUniqueViolation(error, 'product_translations_locale_slug_unique')) {
      throwApiError(409, 'PRODUCTS_SLUG_TAKEN')
    }

    throw error
  }
}

/**
 * Returns the stored Markdown for one product translation together with the
 * product's existence checks. Used by the inline content editor.
 */
export async function getAdminProductTranslationContent(
  productId: string,
  locale: SupportedLocale,
): Promise<{ locale: SupportedLocale; content: string | null }> {
  const [product] = await getDb()
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1)

  if (!product) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  const [translation] = await getDb()
    .select({ content: productTranslations.content })
    .from(productTranslations)
    .where(
      and(
        eq(productTranslations.productId, productId),
        eq(productTranslations.locale, locale),
      ),
    )
    .limit(1)

  if (!translation) {
    throwApiError(404, 'PRODUCTS_TRANSLATION_NOT_FOUND')
  }

  return { locale, content: translation.content }
}

/**
 * Updates only one translation's detailed Markdown. Used by the inline editor
 * on the public product page, where metadata stays in the administrative form.
 */
export async function updateAdminProductTranslationContent(
  productId: string,
  locale: SupportedLocale,
  content: string | null,
): Promise<AdminProduct> {
  const normalized = normalizeContent(content)

  await getDb().transaction(async (tx) => {
    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)
      .for('update')

    if (!product) {
      throwApiError(404, 'PRODUCTS_NOT_FOUND')
    }

    const [translation] = await tx
      .update(productTranslations)
      .set({ content: normalized })
      .where(
        and(
          eq(productTranslations.productId, productId),
          eq(productTranslations.locale, locale),
        ),
      )
      .returning({ id: productTranslations.id })

    if (!translation) {
      throwApiError(404, 'PRODUCTS_TRANSLATION_NOT_FOUND')
    }

    await tx
      .update(products)
      .set({ updatedAt: new Date() })
      .where(eq(products.id, productId))
  })

  const updated = await getAdminProduct(productId, locale)

  if (!updated) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  return updated
}
