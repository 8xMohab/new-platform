# Permission System — Architecture & Implementation Requirements

## 1. Overview

Implement a centralized, class-based Role-Based Access Control (RBAC) system.

The system must:
- Define permissions centrally in code.
- Allow users to be assigned a permission class.
- Allow each class to have a configurable set of permissions.
- Enforce permissions on the backend for every protected operation.
- Expose the current user's permissions to the frontend for UI visibility.
- Support a special `root` privilege that bypasses ordinary permission checks.
- Enforce administrative hierarchy to prevent privilege escalation.

**Core principle:** Permissions are defined in code, assigned to classes in the database, and enforced centrally by the backend.

---

## 2. Permission Definitions — Single Source of Truth

The centralized permission registry is:

`shared/permissions.ts`

This registry is the authoritative definition of all permissions.

Organize permissions by resource and action. Each permission should have a human-readable label for the class-management interface.

The authoritative registry is `shared/permissions.ts`. It currently defines these resources and actions:

```text
products: read, create, update, archive, delete
batches: read, create, update, archive, delete, generate_tokens
tokens: read, revoke
verifications: read
partners: read, create, update, archive, delete (reserved; no partner module yet)
reviews: read, create, update, archive, delete
users: read, create, update, suspend, delete, assign_role
roles: read, create, update, delete
categories: read, create, update, archive, delete
announcements: read, create
media: read, create, update, delete
shop_items: read, create, update, archive, delete
shop_orders: read, refund
user_inventory: read, update
user_transactions: read
loyalty_transactions: adjust
```

Each resource label and action label in the registry is displayed localized through `localization/en.json` and `localization/ar.json`; the string values in the registry are fallback labels, not a duplicate permission union.
The registry must also be used to derive:
- The `Permission` TypeScript union.
- The list of all available permissions.
- Permission labels and resource groupings for the class-management UI.
- Any other permission metadata needed by the application.

Do not independently maintain a separate TypeScript permission union or duplicate permission lists elsewhere.

Example derived type:

```ts
type PermissionDefinitions = typeof permissionDefinitions

export type Permission = {
  [Resource in keyof PermissionDefinitions]:
    `${Resource}_${keyof PermissionDefinitions[Resource]['permissions'] & string}`
}[keyof PermissionDefinitions]
```

`shared/permissions.ts` is the single source of truth for the permission union, all-permissions list, resource/action metadata, and localization keys through `permissionColumnKey()`. Keep `server/db/schema/roles.ts`, `Architecture/Data Model.md`, and the localized labels synchronized whenever permissions change.

---

## 3. Database Design

### Permission Roles (Permission Classes)

The database table for permission classes is `roles`; `roles_*` are its management permissions, and `users.role_id` assigns a role. Wherever this guide says "permission class", it refers to a `roles` row.

Each permission class represents a collection of enabled/disabled permissions.

A class should contain:
- Unique ID.
- Name/label.
- Administrative level.
- Permission assignments.
- Standard timestamps.

The existing project schema uses boolean permission fields on the class record. Continue with this approach unless implementation reveals a concrete limitation.

Permission fields should be boolean and default to `false`.

Example conceptual structure:

```ts
{
  id: string,
  name: string,
  level: number,

  products_read: boolean,
  products_create: boolean,
  products_update: boolean,
  // ...remaining permissions
}
```

The actual permission columns must stay synchronized with the centralized registry.

**Important:** Drizzle's inferred types and schema tooling must remain reliable. Do not blindly use `Object.fromEntries()` to generate a Drizzle table if it causes permission-column types to become widened or migration generation to break. Prefer a type-safe schema implementation or a generation approach that preserves Drizzle's inference.

### User Assignment

Each user is assigned a permission class through a foreign key (`users.role_id`).

The user's effective permissions are determined by their assigned class.

Do not duplicate permission assignments directly on individual user records.

### Root Privilege

`root` is a special user privilege, not an ordinary class permission.

Represent it as a dedicated user-level property such as:

```ts
isRoot: boolean
```

Root users bypass ordinary permission checks.

Do not expose root as a toggleable permission in the regular class editor.

---

## 4. Creating and Updating Permission Classes

The class-management interface must dynamically display available permissions using the centralized permission registry.

Group permissions by resource.

For example:

- Products
  - Read
  - Create
  - Update
  - Archive
  - Delete
- Batches
  - Read
  - Create
  - Update
  - Archive
  - Delete
  - Generate Tokens

When creating a class:
- Initialize every available permission to `false`.
- Allow administrators to enable selected permissions.
- Store the resulting assignments in the database.

When introducing a new permission:
1. Add it to the central permission registry.
2. Update the database schema and create a migration if using boolean columns.
3. Ensure existing classes receive the new permission with a default of `false`.
4. Update tests and any affected business-operation authorization checks.

New permissions must never be automatically granted to existing classes.

---

## 5. Backend Authorization

Backend authorization is mandatory.

Frontend permission checks are only for presentation. They must never be treated as security enforcement.

The centralized authorization helpers currently live in:

`server/utils/auth.ts`

Provide helpers such as `requirePermission(event, permission)`, `requireAnyPermission(event, permissions)`, `requireStaff(event)`, and `requireAuth(event)`.

```ts
const actor = await requirePermission(event, 'products_create')
```

The helper must:

1. Require an authenticated session.
2. Load the current user and their current permission class.
3. Verify that the user exists and is active.
4. Check whether the user is a root user.
5. If root, allow the operation.
6. Otherwise, verify that the requested permission is enabled.
7. Throw an appropriate HTTP error if authorization fails.
8. Return the authenticated user/actor so the endpoint can use their ID for auditing and ownership fields.

Expected behavior:
- Unauthenticated user: `401 Unauthorized`.
- Authenticated but unauthorized user: `403 Forbidden`.
- Inactive or invalid user: reject authentication/authorization.

The current implementation lives in `server/utils/auth.ts` alongside the session helpers. Always default to denying access when permission data is missing or invalid. Ordinary permissions can only be exercised by staff accounts; customer accounts are denied even if stray role data exists.

`requirePermission(event, permission)` enforces a single capability, `requireAnyPermission(event, permissions)` enforces at least one of a list (used for shop overview, customer options, and ledger read/adjust access), and `requireStaff(event)` is used for active staff self-service such as profile media uploads.

### API Usage

Every protected API endpoint must use the centralized authorization helper.

Example:

```ts
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'products_create')

  const body = await readValidatedBody(
    event,
    createProductSchema.parse
  )

  return createProduct({
    ...body,
    createdBy: actor.id,
  })
})
```

Do not:
- Implement permission checks independently in individual endpoints.
- Trust permission values sent by the frontend.
- Trust permission values stored in an old client session.
- Allow an endpoint to bypass authorization because its UI is hidden.

Permission changes should take effect on subsequent requests without requiring the user to log out and back in.

---

## 6. Business Operations and Permissions

Permissions should authorize business capabilities, not individual database statements.

For example, refunding an order may involve:
1. Creating a refund transaction.
2. Restoring inventory.
3. Updating the original transaction.
4. Recording an audit event.

The endpoint should check one capability:

```ts
const actor = await requirePermission(event, 'shop_orders_refund')
```

It should then invoke the refund business operation.

Do not require the user to have separate permissions for every internal database update performed by an authorized business operation.

Where necessary, add dedicated permissions for important business capabilities rather than reusing unrelated CRUD permissions.

### Editorial content permissions

Product and review Markdown content is part of its owning domain rather than a separate resource type. Editing product content therefore requires `products_update`, whether it happens on the admin product page or inline on the public product page. Review content editing requires `reviews_update` on the admin review pages.

The server enforces these checks on content read and write endpoints; hiding the inline edit control in the UI is not authorization.

### Verification and token permissions

Reading verification history, claims, and invalidations requires `verifications_read`. Assigning reserve replacement codes, invalidating individual units, and deactivating entire segments require `tokens_revoke`. Downloading printer exports (QR SVGs and deterministic security-code CSVs) requires `batches_generate_tokens`. Reading segment management pages requires `batches_read`; sensitive actions remain gated by `tokens_revoke` or `batches_generate_tokens` on the server and in the interface.

### Media permissions

The media library requires `media_read` to list and select images, `media_create` to upload, `media_update` to edit title/alt metadata, and `media_delete` to remove unreferenced images. Editing products or reviews remains gated by `products_update`/`reviews_update`; setting product, review, or shop-item images requires the respective update permission plus an existing media record. Deleting media still referenced by a product, review, shop item, or staff profile picture is rejected with `409 MEDIA_IN_USE`.

Staff profile-picture selection and upload use `/api/profile/media` and are available to active staff accounts without media administration permissions; customers are rejected. This self-service exception applies only to the staff member's own avatar, not to the shared admin media library.

### Shop, inventory, and ledger permissions

- `shop_items_read/create/update/archive/delete` gate shop item listing/detail, creation, edits/translations/stock, archiving, and deletion. Deleting an item with related orders or inventory is rejected with `409 SHOP_ITEMS_HAS_RECORDS`.
- `shop_orders_read` gates order listing/detail; `shop_orders_refund` gates order refunds (refund atomically restores points, restocks tracked items, revokes order inventory, records a refund ledger entry, and notifies the customer).
- `user_inventory_read` gates inventory listing/detail; `user_inventory_update` gates inventory status, redemption-code, and expiry updates.
- `user_transactions_read` or `loyalty_transactions_adjust` can view the global ledger; only `loyalty_transactions_adjust` can record manual credit/debit adjustments for customer accounts.
- Shop overview and customer option endpoints accept any shop permission (`requireAnyShopStaff`). Customer-facing shop redemption/inventory operations require only an active customer session and enforce ownership/balance/stock rules inside the business transaction.

---

## 7. Administrative Hierarchy

Permission classes have a numeric `level`.

Higher levels represent greater administrative authority.

This hierarchy must be enforced when users or permission classes are managed.

Rules:

- A user cannot modify another user at the same or higher administrative level.
- A user cannot modify a permission class at the same or higher level.
- A user cannot assign a class with a higher level than their own.
- A user cannot grant permissions they do not personally possess.
- A user cannot elevate their own permissions or administrative level.
- Root users bypass ordinary permission checks and have the highest administrative authority.

Treat these as backend business rules, not frontend restrictions.

Root-specific protections should be explicit and consistent. Do not accidentally allow ordinary users to create or assign root privileges through class-management operations.

---

## 8. Frontend Integration

Create a centralized frontend composable, for example:

`app/composables/usePermissions.ts`

The frontend should obtain the authenticated user's current identity and effective permissions from a backend endpoint such as:

`GET /api/auth/me`

The response should contain the information needed by the frontend, such as:
- User identity.
- Active status if relevant.
- Root status.
- Assigned permission class.
- Effective permissions.

The composable should expose a simple interface:

```ts
const {
  user,
  isRoot,
  can,
} = usePermissions()

can('products_create')
can('batches_generate_tokens')
```

Root users should be treated as having all ordinary permissions.

Use this composable to:
- Hide or show navigation items.
- Hide or show action buttons.
- Restrict access to frontend pages.
- Conditionally display controls.

The backend remains authoritative even when the frontend hides an action.

Refresh or invalidate the frontend permission state when the user or their assigned class changes.

The current frontend implementation:

- Declares a page requirement with `definePageMeta({ requiredPermission: 'products_read' })` (or an array of acceptable permissions). `app/middleware/permission.global.ts` redirects staff lacking the permission to `/admin`; root users bypass the check, and unauthorized unauthenticated/customer requests are left to the auth/staff middleware.
- Calls `GET /api/auth/me` on navigation from `app/middleware/auth-refresh.global.ts`, replacing stale session state and forwarding the refreshed sealed session cookie during SSR. This makes role, permission, status, and identity changes take effect on the next navigation without requiring a new login.
- Uses `usePermissions()` for action and navigation visibility (for example, hiding product edit links without `products_update`).

---

## 9. Security Requirements

The implementation must satisfy the following:

- Every protected backend endpoint performs authorization.
- Permission checks happen before executing protected business logic.
- Unknown permissions are denied.
- Missing permission data is denied.
- Client-provided permission values are never trusted.
- Root status cannot be granted through ordinary class editing.
- Users cannot elevate their own privileges.
- Class assignment and permission updates must enforce hierarchy rules.
- Permission changes must be reflected in subsequent backend requests.
- Sensitive administrative operations should be audited.

Where resource ownership or organizational scope matters, RBAC alone is insufficient. Add object-level authorization checks as part of the relevant business operation.

---

## 10. Testing Requirements

Add tests covering at least:

### Authentication
- Unauthenticated requests are rejected.
- Inactive users are rejected.
- Invalid users are rejected.

### Permission Checks
- User with the required permission is allowed.
- User without the required permission is denied.
- Root user is allowed.
- Missing or invalid permission data is denied.

### Class Management
- New classes default all permissions to `false`.
- Enabled permissions are persisted correctly.
- Existing classes receive new permissions as `false` after migrations.
- Permission registry and database schema remain synchronized.

### Administrative Hierarchy
- Users cannot modify same-level or higher-level users.
- Users cannot assign higher-level classes.
- Users cannot grant permissions they do not possess.
- Users cannot grant themselves root privileges.

### Business Operations
- Unauthorized users cannot execute protected operations.
- Authorized operations execute successfully.
- Internal operations do not require unrelated CRUD permissions.

---

## 11. Implementation Guidance

Keep the system centralized and maintainable.

Current organization:

```text
shared/
  permissions.ts

server/
  utils/
    auth.ts          # session/auth helpers and permission enforcement
    shop-auth.ts     # any-shop-permission helper
  services/
    auth.ts          # auth user loading and role permissions
  api/
    auth/me.get.ts
  db/
    schema/
      roles.ts

app/
  composables/
    usePermissions.ts
  middleware/
    permission.global.ts
    auth-refresh.global.ts
```

Implement this as part of the existing modular monolith. Do not introduce an external authorization service or a complex policy engine.

**Final architectural rule:**

- `shared/permissions.ts` defines what permissions exist.
- TypeScript types are derived from that registry.
- The database `roles` table stores which permissions each role has.
- Users inherit permissions from their assigned role (`users.role_id`).
- `requirePermission()` enforces permissions on the backend.
- `usePermissions()` exposes effective permissions to the frontend.
- Root is a separate user-level privilege.
- Administrative hierarchy prevents privilege escalation.

There must be one authoritative permission definition, one centralized backend enforcement mechanism, and no duplicated permission logic across endpoints.
