import { asc, eq } from 'drizzle-orm'
import QRCode from 'qrcode'
import type {
  CodeExportItem,
  CodeExportSegment,
  ItemCodeExport,
  SegmentCodeExport,
} from '#shared/types/code-export'
import { getDb } from '../db'
import { batches, items, products, segments } from '../db/schema'
import { createSecurityCodeGenerator } from '../utils/verification-crypto'

type SegmentRow = typeof segments.$inferSelect

const CSV_HEADER =
  'segment_id,unit_number,code_slot,security_code,qr_url,key_version,algorithm_version'

/** Quotes a CSV field when it contains a delimiter, quote, or line break. */
function csvField(value: string | number): string {
  const text = String(value)

  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

async function getExportItem(itemId: string): Promise<CodeExportItem> {
  const [row] = await getDb()
    .select({
      id: items.id,
      batchId: batches.id,
      batchNumber: batches.batchNumber,
      productId: products.id,
      productBrand: products.brand,
    })
    .from(items)
    .innerJoin(batches, eq(items.batchId, batches.id))
    .innerJoin(products, eq(items.productId, products.id))
    .where(eq(items.id, itemId))
    .limit(1)

  if (!row) {
    throwApiError(404, 'ITEMS_NOT_FOUND')
  }

  return row
}

/**
 * Builds the printable export for one segment: its shared QR identity and one
 * row per physical unit. Reserve slots are intentionally excluded because they
 * do not represent physical products.
 */
async function buildSegmentExport(
  segment: SegmentRow,
  origin: string,
): Promise<CodeExportSegment> {
  const generator = createSecurityCodeGenerator({
    segmentId: segment.id,
    quantity: segment.quantity,
    keyVersion: segment.keyVersion,
    algorithmVersion: segment.algorithmVersion,
  })
  const qrUrl = new URL(`/verify/${segment.id}`, origin).toString()
  const [qrSvg, securityCodesCsv] = await Promise.all([
    QRCode.toString(qrUrl, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 2,
    }),
    buildSecurityCodesCsv(segment, qrUrl, generator.generate),
  ])

  return {
    id: segment.id,
    quantity: segment.quantity,
    codeQuantity: generator.codeQuantity,
    keyVersion: segment.keyVersion,
    algorithmVersion: segment.algorithmVersion,
    status: segment.status,
    qrUrl,
    qrSvg,
    securityCodesCsv,
  }
}

async function buildSecurityCodesCsv(
  segment: SegmentRow,
  qrUrl: string,
  generate: (codeSlot: number) => string,
): Promise<string> {
  const lines = [CSV_HEADER]

  for (let codeSlot = 1; codeSlot <= segment.quantity; codeSlot += 1) {
    // Large segments would otherwise block the server while the printer
    // export is generated.
    if (codeSlot % 1_000 === 0) {
      await new Promise((resolve) => setImmediate(resolve))
    }

    lines.push(
      [
        csvField(segment.id),
        csvField(codeSlot),
        csvField(codeSlot),
        csvField(generate(codeSlot)),
        csvField(qrUrl),
        csvField(segment.keyVersion),
        csvField(segment.algorithmVersion),
      ].join(','),
    )
  }

  return `${lines.join('\n')}\n`
}

/** Generates the QR image and security codes for one segment. */
export async function getSegmentCodeExport(
  segmentId: string,
  origin: string,
): Promise<SegmentCodeExport> {
  const [segment] = await getDb()
    .select()
    .from(segments)
    .where(eq(segments.id, segmentId))
    .limit(1)

  if (!segment) {
    throwApiError(404, 'SEGMENTS_NOT_FOUND')
  }

  return {
    generatedAt: new Date().toISOString(),
    item: await getExportItem(segment.itemId),
    segment: await buildSegmentExport(segment, origin),
  }
}

/** Generates QR images and security codes for every segment of an item. */
export async function getItemCodeExport(
  itemId: string,
  origin: string,
): Promise<ItemCodeExport> {
  const item = await getExportItem(itemId)
  const segmentRows = await getDb()
    .select()
    .from(segments)
    .where(eq(segments.itemId, itemId))
    .orderBy(asc(segments.createdAt), asc(segments.id))
  const exportedSegments: CodeExportSegment[] = []

  for (const segment of segmentRows) {
    exportedSegments.push(await buildSegmentExport(segment, origin))
  }

  return {
    generatedAt: new Date().toISOString(),
    item,
    segments: exportedSegments,
  }
}
