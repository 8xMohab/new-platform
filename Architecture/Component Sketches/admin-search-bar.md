# Admin Search Bar

> **Status:** illustrative design sketch only. No generic `SearchBar` component exists in the application yet. Current admin listings use Nuxt UI `UInput`/`USelect` search and filter controls directly (for example `/admin/media`, `/admin/reviews`, `/admin/shop/items`, `/admin/shop/orders`), with client-side or query-param filtering as documented in `Structure.md`.

```
export interface SearchBarProps {
  filters: SearchFilter[]
  placeholder?: string
}

export type SearchFilter =
  | TextFilter
  | SelectFilter
  | MultiSelectFilter
  | BooleanFilter
  | DateFilter
  | NumberFilter

interface BaseFilter {
  field: string
  label: string
}

export interface TextFilter extends BaseFilter {
  type: 'text'
  placeholder?: string
}

export interface SelectFilter extends BaseFilter {
  type: 'select'
  options: SearchOption[]
}

export interface MultiSelectFilter extends BaseFilter {
  type: 'multi-select'
  options: SearchOption[]
}

export interface BooleanFilter extends BaseFilter {
  type: 'boolean'
  options?: SearchOption[]
}

export interface DateFilter extends BaseFilter {
  type: 'date'
}

export interface NumberFilter extends BaseFilter {
  type: 'number'
}

export interface SearchOption {
  label: string
  value: string
}

// usage example

export const partnerSearchFilters = [
  {
    field: 'name',
    label: 'Partner Name',
    type: 'text',
    placeholder: 'Search by partner name',
  },
  {
    field: 'email',
    label: 'Email Address',
    type: 'text',
  },
  {
    field: 'phone',
    label: 'Phone Number',
    type: 'text',
  },
  {
    field: 'relation',
    label: 'Partner Type',
    type: 'multi-select',
    options: [
      { label: 'Vendor', value: 'vendor' },
      { label: 'Retailer', value: 'retailer' },
    ],
  },
  {
    field: 'createdAt',
    label: 'Created On',
    type: 'date',
  },
  {
    field: 'updatedAt',
    label: 'Last Updated',
    type: 'date',
  },
] satisfies SearchFilter[]

<SearchBar :filters="partnerSearchFilters" />

```