import { z } from 'zod'

export const MAX_MEDIA_TITLE_LENGTH = 200
export const MAX_MEDIA_ALT_LENGTH = 500

const optionalQueryString = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().max(200).optional(),
)

export const mediaListQuerySchema = z.object({
  search: optionalQueryString,
})

export const mediaIdParamsSchema = z.object({
  id: z.uuid(),
})

export const updateMediaSchema = z.object({
  title: z.string().trim().max(MAX_MEDIA_TITLE_LENGTH).optional(),
  alt: z.string().trim().max(MAX_MEDIA_ALT_LENGTH).optional(),
})

export const uploadMediaMetadataSchema = updateMediaSchema

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>
export type UpdateMediaInput = z.infer<typeof updateMediaSchema>
