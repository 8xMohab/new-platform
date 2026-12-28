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
