export function throwApiError(statusCode: number, code: string): never {
  throw createError({
    statusCode,
    data: { code },
  })
}
