import { getRequestHeader, readMultipartFormData } from 'h3'
import { mediaConfig } from '#shared/config/media'
import { uploadMediaMetadataSchema } from '#shared/validation/media'
import { uploadMedia } from '../../../services/media'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'media_create')

  const contentLength = Number(getRequestHeader(event, 'content-length') ?? 0)

  if (
    Number.isFinite(contentLength) &&
    contentLength > mediaConfig.maxFileSizeBytes + 64 * 1024
  ) {
    throwApiError(400, 'MEDIA_FILE_TOO_LARGE')
  }

  let parts

  try {
    parts = await readMultipartFormData(event)
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 413) {
      throw error
    }

    parts = undefined
  }

  const filePart = parts?.find((part) => part.name === 'file')

  if (!filePart || !filePart.data || filePart.data.byteLength === 0) {
    throwApiError(400, 'MEDIA_FILE_REQUIRED')
  }

  const fields: Record<string, string> = {}

  for (const part of parts ?? []) {
    if (part.name && part.name !== 'file' && part.data) {
      fields[part.name] = part.data.toString('utf8')
    }
  }

  const parsed = uploadMediaMetadataSchema.safeParse(fields)

  if (!parsed.success) {
    throwApiError(400, 'MEDIA_INVALID_METADATA')
  }

  return uploadMedia(actor, {
    data: filePart.data,
    fileName: filePart.filename,
    mimeType: filePart.type,
    title: parsed.data.title,
    alt: parsed.data.alt,
  })
})
