import type { IncomingMessage } from 'node:http'
import { createError, getRequestHeader } from 'h3'
import { mediaConfig } from '#shared/config/media'

const DEFAULT_BODY_LIMIT = 512 * 1024
const PUBLIC_WRITE_BODY_LIMIT = 16 * 1024
const MULTIPART_OVERHEAD = 64 * 1024
const RAW_BODY_SYMBOL = Symbol.for('h3RawBody')
const PAYLOAD_METHODS = new Set(['PATCH', 'POST', 'PUT', 'DELETE'])
const MEDIA_UPLOAD_PATHS = new Set(['/api/admin/media', '/api/profile/media'])
const PUBLIC_WRITE_PREFIXES = ['/api/auth/', '/api/claims/', '/api/verify/']

interface BodyLimit {
  bytes: number
  code: 'MEDIA_FILE_TOO_LARGE' | 'REQUEST_BODY_TOO_LARGE'
}

function bodyLimit(method: string, path: string): BodyLimit {
  if (method === 'POST' && MEDIA_UPLOAD_PATHS.has(path)) {
    return {
      bytes: mediaConfig.maxFileSizeBytes + MULTIPART_OVERHEAD,
      code: 'MEDIA_FILE_TOO_LARGE',
    }
  }

  return {
    bytes: PUBLIC_WRITE_PREFIXES.some((prefix) => path.startsWith(prefix))
      ? PUBLIC_WRITE_BODY_LIMIT
      : DEFAULT_BODY_LIMIT,
    code: 'REQUEST_BODY_TOO_LARGE',
  }
}

function tooLarge(code: BodyLimit['code']) {
  return createError({ statusCode: 413, data: { code } })
}

/** Buffers no more than the configured limit, including chunked requests. */
function readLimitedBody(
  request: IncomingMessage,
  limit: BodyLimit,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let total = 0

    const cleanup = () => {
      request.off('data', onData)
      request.off('end', onEnd)
      request.off('error', onError)
    }
    const onError = (error: Error) => {
      cleanup()
      reject(error)
    }
    const onEnd = () => {
      cleanup()
      resolve(Buffer.concat(chunks, total))
    }
    const onData = (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      total += buffer.length

      if (total > limit.bytes) {
        cleanup()
        chunks.length = 0
        // Drain without buffering so the handler can return a 413 response.
        request.once('error', () => undefined)
        request.resume()
        reject(tooLarge(limit.code))
        return
      }

      chunks.push(buffer)
    }

    request.on('data', onData)
    request.once('end', onEnd)
    request.once('error', onError)
  })
}

/**
 * Installs H3's raw-body promise lazily. Requests rejected by auth/rate-limit
 * middleware never start buffering; body readers get the bounded stream.
 */
function lazyLimitedBody(
  request: IncomingMessage,
  limit: BodyLimit,
): Promise<Buffer> {
  let pending: Promise<Buffer> | undefined

  return {
    then<TResult1 = Buffer, TResult2 = never>(
      onFulfilled?:
        ((value: Buffer) => TResult1 | PromiseLike<TResult1>) | null,
      onRejected?:
        ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ) {
      pending ??= readLimitedBody(request, limit)
      return pending.then(onFulfilled, onRejected)
    },
  } as unknown as Promise<Buffer>
}

export default defineEventHandler((event) => {
  const method = (event.method ?? 'GET').toUpperCase()
  const path = (event.path ?? '/').split('?')[0]?.replace(/\/+$/, '') || '/'

  if (!path.startsWith('/api/') || !PAYLOAD_METHODS.has(method)) {
    return
  }

  const limit = bodyLimit(method, path)
  const declared = Number(getRequestHeader(event, 'content-length'))

  if (Number.isFinite(declared) && declared > limit.bytes) {
    throw tooLarge(limit.code)
  }

  const hasBody =
    Number(getRequestHeader(event, 'content-length')) > 0 ||
    /\bchunked\b/i.test(getRequestHeader(event, 'transfer-encoding') ?? '')

  if (!hasBody) {
    return
  }

  const request = event.node.req as IncomingMessage & {
    [key: symbol]: unknown
  }

  if (!request[RAW_BODY_SYMBOL]) {
    request[RAW_BODY_SYMBOL] = lazyLimitedBody(request, limit)
  }
})
