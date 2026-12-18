/** Production metadata included in every QR and security-code export. */
export interface CodeExportItem {
  id: string
  batchId: string
  batchNumber: number
  productId: string
  productBrand: string
}

/** One segment's printable QR identity and generated security codes. */
export interface CodeExportSegment {
  id: string
  quantity: number
  codeQuantity: number
  keyVersion: number
  algorithmVersion: number
  status: boolean
  qrUrl: string
  qrSvg: string
  securityCodesCsv: string
}

/** Response for downloading every segment of an item. */
export interface ItemCodeExport {
  generatedAt: string
  item: CodeExportItem
  segments: CodeExportSegment[]
}

/** Response for downloading one segment. */
export interface SegmentCodeExport {
  generatedAt: string
  item: CodeExportItem
  segment: CodeExportSegment
}
