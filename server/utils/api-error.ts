export function throwApiError(
  statusCode: number,
  code: string,
  details?: Record<string, unknown>,
): never {
  throw createError({
    statusCode,
    data: { code, ...details },
  })
}
