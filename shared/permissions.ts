export const permissionDefinitions = {
  products: {
    label: 'Products',
    permissions: {
      read: 'Read products',
      create: 'Create products',
      update: 'Update products',
      archive: 'Archive products',
      delete: 'Delete products',
    },
  },
  batches: {
    label: 'Batches',
    permissions: {
      read: 'Read batches',
      create: 'Create batches',
      update: 'Update batches',
      archive: 'Archive batches',
      delete: 'Delete batches',
      generate_tokens: 'Generate tokens',
    },
  },
  tokens: {
    label: 'Tokens',
    permissions: {
      read: 'Read tokens',
      revoke: 'Revoke tokens',
    },
  },
  verifications: {
    label: 'Verifications',
    permissions: {
      read: 'Read verifications',
      revoke: 'Revoke claims',
    },
  },
  partners: {
    label: 'Partners',
    permissions: {
      read: 'Read partners',
      create: 'Create partners',
      update: 'Update partners',
      archive: 'Archive partners',
      delete: 'Delete partners',
    },
  },
  reviews: {
    label: 'Reviews',
    permissions: {
      read: 'Read reviews',
      create: 'Create reviews',
      update: 'Update reviews',
      archive: 'Archive reviews',
      delete: 'Delete reviews',
    },
  },
  users: {
    label: 'Users',
    permissions: {
      read: 'Read users',
      create: 'Create users',
      update: 'Update users',
      suspend: 'Suspend users',
      delete: 'Delete users',
      assign_role: 'Assign role',
    },
  },
  roles: {
    label: 'Roles',
    permissions: {
      read: 'Read roles',
      create: 'Create roles',
      update: 'Update roles',
      delete: 'Delete roles',
    },
  },
  categories: {
    label: 'Categories',
    permissions: {
      read: 'Read categories',
      create: 'Create categories',
      update: 'Update categories',
      archive: 'Archive categories',
      delete: 'Delete categories',
    },
  },
  announcements: {
    label: 'Announcements',
    permissions: {
      read: 'Read announcements',
      create: 'Send announcements',
    },
  },
  site_control: {
    label: 'Site Control',
    permissions: {
      read: 'Read site control',
      update: 'Update site control',
    },
  },
  media: {
    label: 'Media',
    permissions: {
      read: 'Read media',
      create: 'Upload media',
      update: 'Update media',
      delete: 'Delete media',
    },
  },
  shop_items: {
    label: 'Shop Items',
    permissions: {
      read: 'Read shop items',
      create: 'Create shop items',
      update: 'Update shop items',
      archive: 'Archive shop items',
      delete: 'Delete shop items',
    },
  },
  shop_orders: {
    label: 'Shop Orders',
    permissions: {
      read: 'Read shop orders',
      refund: 'Refund shop orders',
    },
  },
  user_inventory: {
    label: 'User Inventory',
    permissions: {
      read: 'Read user inventory',
      update: 'Update user inventory',
    },
  },
  user_transactions: {
    label: 'User Transactions',
    permissions: {
      read: 'Read user transactions',
    },
  },
  loyalty_transactions: {
    label: 'Loyalty Transactions',
    permissions: {
      adjust: 'Adjust loyalty transactions',
    },
  },
} as const

type PermissionDefinitions = typeof permissionDefinitions

export type PermissionResource = keyof PermissionDefinitions

export type Permission = {
  [
    Resource in PermissionResource
  ]: `${Resource & string}_${keyof PermissionDefinitions[Resource]['permissions'] & string}`
}[PermissionResource]

export const allPermissions = (
  Object.keys(permissionDefinitions) as PermissionResource[]
).flatMap((resource) =>
  Object.keys(permissionDefinitions[resource].permissions).map(
    (action) => `${resource}_${action}` as Permission,
  ),
)

/** Converts a registry permission key to its PostgreSQL/Drizzle field name. */
export function permissionColumnKey(permission: Permission): string {
  return permission.replace(/_([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  )
}
