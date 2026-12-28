import { and, desc, eq, notInArray } from 'drizzle-orm'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import { getDb } from '../db'
import { media, productTranslations, products } from '../db/schema'
import { isUniqueViolation } from '../utils/db-error'
import { buildMediaUrl } from '../utils/r2'

export interface AdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  content: string | null
}

export interface AdminProduct {
  id: string
  sku: string
  brand: string
  status: boolean
  imageMediaId: string | null
  imageUrl: string | null
  imageAlt: string | null
  createdAt: Date
  updatedAt: Date
  translations: AdminProductTranslation[]
}

export interface UpdateAdminProductTranslationInput {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  content?: string | null
}

function normalizeContent(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function toAdminTranslation(row: {
  locale: string | null
  name: string | null
  slug: string | null
  description: string | null
  content: string | null
}): AdminProductTranslation | null {
  if (!row.locale || !row.name || !row.slug || !row.description) {
    return null
  }

  return {
    locale: row.locale as SupportedLocale,
    name: row.name,
    slug: row.slug,
    description: row.description,
    content: row.content,
  }
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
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
      locale: productTranslations.locale,
      name: productTranslations.name,
      slug: productTranslations.slug,
      description: productTranslations.description,
      content: productTranslations.content,
    })
    .from(products)
    .leftJoin(media, eq(products.imageMediaId, media.id))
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
      imageMediaId: row.imageMediaId,
      imageUrl: row.imageMediaKey ? buildMediaUrl(row.imageMediaKey) : null,
      imageAlt: row.imageMediaAlt,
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

  const translations = await getDb()
    .select({
      locale: productTranslations.locale,
      name: productTranslations.name,
      slug: productTranslations.slug,
      description: productTranslations.description,
      content: productTranslations.content,
    })
    .from(productTranslations)
    .where(eq(productTranslations.productId, productId))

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
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    translations: translations
      .map(toAdminTranslation)
      .filter((translation): translation is AdminProductTranslation =>
        Boolean(translation),
      ),
  }
}

/**
 * Replaces the product's translation set. Translations omitted from the
 * payload are removed, so the administrative form always submits the complete
 * set it wants to keep. Detailed Markdown content is normalized and stored on
 * the translation row itself. When a translation omits `content`, any stored
 * Markdown for that locale is preserved; pass `null` to clear it.
 */
export async function updateAdminProductTranslations(
  productId: string,
  translations: UpdateAdminProductTranslationInput[],
  imageMediaId?: string | null,
): Promise<AdminProduct> {
  if (
    !translations.some((translation) => translation.locale === fallbackLocale)
  ) {
    throwApiError(400, 'PRODUCTS_TRANSLATION_REQUIRED')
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

      if (imageMediaId) {
        const [mediaRow] = await tx
          .select({ id: media.id })
          .from(media)
          .where(eq(media.id, imageMediaId))
          .limit(1)

        if (!mediaRow) {
          throwApiError(400, 'PRODUCTS_MEDIA_INVALID')
        }
      }

      const existingTranslations = await tx
        .select({
          locale: productTranslations.locale,
          content: productTranslations.content,
        })
        .from(productTranslations)
        .where(eq(productTranslations.productId, productId))

      const existingContent = new Map(
        existingTranslations.map((translation) => [
          translation.locale,
          translation.content,
        ]),
      )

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
        const content =
          translation.content === undefined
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

      await tx
        .update(products)
        .set({
          updatedAt: new Date(),
          ...(imageMediaId === undefined ? {} : { imageMediaId }),
        })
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

  const updated = await getAdminProduct(productId)

  if (!updated) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  return updated
}
