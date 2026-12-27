import type { SupportedLocale } from '#shared/config/locales'
import type { VerificationExportQuery } from '#shared/validation/verification-admin'
import enMessages from '../../localization/en.json'
import arMessages from '../../localization/ar.json'
import { exportAdminVerifications } from './admin-verifications'
import { buildXlsxWorkbook } from '../utils/xlsx'

const messagesByLocale = {
  en: enMessages,
  ar: arMessages,
} satisfies Record<SupportedLocale, typeof enMessages>

function exportTimestamp(): string {
  return new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, 14)
}

export async function buildVerificationsExport(
  query: VerificationExportQuery,
): Promise<{ buffer: Buffer; filename: string }> {
  const rows = await exportAdminVerifications(query)
  const locale = query.locale
  const messages = messagesByLocale[locale] ?? messagesByLocale.en
  const exportMessages = messages.verifications.export
  const listMessages = messages.verifications.list
  const filterMessages = messages.verifications.filters
  const failureMessages = messages.verify.result.failure as Record<
    string,
    string
  >
  const formatter = new Intl.DateTimeFormat(
    locale === 'ar' ? 'ar-SA' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'UTC',
    },
  )

  const workbook = await buildXlsxWorkbook({
    sheetName: exportMessages.sheetName,
    columns: [
      { header: exportMessages.columns.dateTime, width: 24 },
      { header: exportMessages.columns.product, width: 28 },
      { header: exportMessages.columns.brand, width: 18 },
      { header: exportMessages.columns.batch, width: 20 },
      { header: exportMessages.columns.segment, width: 38 },
      { header: exportMessages.columns.unit, width: 10 },
      { header: exportMessages.columns.result, width: 14 },
      { header: exportMessages.columns.failureReason, width: 24 },
      { header: exportMessages.columns.clientIp, width: 18 },
      { header: exportMessages.columns.userAgent, width: 40 },
    ],
    rows: rows.map((row) => [
      formatter.format(new Date(row.attemptedAt)),
      row.product?.name ?? listMessages.unknownProduct,
      row.product?.brand ?? '',
      row.batch ? `#${row.batch.batchNumber} ${row.batch.label}` : '',
      row.segmentId ?? '',
      row.unitNumber ?? '',
      row.success ? filterMessages.success : filterMessages.failed,
      row.failureReason ? (failureMessages[row.failureReason] ?? '') : '',
      row.userIp,
      row.userAgent,
    ]),
  })

  const scope = query.scope === 'all' ? 'all' : 'filtered'
  const filename = `verifications-${scope}-${exportTimestamp()}.xlsx`

  return { buffer: workbook, filename }
}
