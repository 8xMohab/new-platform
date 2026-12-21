import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getServerEnv } from './env'

export interface R2Config {
  endpoint: string
  port: number
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  publicBaseUrl: string
}

function buildEndpoint(urlValue: string, port: number): string {
  const url = new URL(urlValue)
  url.port = String(port)
  url.pathname = ''
  url.search = ''
  url.hash = ''

  return url.origin
}

export function getR2Config(): R2Config {
  const env = getServerEnv()
  const endpoint = buildEndpoint(env.R2_URL, env.R2_PORT)
  const publicBaseUrl =
    env.R2_PUBLIC_URL ?? `${endpoint}/${encodeURIComponent(env.R2_BUCKET)}`

  return {
    endpoint,
    port: env.R2_PORT,
    bucket: env.R2_BUCKET,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    publicBaseUrl,
  }
}

/** Public URL for a stored object key. */
export function buildMediaUrl(key: string): string {
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')

  return `${getR2Config().publicBaseUrl}/${encodedKey}`
}

let cachedClient: { signature: string; client: S3Client } | undefined

function getR2Client(): S3Client {
  const config = getR2Config()
  const signature = [
    config.endpoint,
    config.bucket,
    config.accessKeyId,
    config.secretAccessKey,
  ].join('|')

  if (cachedClient?.signature === signature) {
    return cachedClient.client
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: config.endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })

  cachedClient = { signature, client }

  return client
}

export async function uploadMediaObject(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  const config = getR2Config()

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )
}

export async function deleteMediaObject(key: string): Promise<void> {
  const config = getR2Config()

  await getR2Client().send(
    new DeleteObjectCommand({
      Bucket: config.bucket,
      Key: key,
    }),
  )
}
