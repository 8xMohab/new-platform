import { and, desc, eq, notInArray } from 'drizzle-orm'
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import { buildContentPath } from '#shared/utils/content'
import { getDb } from '../db'
import { productTranslations, products } from '../db/schema'
import { isUniqueViolation } from '../utils/db-error'

export interface AdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  contentPath: string | null
}

export interface AdminProduct {
  id: string
  sku: string
  brand: string
  status: boolean
  createdAt: Date
  updatedAt: Date
  translations: AdminProductTranslation[]
}

export interface UpdateAdminProductTranslationInput {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  contentPath: string | null
}

function toAdminTranslation(row: {
  locale: string | null
  name: string | null
  slug: string | null
  description: string | null
  contentPath: string | null
}): AdminProductTranslation | null {
  if (!row.locale || !row.name || !row.slug || !row.description) {
    return null
  }

  return {
    locale: row.locale as SupportedLocale,
    name: row.name,
    slug: row.slug,
    description: row.description,
    contentPath: row.contentPath,
  }
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const rows = await getDb()
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      locale: productTranslations.locale,
      name: productTranslations.name,
      slug: productTranslations.slug,
      description: productTranslations.description,
      contentPath: productTranslations.contentPath,
    })
    .from(products)
    .leftJoin(
      productTranslations,
      eq(productTranslations.productId, products.id),
    )
    .orderBy(desc(products.createdAt), desc(products.id))

  const grouped = new Map<string, AdminProduct>()

  for (const row of rows) {
    const product = grouped.get(row.id) ?? {
      id: row.id,
      sku: row.sku,
      brand: row.brand,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      translations: [],
    }
    const translation = toAdminTranslation(row)

    if (translation) {
      product.translations.push(translation)
    }

    grouped.set(row.id, product)
  }

  const localeOrder = new Map(
    supportedLocales.map(({ code }, index) => [code, index] as const),
  )

  for (const product of grouped.values()) {
    product.translations.sort(
      (first, second) =>
        (localeOrder.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
        (localeOrder.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
    )
  }

  return [...grouped.values()]
}

export async function getAdminProduct(
  productId: string,
): Promise<AdminProduct | null> {
  const [product] = await getDb()
    .select({
      id: products.id,
      sku: products.sku,
      brand: products.brand,
      status: products.status,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1)

  if (!product) {
    return null
  }

  const translations = await getDb()
    .select({
      locale: productTranslations.locale,
      name: productTranslations.name,
      slug: productTranslations.slug,
      description: productTranslations.description,
      contentPath: productTranslations.contentPath,
    })
    .from(productTranslations)
    .where(eq(productTranslations.productId, productId))

  return {
    ...product,
    translations: translations
      .map(toAdminTranslation)
      .filter((translation): translation is AdminProductTranslation =>
        Boolean(translation),
      ),
  }
}

/**
 * Replaces the product's translation set and refreshes its content links.
 * Translations omitted from the payload are removed, so the administrative
 * form always submits the complete set it wants to keep.
 */
export async function updateAdminProductTranslations(
  productId: string,
  translations: UpdateAdminProductTranslationInput[],
): Promise<AdminProduct> {
  for (const translation of translations) {
    if (
      translation.contentPath &&
      translation.contentPath !==
        buildContentPath('products', productId, translation.locale)
    ) {
      throwApiError(400, 'PRODUCTS_CONTENT_PATH_INVALID')
    }
  }

  try {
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

      const locales = translations.map((translation) => translation.locale)

      await tx
        .delete(productTranslations)
        .where(
          and(
            eq(productTranslations.productId, productId),
            locales.length
              ? notInArray(productTranslations.locale, locales)
              : undefined,
          ),
        )

      for (const translation of translations) {
        await tx
          .insert(productTranslations)
          .values({ productId, ...translation })
          .onConflictDoUpdate({
            target: [productTranslations.productId, productTranslations.locale],
            set: {
              name: translation.name,
              slug: translation.slug,
              description: translation.description,
              contentPath: translation.contentPath,
            },
          })
      }

      await tx
        .update(products)
        .set({ updatedAt: new Date() })
        .where(eq(products.id, productId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'product_translations_locale_slug_unique')) {
      throwApiError(409, 'PRODUCTS_SLUG_TAKEN')
    }

    throw error
  }

  const updated = await getAdminProduct(productId)

  if (!updated) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  return updated
}
