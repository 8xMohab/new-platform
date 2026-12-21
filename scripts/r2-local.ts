import { spawn } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

/**
 * Lightweight local R2/S3 object-storage simulator for development.
 *
 *   pnpm r2:start   start the simulator in the background
 *   pnpm r2:stop    stop it
 *   pnpm r2:status  report whether it is running
 *
 * It stores uploaded objects under `.r2-simulator/<bucket>/<key>` and serves
 * them through the same path-style URLs used by the S3 client against R2.
 */

const ROOT = process.cwd()
const STORAGE_DIR = path.resolve(
  ROOT,
  process.env.R2_STORAGE_DIR?.trim() || '.r2-simulator',
)
const PID_FILE = path.join(STORAGE_DIR, 'server.pid')
const LOG_FILE = path.join(STORAGE_DIR, 'server.log')
const PORT = parsePort(process.env.R2_PORT)
const HOST = process.env.R2_HOST?.trim() || '127.0.0.1'
const BUCKET = process.env.R2_BUCKET?.trim() || 'verify-reward-media'

const MAX_OBJECT_SIZE = 25 * 1024 * 1024

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
}

function parsePort(value: string | undefined): number {
  const parsed = Number(value?.trim() || '8787')

  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535
    ? parsed
    : 8787
}

function contentTypeFor(filePath: string): string {
  return (
    CONTENT_TYPES[path.extname(filePath).toLowerCase()] ??
    'application/octet-stream'
  )
}

function resolveObjectPath(
  urlPath: string,
): { bucket: string; filePath: string } | null {
  let decoded: string

  try {
    decoded = decodeURIComponent(urlPath)
  } catch {
    return null
  }

  const segments = decoded.split('/').filter((segment) => segment.length > 0)

  if (segments.length < 2) {
    return null
  }

  const [bucket, ...keySegments] = segments

  if (
    !bucket ||
    keySegments.length === 0 ||
    keySegments.some(
      (segment) =>
        segment === '.' ||
        segment === '..' ||
        segment.includes('\0') ||
        segment.includes('\\'),
    )
  ) {
    return null
  }

  const bucketRoot = path.resolve(STORAGE_DIR, bucket)
  const filePath = path.resolve(bucketRoot, ...keySegments)

  if (
    filePath !== bucketRoot &&
    !filePath.startsWith(`${bucketRoot}${path.sep}`)
  ) {
    return null
  }

  return { bucket, filePath }
}

function readBody(
  request: http.IncomingMessage,
  limit: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let total = 0

    request.on('data', (chunk: Buffer) => {
      total += chunk.length

      if (total > limit) {
        reject(new Error('Payload too large'))
        request.destroy()
        return
      }

      chunks.push(chunk)
    })
    request.on('end', () => resolve(Buffer.concat(chunks)))
    request.on('error', reject)
  })
}

let server: http.Server | undefined

function cleanupPidFile(): void {
  try {
    if (fs.existsSync(PID_FILE)) {
      const recorded = Number(fs.readFileSync(PID_FILE, 'utf8').trim())

      if (recorded === process.pid) {
        fs.rmSync(PID_FILE, { force: true })
      }
    }
  } catch {
    // Ignore cleanup errors during shutdown.
  }
}

function startServer(): void {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  fs.writeFileSync(PID_FILE, `${process.pid}\n`, 'utf8')

  server = http.createServer(async (request, response) => {
    const method = request.method ?? 'GET'
    const url = new URL(request.url ?? '/', 'http://localhost')

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    }

    if (method === 'OPTIONS') {
      response.writeHead(204, corsHeaders)
      response.end()
      return
    }

    if (url.pathname === '/' || url.pathname === '/__health') {
      response.writeHead(200, {
        ...corsHeaders,
        'Content-Type': 'application/json',
      })
      response.end(
        JSON.stringify({
          status: 'ok',
          service: 'r2-simulator',
          bucket: BUCKET,
          port: PORT,
        }),
      )
      return
    }

    const resolved = resolveObjectPath(url.pathname)

    if (!resolved) {
      response.writeHead(400, { ...corsHeaders, 'Content-Type': 'text/plain' })
      response.end('Invalid object path')
      return
    }

    const { filePath } = resolved

    try {
      if (method === 'PUT') {
        const body = await readBody(request, MAX_OBJECT_SIZE)
        await fs.promises.mkdir(path.dirname(filePath), { recursive: true })
        await fs.promises.writeFile(filePath, body)
        const etag = crypto.createHash('md5').update(body).digest('hex')
        response.writeHead(200, {
          ...corsHeaders,
          ETag: `"${etag}"`,
          'Content-Length': '0',
        })
        response.end()
        return
      }

      if (method === 'GET' || method === 'HEAD') {
        let stats: fs.Stats

        try {
          stats = await fs.promises.stat(filePath)
        } catch {
          response.writeHead(404, {
            ...corsHeaders,
            'Content-Type': 'application/xml',
          })
          response.end(
            '<?xml version="1.0" encoding="UTF-8"?><Error><Code>NoSuchKey</Code></Error>',
          )
          return
        }

        response.writeHead(200, {
          ...corsHeaders,
          'Content-Type': contentTypeFor(filePath),
          'Content-Length': String(stats.size),
          'Cache-Control': 'public, max-age=300',
        })

        if (method === 'HEAD') {
          response.end()
          return
        }

        fs.createReadStream(filePath).pipe(response)
        return
      }

      if (method === 'DELETE') {
        await fs.promises.rm(filePath, { force: true })
        response.writeHead(204, corsHeaders)
        response.end()
        return
      }

      response.writeHead(405, { ...corsHeaders, 'Content-Type': 'text/plain' })
      response.end('Method not allowed')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      response.writeHead(message === 'Payload too large' ? 413 : 500, {
        ...corsHeaders,
        'Content-Type': 'text/plain',
      })
      response.end(message)
    }
  })

  server.listen(PORT, HOST, () => {
    console.log(
      `[r2-simulator] listening on http://localhost:${PORT}/${BUCKET} (storage: ${STORAGE_DIR})`,
    )
  })
}

function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function readPid(): number | null {
  try {
    const value = Number(fs.readFileSync(PID_FILE, 'utf8').trim())
    return Number.isInteger(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

async function waitForHealth(timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://localhost:${PORT}/__health`)
      if (response.ok) {
        return true
      }
    } catch {
      // Keep polling until the server is ready.
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  return false
}

async function startBackground(): Promise<void> {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  const existing = readPid()

  if (existing && isProcessAlive(existing)) {
    console.log(
      `R2 simulator is already running (PID ${existing}) on port ${PORT}.`,
    )
    return
  }

  if (existing) {
    fs.rmSync(PID_FILE, { force: true })
  }

  const logFd = fs.openSync(LOG_FILE, 'a')
  const child = spawn(
    process.execPath,
    [
      '--env-file-if-exists=.env',
      '--import',
      'tsx',
      path.join(ROOT, 'scripts', 'r2-local.ts'),
      'serve',
    ],
    {
      cwd: ROOT,
      env: process.env,
      detached: true,
      stdio: ['ignore', logFd, logFd],
    },
  )
  child.unref()
  fs.closeSync(logFd)

  const ready = await waitForHealth(10_000)

  if (!ready) {
    console.error('R2 simulator failed to start. Check the log at', LOG_FILE)
    process.exitCode = 1
    return
  }

  console.log(`R2 simulator started on http://localhost:${PORT}/${BUCKET}`)
  console.log(`Storage: ${STORAGE_DIR}`)
  console.log(`Log: ${LOG_FILE}`)
}

async function stopBackground(): Promise<void> {
  const pid = readPid()

  if (!pid || !isProcessAlive(pid)) {
    fs.rmSync(PID_FILE, { force: true })
    console.log('R2 simulator is not running.')
    return
  }

  process.kill(pid, 'SIGTERM')

  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (!isProcessAlive(pid)) {
      break
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  if (isProcessAlive(pid)) {
    process.kill(pid, 'SIGKILL')
  }

  fs.rmSync(PID_FILE, { force: true })
  console.log(`R2 simulator stopped (PID ${pid}).`)
}

async function reportStatus(): Promise<void> {
  const pid = readPid()

  if (pid && isProcessAlive(pid)) {
    const healthy = await waitForHealth(1_000)
    console.log(
      `R2 simulator is running (PID ${pid}) on port ${PORT}${healthy ? '' : ' (not responding)'}.`,
    )
    return
  }

  console.log('R2 simulator is not running.')
}

const command = process.argv[2] ?? 'status'

if (command === 'serve') {
  startServer()
  process.on('SIGTERM', () => {
    cleanupPidFile()
    server?.close(() => process.exit(0))
  })
  process.on('SIGINT', () => {
    cleanupPidFile()
    server?.close(() => process.exit(0))
  })
  process.on('exit', cleanupPidFile)
} else if (command === 'start') {
  await startBackground()
} else if (command === 'stop') {
  await stopBackground()
} else if (command === 'status') {
  await reportStatus()
} else {
  console.error(`Unknown R2 local command: ${command}`)
  process.exitCode = 1
}
