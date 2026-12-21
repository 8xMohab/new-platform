export interface MediaItem {
  id: string
  url: string
  fileName: string
  mimeType: string
  /** File size in bytes. */
  size: number
  width: number
  height: number
  title: string | null
  alt: string | null
  createdAt: string
  updatedAt: string
}

/** Minimal media reference used by image pickers and content forms. */
export interface MediaSelection {
  id: string | null
  url: string | null
  alt: string | null
}
