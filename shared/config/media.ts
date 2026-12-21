export const mediaConfig = {
  maxFileSizeBytes: 10 * 1024 * 1024,
  maxDimension: 12_000,
  allowedMimeTypes: {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
  } as Record<string, string>,
  listLimit: 500,
} as const
