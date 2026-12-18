import { z } from 'zod'

/**
 * Keyset cursor for lists ordered by (created_at desc, id desc). Offset-based
 * paging would skip or repeat rows when products are added while the user
 * scrolls, so each page continues strictly after the last row it returned.
 */
const timestampCursorSchema = z.object({
  createdAt: z.iso.datetime(),
  id: z.uuid(),
})

export type TimestampCursor = z.infer<typeof timestampCursorSchema>

export function encodeTimestampCursor(cursor: TimestampCursor): string {
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url')
}

export function decodeTimestampCursor(cursor: string): TimestampCursor | null {
  try {
    return timestampCursorSchema.parse(
      JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')),
    )
  } catch {
    return null
  }
}
