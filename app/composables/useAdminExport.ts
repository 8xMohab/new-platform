import type { AdminExportQuery } from '~/types/admin-resource'

function cleanQuery(query: AdminExportQuery | undefined): URLSearchParams {
  const params = new URLSearchParams()

  if (!query) {
    return params
  }

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') {
      continue
    }

    params.set(key, String(value))
  }

  return params
}

function filenameFromDisposition(header: string | null): string | null {
  if (!header) {
    return null
  }

  const utf8 = header.match(/filename\*=UTF-8''([^;]+)/i)?.[1]

  if (utf8) {
    try {
      return decodeURIComponent(utf8)
    } catch {
      return utf8
    }
  }

  return header.match(/filename="?([^";]+)"?/i)?.[1] ?? null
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

/** Downloads a server-generated spreadsheet response. */
export function useAdminExport() {
  const getErrorMessage = useApiError()
  const exportingKey = ref<string | null>(null)
  const exportError = ref<string | null>(null)

  async function downloadSpreadsheet(
    key: string,
    url: string,
    query?: AdminExportQuery,
  ): Promise<boolean> {
    if (exportingKey.value) {
      return false
    }

    exportingKey.value = key
    exportError.value = null

    try {
      const params = cleanQuery(query)
      const queryString = params.toString()
      const response = await fetch(
        queryString ? `${url}?${queryString}` : url,
        { credentials: 'same-origin' },
      )

      if (!response.ok) {
        let data: unknown = null

        try {
          data = await response.json()
        } catch {
          // Non-JSON error responses still surface through the status code.
        }

        const error = Object.assign(new Error('Export request failed.'), {
          statusCode: response.status,
          data,
        })

        throw error
      }

      const blob = await response.blob()
      const fileName =
        filenameFromDisposition(response.headers.get('content-disposition')) ??
        'export.xlsx'

      saveBlob(blob, fileName)

      return true
    } catch (error) {
      exportError.value = getErrorMessage(error, 'errors.generic')

      return false
    } finally {
      exportingKey.value = null
    }
  }

  return {
    exportingKey,
    exportError,
    downloadSpreadsheet,
  }
}
