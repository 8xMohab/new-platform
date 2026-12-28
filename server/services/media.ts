import { randomUUID } from 'node:crypto'
import { count, desc, eq, ilike, or } from 'drizzle-orm'
import { imageSize } from 'image-size'
import { mediaConfig } from '#shared/config/media'
import type { AuthUser } from '#shared/types/auth'
import type { MediaItem } from '#shared/types/media'
import type { MediaListQuery, UpdateMediaInput } from '#shared/validation/media'
import { getDb } from '../db'
import { media, products, reviews, shopItems, users } from '../db/schema'
import {
  buildMediaUrl,
  deleteMediaObject,
  uploadMediaObject,
} from '../utils/r2'

type MediaRow = typeof media.$inferSelect

function toMediaItem(row: MediaRow): MediaItem {
  return {
    id: row.id,
    url: buildMediaUrl(row.key),
    fileName: row.fileName,
    mimeType: row.mimeType,
    size: row.size,
    width: row.width,
    height: row.height,
    title: row.title,
    alt: row.alt,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function normalizeText(value: string | undefined): string | null | undefined {
  if (value === undefined) {
    return undefined
  }

  const trimmed = value.trim()

  return trimmed ? trimmed : null
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&')
}

export async function listMedia(query: MediaListQuery): Promise<MediaItem[]> {
  const conditions = query.search
    ? (() => {
        const pattern = `%${escapeLikePattern(query.search)}%`

        return or(
          ilike(media.fileName, pattern),
          ilike(media.title, pattern),
          ilike(media.alt, pattern),
        )
      })()
    : undefined

  const rows = await getDb()
    .select()
    .from(media)
    .where(conditions)
    .orderBy(desc(media.createdAt), desc(media.id))
    .limit(mediaConfig.listLimit)

  return rows.map(toMediaItem)
}

export async function getMediaItem(mediaId: string): Promise<MediaItem | null> {
  const [row] = await getDb()
    .select()
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1)

  return row ? toMediaItem(row) : null
}

export interface UploadMediaInput {
  data: Uint8Array
  fileName?: string
  mimeType?: string
  title?: string
  alt?: string
}

function normalizeFileName(value: string | undefined): string {
  const candidate = (value ?? '').trim().split(/[\\/]/).pop()?.trim()

  if (!candidate) {
    return 'image'
  }

  return candidate.slice(0, 255) || 'image'
}

function normalizeMimeType(value: string | undefined): string {
  return (value ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
}

export async function uploadMedia(
  actor: AuthUser,
  input: UploadMediaInput,
): Promise<MediaItem> {
  if (!input.data || input.data.byteLength === 0) {
    throwApiError(400, 'MEDIA_FILE_REQUIRED')
  }

  if (input.data.byteLength > mediaConfig.maxFileSizeBytes) {
    throwApiError(400, 'MEDIA_FILE_TOO_LARGE')
  }

  const mimeType = normalizeMimeType(input.mimeType)
  const extension = mediaConfig.allowedMimeTypes[mimeType]

  if (!extension) {
    throwApiError(400, 'MEDIA_UNSUPPORTED_TYPE')
  }

  let dimensions: { width?: number; height?: number; type?: string }

  try {
    dimensions = imageSize(Buffer.from(input.data))
  } catch {
    throwApiError(400, 'MEDIA_INVALID_IMAGE')
  }

  const detectedType = dimensions.type?.toLowerCase()
  const acceptedDetectedTypes =
    extension === 'avif' ? ['avif', 'heif'] : [extension]

  if (!detectedType || !acceptedDetectedTypes.includes(detectedType)) {
    throwApiError(400, 'MEDIA_INVALID_IMAGE')
  }

  const width = dimensions.width ?? 0
  const height = dimensions.height ?? 0

  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > mediaConfig.maxDimension ||
    height > mediaConfig.maxDimension
  ) {
    throwApiError(400, 'MEDIA_INVALID_IMAGE')
  }

  const now = new Date()
  const key = `images/${now.getUTCFullYear()}/${String(
    now.getUTCMonth() + 1,
  ).padStart(2, '0')}/${randomUUID()}.${extension}`

  await uploadMediaObject(key, input.data, mimeType)

  try {
    const [created] = await getDb()
      .insert(media)
      .values({
        createdBy: actor.id,
        updatedBy: actor.id,
        key,
        fileName: normalizeFileName(input.fileName),
        mimeType,
        size: input.data.byteLength,
        width,
        height,
        title: normalizeText(input.title) ?? null,
        alt: normalizeText(input.alt) ?? null,
      })
      .returning()

    if (!created) {
      throw new Error('Inserting the media row returned no row.')
    }

    return toMediaItem(created)
  } catch (error) {
    try {
      await deleteMediaObject(key)
    } catch {
      // Keep the original database error if cleanup also fails.
    }

    throw error
  }
}

export async function updateMedia(
  actor: AuthUser,
  mediaId: string,
  input: UpdateMediaInput,
): Promise<MediaItem> {
  const [existing] = await getDb()
    .select()
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1)

  if (!existing) {
    throwApiError(404, 'MEDIA_NOT_FOUND')
  }

  const nextTitle = normalizeText(input.title)
  const nextAlt = normalizeText(input.alt)

  const [updated] = await getDb()
    .update(media)
    .set({
      title: nextTitle === undefined ? existing.title : nextTitle,
      alt: nextAlt === undefined ? existing.alt : nextAlt,
      updatedBy: actor.id,
      updatedAt: new Date(),
    })
    .where(eq(media.id, mediaId))
    .returning()

  if (!updated) {
    throwApiError(404, 'MEDIA_NOT_FOUND')
  }

  return toMediaItem(updated)
}

export async function deleteMedia(mediaId: string): Promise<void> {
  const key = await getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(media)
      .where(eq(media.id, mediaId))
      .limit(1)
      .for('update')

    if (!existing) {
      throwApiError(404, 'MEDIA_NOT_FOUND')
    }

    const [productRefs, reviewRefs, shopItemRefs, userRefs] = await Promise.all(
      [
        tx
          .select({ value: count().mapWith(Number) })
          .from(products)
          .where(eq(products.imageMediaId, mediaId)),
        tx
          .select({ value: count().mapWith(Number) })
          .from(reviews)
          .where(eq(reviews.coverMediaId, mediaId)),
        tx
          .select({ value: count().mapWith(Number) })
          .from(shopItems)
          .where(eq(shopItems.imageMediaId, mediaId)),
        tx
          .select({ value: count().mapWith(Number) })
          .from(users)
          .where(eq(users.avatarMediaId, mediaId)),
      ],
    )

    if (
      (productRefs[0]?.value ?? 0) > 0 ||
      (reviewRefs[0]?.value ?? 0) > 0 ||
      (shopItemRefs[0]?.value ?? 0) > 0 ||
      (userRefs[0]?.value ?? 0) > 0
    ) {
      throwApiError(409, 'MEDIA_IN_USE')
    }

    await tx.delete(media).where(eq(media.id, mediaId))

    return existing.key
  })

  try {
    await deleteMediaObject(key)
  } catch {
    // The database row is already gone; leave object cleanup idempotent rather
    // than restoring a record that could point at a missing object.
  }
}
