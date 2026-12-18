import JSZip from 'jszip'
import type {
  CodeExportSegment,
  ItemCodeExport,
  SegmentCodeExport,
} from '#shared/types/code-export'

function segmentMetadata(segment: CodeExportSegment) {
  const {
    qrSvg: _qrSvg,
    securityCodesCsv: _securityCodesCsv,
    ...metadata
  } = segment

  return metadata
}

function addSegmentFiles(folder: JSZip, segment: CodeExportSegment) {
  folder.file('qr.svg', segment.qrSvg)
  folder.file('security-codes.csv', segment.securityCodesCsv)
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

/**
 * Fetches server-generated QR images and security codes, then builds the
 * printable ZIP archive in the browser.
 */
export function useCodeExport() {
  const getErrorMessage = useApiError()

  const exportingItem = ref(false)
  const exportingSegmentId = ref<string | null>(null)
  const downloadError = ref<string | null>(null)

  async function downloadItemCodes(itemId: string) {
    exportingItem.value = true
    downloadError.value = null

    try {
      const data = await $fetch<ItemCodeExport>(
        `/api/admin/items/${encodeURIComponent(itemId)}/codes`,
      )
      const zip = new JSZip()
      const root = zip.folder(`item-${data.item.id}`)

      if (!root) {
        throw new Error('Could not create the export folder.')
      }

      root.file(
        'manifest.json',
        JSON.stringify(
          {
            generatedAt: data.generatedAt,
            item: data.item,
            segments: data.segments.map(segmentMetadata),
          },
          null,
          2,
        ),
      )

      const segmentsFolder = root.folder('segments')

      if (!segmentsFolder) {
        throw new Error('Could not create the segments folder.')
      }

      for (const segment of data.segments) {
        const folder = segmentsFolder.folder(segment.id)

        if (!folder) {
          throw new Error('Could not create the segment folder.')
        }

        addSegmentFiles(folder, segment)
      }

      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
      })

      saveBlob(blob, `item-${data.item.id}-codes.zip`)
    } catch (error) {
      downloadError.value = getErrorMessage(error, 'errors.generic')
    } finally {
      exportingItem.value = false
    }
  }

  async function downloadSegmentCodes(segmentId: string) {
    exportingSegmentId.value = segmentId
    downloadError.value = null

    try {
      const data = await $fetch<SegmentCodeExport>(
        `/api/admin/segments/${encodeURIComponent(segmentId)}/codes`,
      )
      const zip = new JSZip()
      const root = zip.folder(`segment-${data.segment.id}`)

      if (!root) {
        throw new Error('Could not create the export folder.')
      }

      root.file(
        'manifest.json',
        JSON.stringify(
          {
            generatedAt: data.generatedAt,
            item: data.item,
            segment: segmentMetadata(data.segment),
          },
          null,
          2,
        ),
      )
      addSegmentFiles(root, data.segment)

      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
      })

      saveBlob(blob, `segment-${data.segment.id}-codes.zip`)
    } catch (error) {
      downloadError.value = getErrorMessage(error, 'errors.generic')
    } finally {
      exportingSegmentId.value = null
    }
  }

  return {
    exportingItem,
    exportingSegmentId,
    downloadError,
    downloadItemCodes,
    downloadSegmentCodes,
  }
}
