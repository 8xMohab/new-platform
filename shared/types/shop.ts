import type { SupportedLocale } from '../config/locales'

export type ShopItemType =
  'coupon' | 'voucher' | 'gift_card' | 'physical_item' | 'other'

export type ShopItemStatus = 'active' | 'inactive' | 'discontinued'

export type ShopOrderStatus = 'pending' | 'completed' | 'cancelled' | 'refunded'

export type InventoryStatus = 'available' | 'redeemed' | 'expired' | 'revoked'

export type LoyaltyTransactionDirection = 'credit' | 'debit'

export type LoyaltyTransactionType =
  | 'product_verification_earning'
  | 'shop_purchase'
  | 'shop_refund'
  | 'manual_adjustment'
  | 'claim_revocation'
  | 'claim_unrevocation'

export interface PublicShopItem {
  id: string
  name: string
  description: string
  imageUrl: string | null
  imageAlt: string | null
  type: ShopItemType
  price: number
  stock: number | null
  expiryEnabled: boolean
  expiryDays: number
  available: boolean
  locale: SupportedLocale
}

export interface PublicShopItemDetail extends PublicShopItem {
  redemptionInstructions: string | null
}

export interface AdminShopItemTranslation {
  locale: SupportedLocale
  name: string
  description: string
  redemptionInstructions: string
}

export interface AdminShopItem {
  id: string
  type: ShopItemType
  status: ShopItemStatus
  price: number
  stock: number | null
  expiryEnabled: boolean
  expiryDays: number
  imageMediaId: string | null
  imageUrl: string | null
  imageAlt: string | null
  createdAt: string
  updatedAt: string
  translations: AdminShopItemTranslation[]
}

export interface SaveShopItemPayload {
  type: ShopItemType
  status: ShopItemStatus
  price: number
  stock: number | null
  expiryEnabled: boolean
  expiryDays: number
  imageMediaId: string | null
  imageUrl: string | null
  translations: AdminShopItemTranslation[]
}

export interface ShopOrderInventorySummary {
  id: string
  status: InventoryStatus
  redemptionCode: string | null
  expiresAt: string | null
  redeemedAt: string | null
}

export interface CustomerShopOrder {
  id: string
  shopItemId: string
  itemName: string
  itemType: ShopItemType
  itemImageUrl: string | null
  totalPoints: number
  status: ShopOrderStatus
  createdAt: string
  inventory: ShopOrderInventorySummary | null
}

export interface ShopCustomerSummary {
  id: string
  fullName: string | null
  email: string | null
  phone: string | null
  availablePoints: number
}

export interface AdminShopOrder {
  id: string
  status: ShopOrderStatus
  totalPoints: number
  createdAt: string
  customer: ShopCustomerSummary
  item: {
    id: string
    name: string
    type: ShopItemType
    imageUrl: string | null
  }
  inventory: ShopOrderInventorySummary | null
}

export interface CustomerInventoryItem {
  id: string
  orderId: string
  shopItemId: string
  itemName: string
  itemType: ShopItemType
  itemImageUrl: string | null
  redemptionInstructions: string | null
  status: InventoryStatus
  redemptionCode: string | null
  acquiredAt: string
  expiresAt: string | null
  redeemedAt: string | null
}

export interface AdminInventoryItem extends CustomerInventoryItem {
  customer: ShopCustomerSummary
}

export interface CustomerLoyaltyTransaction {
  id: string
  direction: LoyaltyTransactionDirection
  type: LoyaltyTransactionType
  points: number
  description: string | null
  createdAt: string
  claimId: string | null
  shopOrderId: string | null
  shopItemName: string | null
}

export interface AdminLoyaltyTransaction extends CustomerLoyaltyTransaction {
  customer: ShopCustomerSummary
  createdBy: {
    id: string
    fullName: string | null
    email: string | null
    phone: string | null
  } | null
}

export interface AdminShopOverview {
  items: {
    total: number
    active: number
    outOfStock: number
  }
  orders: {
    total: number
    completed: number
    refunded: number
  }
  inventory: {
    total: number
    available: number
    redeemed: number
  }
  transactions: {
    total: number
    creditPoints: number
    debitPoints: number
  }
}

export interface CustomerShopOption {
  id: string
  fullName: string | null
  email: string | null
  phone: string | null
  availablePoints: number
}
