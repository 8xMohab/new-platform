import { and, countDistinct, desc, eq, inArray, sql } from 'drizzle-orm'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import { verificationConfig } from '#shared/config/verification'
import { splitQuantityIntoSegments } from '#shared/utils/segments'
import { getCodeQuantity } from '#shared/utils/verification'
import { getDb } from '../db'
import {
  batches,
  items,
  productTranslations,
  products,
  segments,
} from '../db/schema'

/** The list is a plain card grid until paging and filtering are added. */
const MAX_LISTED_BATCHES = 100
const MAX_PRODUCT_OPTIONS = 500

export function listBatches() {
  return getDb()
    .select({
      id: batches.id,
      label: batches.label,
      batchNumber: batches.batchNumber,
      status: batches.status,
      createdAt: batches.createdAt,
      updatedAt: batches.updatedAt,
      itemCount: countDistinct(items.id).mapWith(Number),
      unitQuantity: sql<number>`coalesce(sum(${items.quantity}), 0)`.mapWith(
        Number,
      ),
      segmentCount: countDistinct(segments.id).mapWith(Number),
    })
    .from(batches)
    .leftJoin(items, eq(items.batchId, batches.id))
    .leftJoin(segments, eq(segments.itemId, items.id))
    .groupBy(batches.id)
    .orderBy(desc(batches.batchNumber))
    .limit(MAX_LISTED_BATCHES)
}

export interface CreateBatchInput {
  label: string
  batchNumber: number
  actorId: string
}

export async function createBatch(input: CreateBatchInput) {
  try {
    const [batch] = await getDb()
      .insert(batches)
      .values({
        label: input.label,
        batchNumber: input.batchNumber,
        createdBy: input.actorId,
      })
      .returning()

    if (!batch) {
      throw new Error('Inserting the batch returned no row.')
    }

    return batch
  } catch (error) {
    if (isUniqueViolation(error, 'batches_batch_number_unique')) {
      throwApiError(409, 'BATCHES_NUMBER_TAKEN')
    }

    throw error
  }
}

/** Product names in the active locale, falling back to English. */
async function getLocalizedProductNames(
  productIds: string[],
  locale: SupportedLocale,
): Promise<Map<string, string>> {
  const names = new Map<string, string>()

  if (productIds.length === 0) {
    return names
  }

  const rows = await getDb()
    .select({
      productId: productTranslations.productId,
      locale: productTranslations.locale,
      name: productTranslations.name,
    })
    .from(productTranslations)
    .where(
      and(
        inArray(productTranslations.productId, productIds),
        inArray(productTranslations.locale, [locale, fallbackLocale]),
      ),
    )

  for (const row of rows) {
    if (row.locale === locale || !names.has(row.productId)) {
      names.set(row.productId, row.name)
    }
  }

  return names
}

async function getProductBrands(
  productIds: string[],
): Promise<Map<string, string>> {
  const brands = new Map<string, string>()

  if (productIds.length === 0) {
    return brands
  }

  const rows = await getDb()
    .select({ id: products.id, brand: products.brand })
    .from(products)
    .where(inArray(products.id, productIds))

  for (const row of rows) {
    brands.set(row.id, row.brand)
  }

  return brands
}

/** Active products that can be added to a batch, ordered by localized name. */
async function listAvailableProducts(locale: SupportedLocale) {
  const rows = await getDb()
    .select({ id: products.id, brand: products.brand })
    .from(products)
    .where(eq(products.status, true))
    .limit(MAX_PRODUCT_OPTIONS)

  const names = await getLocalizedProductNames(
    rows.map((row) => row.id),
    locale,
  )

  const collator = new Intl.Collator(locale)

  return rows
    .flatMap((row) => {
      const name = names.get(row.id)

      return name ? [{ id: row.id, brand: row.brand, name }] : []
    })
    .sort((a, b) => collator.compare(a.name, b.name))
}

export async function getBatch(batchId: string, locale: SupportedLocale) {
  const db = getDb()

  const [batch] = await db
    .select()
    .from(batches)
    .where(eq(batches.id, batchId))
    .limit(1)

  if (!batch) {
    throwApiError(404, 'BATCHES_NOT_FOUND')
  }

  const itemRows = await db
    .select()
    .from(items)
    .where(eq(items.batchId, batch.id))
    .orderBy(items.createdAt, items.id)

  const itemIds = itemRows.map((item) => item.id)

  // Segments of one item are created in a single statement, so they share a
  // creation time. Listing the largest first keeps the remainder segment last.
  const segmentRows =
    itemIds.length > 0
      ? await db
          .select()
          .from(segments)
          .where(inArray(segments.itemId, itemIds))
          .orderBy(desc(segments.quantity), segments.id)
      : []

  const productIds = [...new Set(itemRows.map((item) => item.productId))]
  const [names, brands] = await Promise.all([
    getLocalizedProductNames(productIds, locale),
    getProductBrands(productIds),
  ])

  const segmentsByItem = new Map<string, typeof segmentRows>()

  for (const segment of segmentRows) {
    segmentsByItem.set(segment.itemId, [
      ...(segmentsByItem.get(segment.itemId) ?? []),
      segment,
    ])
  }

  return {
    ...batch,
    availableProducts: await listAvailableProducts(locale),
    items: itemRows.map((item) => ({
      ...item,
      productName: names.get(item.productId) ?? null,
      productBrand: brands.get(item.productId) ?? null,
      segments: segmentsByItem.get(item.id) ?? [],
    })),
  }
}

export interface AddBatchItemInput {
  batchId: string
  actorId: string
  locale: SupportedLocale
  productId: string
  quantity: number
  loyaltyProgram: boolean
  loyaltyPointsPerToken: number
  redundancyEnabled: boolean
  redundancyPercentage: number
}

export async function addBatchItem(input: AddBatchItemInput) {
  if (input.loyaltyProgram && input.loyaltyPointsPerToken < 1) {
    throwApiError(400, 'BATCHES_LOYALTY_POINTS_REQUIRED')
  }

  if (input.redundancyEnabled && input.redundancyPercentage < 1) {
    throwApiError(400, 'BATCHES_REDUNDANCY_PERCENTAGE_REQUIRED')
  }

  const redundancyPercentage = input.redundancyEnabled
    ? input.redundancyPercentage
    : 0

  const db = getDb()

  // The item and its segments must be created together: an item without
  // segments could never be verified. The row lock serializes concurrent
  // additions to the same batch.
  const itemId = await db.transaction(async (tx) => {
    const [batch] = await tx
      .select()
      .from(batches)
      .where(eq(batches.id, input.batchId))
      .limit(1)
      .for('update')

    if (!batch) {
      throwApiError(404, 'BATCHES_NOT_FOUND')
    }

    if (!batch.status) {
      throwApiError(409, 'BATCHES_ARCHIVED')
    }

    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .innerJoin(
        productTranslations,
        and(
          eq(productTranslations.productId, products.id),
          eq(productTranslations.locale, fallbackLocale),
        ),
      )
      .where(and(eq(products.id, input.productId), eq(products.status, true)))
      .limit(1)

    if (!product) {
      throwApiError(409, 'BATCHES_PRODUCT_UNAVAILABLE')
    }

    const [item] = await tx
      .insert(items)
      .values({
        batchId: batch.id,
        productId: product.id,
        quantity: input.quantity,
        loyaltyProgram: input.loyaltyProgram,
        loyaltyPointsPerToken: input.loyaltyProgram
          ? input.loyaltyPointsPerToken
          : 0,
        redundancyEnabled: input.redundancyEnabled,
        redundancyPercentage,
      })
      .returning()

    if (!item) {
      throw new Error('Inserting the batch item returned no row.')
    }

    await tx.insert(segments).values(
      splitQuantityIntoSegments(
        item.quantity,
        verificationConfig.maxSegmentSize,
      ).map((quantity) => ({
        itemId: item.id,
        quantity,
        codeQuantity: getCodeQuantity(
          quantity,
          input.redundancyEnabled,
          redundancyPercentage,
        ),
        keyVersion: verificationConfig.currentKeyVersion,
        algorithmVersion: verificationConfig.currentAlgorithmVersion,
        createdBy: input.actorId,
      })),
    )

    await tx
      .update(batches)
      .set({ updatedAt: new Date() })
      .where(eq(batches.id, batch.id))

    return item.id
  })

  // Re-read so the response has the same shape as the batch detail.
  const batch = await getBatch(input.batchId, input.locale)

  return batch.items.find((item) => item.id === itemId) ?? null
}
