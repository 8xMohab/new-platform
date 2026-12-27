export interface AdminResourceSearchableOption {
  label: string
  value: string
  disabled?: boolean
}

export interface AdminResourceSearchableBase {
  key: string
  label?: string
  ariaLabel?: string
  dataTestId?: string
  defaultValue?: string
  disabled?: boolean
}

export interface AdminResourceTextSearchable extends AdminResourceSearchableBase {
  type: 'text'
  placeholder?: string
  icon?: string
  debounce?: number
  maxLength?: number
}

export interface AdminResourceSelectSearchable extends AdminResourceSearchableBase {
  type: 'select'
  items: AdminResourceSearchableOption[]
}

export interface AdminResourceDateSearchable extends AdminResourceSearchableBase {
  type: 'date'
}

export interface AdminResourceDateRangeSearchable {
  type: 'date-range'
  fromKey: string
  toKey: string
  label?: string
  ariaLabel?: string
  fromLabel?: string
  toLabel?: string
  dataTestId?: string
  defaultValue?: string
  disabled?: boolean
}

export type AdminResourceSearchable =
  | AdminResourceTextSearchable
  | AdminResourceSelectSearchable
  | AdminResourceDateSearchable
  | AdminResourceDateRangeSearchable

export interface AdminResourceTableColumn<T = unknown> {
  key: string
  label: string
  align?: 'start' | 'center' | 'end'
  headerClass?: string
  cellClass?: string
  accessor?: (row: T) => string | number | null | undefined
}

export interface AdminResourcePaginationRange {
  offset: number
  limit: number
}

export type AdminExportQuery = Record<
  string,
  string | number | boolean | null | undefined
>
