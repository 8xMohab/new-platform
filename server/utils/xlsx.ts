import JSZip from 'jszip'

export interface SpreadsheetColumn {
  header: string
  /** Approximate column width in Excel character units. */
  width?: number
}

export type SpreadsheetCell = string | number | null | undefined

export interface SpreadsheetWorkbook {
  sheetName: string
  columns: SpreadsheetColumn[]
  rows: SpreadsheetCell[][]
}

function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&apos;',
      })[character]!,
  )
}

function columnName(index: number): string {
  let name = ''
  let current = index + 1

  while (current > 0) {
    const remainder = (current - 1) % 26
    name = String.fromCharCode(65 + remainder) + name
    current = Math.floor((current - 1) / 26)
  }

  return name
}

function sanitizeSheetName(name: string): string {
  const cleaned = name
    .replace(/[\\/?*[\]:]/g, ' ')
    .trim()
    .slice(0, 31)

  return cleaned || 'Sheet1'
}

function cellXml(
  reference: string,
  value: SpreadsheetCell,
  style?: number,
): string {
  const styleAttribute = style === undefined ? '' : ` s="${style}"`

  if (value === null || value === undefined) {
    return `<c r="${reference}"${styleAttribute}/>`
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return `<c r="${reference}"${styleAttribute}><v>${value}</v></c>`
  }

  const text = escapeXml(String(value))
  const preserve = /^\s|\s$/.test(String(value)) ? ' xml:space="preserve"' : ''

  return `<c r="${reference}"${styleAttribute} t="inlineStr"><is><t${preserve}>${text}</t></is></c>`
}

function buildWorksheet(workbook: SpreadsheetWorkbook): string {
  const columns = workbook.columns
  const columnDefinitions = columns
    .map(
      (column, index) =>
        `<col min="${index + 1}" max="${index + 1}" width="${column.width ?? 20}" customWidth="1"/>`,
    )
    .join('')

  const headerRow = `<row r="1">${columns
    .map((column, index) => cellXml(`${columnName(index)}1`, column.header, 1))
    .join('')}</row>`

  const dataRows = workbook.rows
    .map((row, rowIndex) => {
      const excelRow = rowIndex + 2

      return `<row r="${excelRow}">${row
        .map((value, columnIndex) =>
          cellXml(`${columnName(columnIndex)}${excelRow}`, value),
        )
        .join('')}</row>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${columnDefinitions ? `<cols>${columnDefinitions}</cols>` : ''}<sheetData>${headerRow}${dataRows}</sheetData></worksheet>`
}

/** Builds a minimal, valid XLSX workbook in memory. */
export async function buildXlsxWorkbook(
  workbook: SpreadsheetWorkbook,
): Promise<Buffer> {
  const sheetName = escapeXml(sanitizeSheetName(workbook.sheetName))
  const zip = new JSZip()

  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
  )
  zip.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  )
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sheetName}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  )
  zip.file(
    'xl/_rels/workbook.xml.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
  )
  zip.file(
    'xl/styles.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
  )
  zip.file('xl/worksheets/sheet1.xml', buildWorksheet(workbook))

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  })

  return Buffer.from(buffer)
}
