import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import type { Permission } from '../../../shared/permissions'

type CamelCase<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCase<Tail>>}`
  : S

type ReservedPermissionColumnKey =
  | 'partnersRead'
  | 'partnersCreate'
  | 'partnersUpdate'
  | 'partnersArchive'
  | 'partnersDelete'

type PermissionColumnKey = CamelCase<Permission> | ReservedPermissionColumnKey

// Compile-time guard: every registry permission must have a column. The
// reserved partners_* columns are schema-only until that feature exists.
const permissionColumns = {
  productsRead: boolean('products_read').notNull().default(false),
  productsCreate: boolean('products_create').notNull().default(false),
  productsUpdate: boolean('products_update').notNull().default(false),
  productsArchive: boolean('products_archive').notNull().default(false),
  productsDelete: boolean('products_delete').notNull().default(false),

  batchesRead: boolean('batches_read').notNull().default(false),
  batchesCreate: boolean('batches_create').notNull().default(false),
  batchesUpdate: boolean('batches_update').notNull().default(false),
  batchesArchive: boolean('batches_archive').notNull().default(false),
  batchesDelete: boolean('batches_delete').notNull().default(false),
  batchesGenerateTokens: boolean('batches_generate_tokens')
    .notNull()
    .default(false),

  tokensRead: boolean('tokens_read').notNull().default(false),
  tokensRevoke: boolean('tokens_revoke').notNull().default(false),

  verificationsRead: boolean('verifications_read').notNull().default(false),
  verificationsRevoke: boolean('verifications_revoke').notNull().default(false),

  partnersRead: boolean('partners_read').notNull().default(false),
  partnersCreate: boolean('partners_create').notNull().default(false),
  partnersUpdate: boolean('partners_update').notNull().default(false),
  partnersArchive: boolean('partners_archive').notNull().default(false),
  partnersDelete: boolean('partners_delete').notNull().default(false),

  reviewsRead: boolean('reviews_read').notNull().default(false),
  reviewsCreate: boolean('reviews_create').notNull().default(false),
  reviewsUpdate: boolean('reviews_update').notNull().default(false),
  reviewsArchive: boolean('reviews_archive').notNull().default(false),
  reviewsDelete: boolean('reviews_delete').notNull().default(false),

  usersRead: boolean('users_read').notNull().default(false),
  usersCreate: boolean('users_create').notNull().default(false),
  usersUpdate: boolean('users_update').notNull().default(false),
  usersSuspend: boolean('users_suspend').notNull().default(false),
  usersDelete: boolean('users_delete').notNull().default(false),
  usersAssignRole: boolean('users_assign_role').notNull().default(false),

  rolesRead: boolean('roles_read').notNull().default(false),
  rolesCreate: boolean('roles_create').notNull().default(false),
  rolesUpdate: boolean('roles_update').notNull().default(false),
  rolesDelete: boolean('roles_delete').notNull().default(false),

  categoriesRead: boolean('categories_read').notNull().default(false),
  categoriesCreate: boolean('categories_create').notNull().default(false),
  categoriesUpdate: boolean('categories_update').notNull().default(false),
  categoriesArchive: boolean('categories_archive').notNull().default(false),
  categoriesDelete: boolean('categories_delete').notNull().default(false),

  announcementsRead: boolean('announcements_read').notNull().default(false),
  announcementsCreate: boolean('announcements_create').notNull().default(false),

  siteControlRead: boolean('site_control_read').notNull().default(false),
  siteControlUpdate: boolean('site_control_update').notNull().default(false),

  mediaRead: boolean('media_read').notNull().default(false),
  mediaCreate: boolean('media_create').notNull().default(false),
  mediaUpdate: boolean('media_update').notNull().default(false),
  mediaDelete: boolean('media_delete').notNull().default(false),

  shopItemsRead: boolean('shop_items_read').notNull().default(false),
  shopItemsCreate: boolean('shop_items_create').notNull().default(false),
  shopItemsUpdate: boolean('shop_items_update').notNull().default(false),
  shopItemsArchive: boolean('shop_items_archive').notNull().default(false),
  shopItemsDelete: boolean('shop_items_delete').notNull().default(false),

  shopOrdersRead: boolean('shop_orders_read').notNull().default(false),
  shopOrdersRefund: boolean('shop_orders_refund').notNull().default(false),

  userInventoryRead: boolean('user_inventory_read').notNull().default(false),
  userInventoryUpdate: boolean('user_inventory_update')
    .notNull()
    .default(false),
  userTransactionsRead: boolean('user_transactions_read')
    .notNull()
    .default(false),

  loyaltyTransactionsAdjust: boolean('loyalty_transactions_adjust')
    .notNull()
    .default(false),
} satisfies Record<PermissionColumnKey, unknown>

export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  label: text('label').notNull().unique(),
  level: integer('level').notNull().default(0),
  ...permissionColumns,
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})
