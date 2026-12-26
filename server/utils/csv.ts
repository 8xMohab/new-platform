export interface ParsedCsvRow {
  lineNumber: number
  raw: string
  values: string[]
}

/** Quotes one CSV field. */
export function csvField(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value)

  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function parseCsvLine(line: string): string[] {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index] ?? ''

    if (inQuotes) {
      if (character === '"') {
        if (line[index + 1] === '"') {
          current += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else {
        current += character
      }
      continue
    }

    if (character === '"') {
      inQuotes = true
    } else if (character === ',') {
      values.push(current.trim())
      current = ''
    } else {
      current += character
    }
  }

  values.push(current.trim())

  return values
}

/** Parses CSV rows, ignoring blank lines and comment lines beginning with // or #. */
export function parseCsvRows(content: string): ParsedCsvRow[] {
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/)
  const rows: ParsedCsvRow[] = []

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index] ?? ''
    const trimmed = raw.trim()

    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      continue
    }

    const values = parseCsvLine(raw)
    const firstValue = values[0]?.trim() ?? ''

    if (firstValue.startsWith('//') || firstValue.startsWith('#')) {
      continue
    }

    rows.push({
      lineNumber: index + 1,
      raw,
      values,
    })
  }

  return rows
}

export interface ParsedCsvRecord {
  lineNumber: number
  raw: string
  values: Record<string, string>
}

/** Reads a CSV upload with the required header columns (in any order). */
export function parseCsvTable(
  content: string,
  columns: readonly string[],
  maxRows: number,
): ParsedCsvRecord[] {
  const rows = parseCsvRows(content)

  if (rows.length === 0) {
    throwApiError(400, 'BULK_FILE_EMPTY')
  }

  const headerRow = rows[0]!
  const normalizedHeaders = headerRow.values.map((value) =>
    value.trim().toLowerCase(),
  )
  const columnIndexes = new Map<string, number>()

  for (const column of columns) {
    const index = normalizedHeaders.indexOf(column.toLowerCase())

    if (index === -1) {
      throwApiError(400, 'BULK_INVALID_HEADER')
    }

    columnIndexes.set(column, index)
  }

  const dataRows = rows.slice(1)

  if (dataRows.length === 0) {
    throwApiError(400, 'BULK_FILE_EMPTY')
  }

  if (dataRows.length > maxRows) {
    throwApiError(400, 'BULK_TOO_MANY_LINES')
  }

  return dataRows.map((row) => {
    const values: Record<string, string> = {}

    for (const column of columns) {
      values[column] = row.values[columnIndexes.get(column) ?? -1]?.trim() ?? ''
    }

    return { lineNumber: row.lineNumber, raw: row.raw, values }
  })
}
