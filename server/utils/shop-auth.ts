import type { H3Event } from 'h3'
import type { AuthUser } from '#shared/types/auth'
import type { Permission } from '#shared/permissions'
import { requireAnyPermission } from './auth'

const shopPermissions: Permission[] = [
  'shop_items_read',
  'shop_items_create',
  'shop_items_update',
  'shop_items_archive',
  'shop_items_delete',
  'shop_orders_read',
  'shop_orders_refund',
  'user_inventory_read',
  'user_inventory_update',
  'user_transactions_read',
  'loyalty_transactions_adjust',
]

export function requireAnyShopStaff(event: H3Event): Promise<AuthUser> {
  return requireAnyPermission(event, shopPermissions)
}
