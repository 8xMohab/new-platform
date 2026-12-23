# Nuxt Application – Pages

This document maps the planned and existing Nuxt pages. Unless an entry is explicitly marked **Planned**, the page is implemented. Unimplemented admin and account paths fall back to `pages/admin/[...slug].vue` and `pages/account/[...slug].vue` placeholders.

## 1. Admin dashboard pages

### Dashboard

- `pages/admin/index.vue` — Permission-aware dashboard with the signed-in staff member's status, role, and permission summary; quick-access cards for Catalogue, Content, Verification process (batches, verifications, invalidations), Loyalty (including shop overview/items/orders/inventory/transactions/stock and claims), Administration, and Settings (profile); and links to each catalogue category.

### Products

- `pages/admin/products/index.vue` — Permission-aware searchable card list across SKU, brand, translated names, and localized slugs. Server-side filters and pagination are **Planned**.
- `pages/admin/products/create.vue` — Create a new product. **Planned**.
- `pages/admin/products/[id].vue` — Product details and associated batches. **Planned**.
- `pages/admin/products/[id]/edit.vue` — Edit product translations (English/Arabic name, slug, description, and Markdown content) and the media-library product image. Category links are managed from the category create/edit forms.

### Batches

- `pages/admin/batches/index.vue` — Permission-aware card list with item/unit/segment counts. Product, batch-number, and status filters and pagination are **Planned**.
- `pages/admin/batches/create.vue` — Create a batch with label and unique batch number.
- `pages/admin/batches/[id].vue` — Batch details, associated items, production quantities, segment previews, loyalty configuration, and the add-product-to-batch form. Each item links to its management page.
- `pages/admin/batches/[id]/edit.vue` — Edit batch information. **Planned**.

### Items

- `pages/admin/items/[id].vue` — Item details, associated product and batch, production quantity, loyalty configuration, segment reference counts, item deletion, segment deactivation, segment management links, and QR/security-code ZIP downloads for the item or an individual segment. Editing an item is **Planned**.
- `pages/admin/items/[id]/edit.vue` — Edit item information and loyalty configuration. **Planned**.

Items are created and managed within their parent batch. There is no separate global items listing or creation page.

### Segments

- `pages/admin/segments/index.vue` — Global segments listing with batch/product/status/segment-ID filtering. **Planned**.
- `pages/admin/segments/[id]/index.vue` — Segment details, associated item and product, quantity, generated code quantity, reserve-code availability, key/algorithm versions, counts, and status with links to management pages.
- `pages/admin/segments/[id]/codes.vue` — Security-code export, reserve-code availability, single replacement by current security code (server resolves the physical unit and displays the new code), batch replacement by uploading one security code per line with downloadable template and CSV results, and replacement assignment history.
- `pages/admin/segments/[id]/verifications.vue` — Verification history for the segment.
- `pages/admin/segments/[id]/claims.vue` — Claims associated with the segment.
- `pages/admin/segments/[id]/invalidations.vue` — Individual unit invalidations by security code (resolved server-side to the physical unit, with reason and notes) and segment-wide invalidation management.

### Verifications

- `pages/admin/verifications/index.vue` — Global verification history with filters for product, batch, success status, failure reason, and date; rows link to segment management.

### Claims

- `pages/admin/claims/index.vue` — Global claims listing with filters for customer search, product, batch, and date; rows link to claim details.
- `pages/admin/claims/[id].vue` — Claim details, customer information, physical unit, segment/product/batch links, and loyalty points awarded.

### Invalidations

- `pages/admin/invalidations/index.vue` — Global invalidations listing with filters for unit/notes search, reason, product, batch, and date.
- `pages/admin/invalidations/[id].vue` — Invalidation details, affected physical unit, reason, notes, and administrative information.

### Users

- `pages/admin/users/index.vue` — Users listing with search, account-type/status/role filters, and permission-gated status changes.
- `pages/admin/users/create.vue` — Create a staff account with email, full name, optional job title, and optional role assignment.
- `pages/admin/users/[id]/index.vue` — User details, account information, role/access information, loyalty balance, and edit/delete actions.
- `pages/admin/users/[id]/edit.vue` — Edit full name, job title, role assignment, and account status with hierarchy checks. The email field is shown only for staff accounts; customer email creation/change is rejected. Phone is not editable here and is managed only through `/account/profile`.
- `pages/admin/users/[id]/transactions.vue` — View the user's loyalty transaction history. **Planned**.
- `pages/admin/users/[id]/inventory.vue` — View rewards and items owned by the user. **Planned**.
- `pages/admin/users/[id]/notifications.vue` — View notifications sent to the user. **Planned**.
- `pages/admin/users/[id]/claims.vue` — View product claims made by the user. **Planned**.

### Roles & Permissions

- `pages/admin/roles/index.vue` — List available roles with search, level, permission counts, and assigned-user counts.
- `pages/admin/roles/create.vue` — Create a role with label, administrative level, and permissions from the centralized registry.
- `pages/admin/roles/[id]/index.vue` — View role details, assigned permissions, and assigned users.
- `pages/admin/roles/[id]/edit.vue` — Edit role information and permissions with hierarchy rules.

### Reviews

- `pages/admin/reviews/index.vue` — Reviews listing with status, category, and title/search filters; create action only for `reviews_create`.
- `pages/admin/reviews/create.vue` — Create a review with a cover image selected from the media library, English/Arabic Markdown translations, categories, and related products, saved as a draft.
- `pages/admin/reviews/[id]/index.vue` — Review details, translation summary, categories/products, publishing state, and status actions (publish, archive, delete) gated by permissions.
- `pages/admin/reviews/[id]/edit.vue` — Edit review content and metadata, media-library cover image, categories, and related products.

### Categories

- `pages/admin/categories/index.vue` — Categories listing with search, status filter, translation/count badges, and permission-gated create/view/edit actions.
- `pages/admin/categories/create.vue` — Create a category with English/Arabic translations and optional linked products and reviews, gated by `categories_create`.
- `pages/admin/categories/[id]/index.vue` — Category details, translations, linked products/reviews, public-page link, and status actions (archive, delete) gated by permissions.
- `pages/admin/categories/[id]/edit.vue` — Edit category translations and associated products/reviews, gated by `categories_update`.

### Announcements

- `pages/admin/announcements/index.vue` — Sent announcements with audience, translation badges, recipient counts, CTA URLs, and a permission-gated create action.
- `pages/admin/announcements/create.vue` — Compose an in-app announcement with an audience, optional CTA URL, and English/Arabic title, description, and CTA labels, gated by `announcements_create`.

### Media

- `pages/admin/media/index.vue` — Shared media library with image upload (file, title, alt), search, preview grid (dimensions, file size, alt, upload date), metadata editing, copy URL, and deletion gated by media permissions. In-use deletion is blocked for product, review, shop-item, and staff-profile image references.

### Loyalty Shop

- `pages/admin/shop/index.vue` — Shop overview with item/order/inventory/ledger statistics and permission-aware section cards.
- `pages/admin/shop/items/index.vue` — Shop items listing with search, type/status filters, and permission-aware actions.
- `pages/admin/shop/items/create.vue` — Create a shop item with translations, media image, type, pricing, stock tracking, and status.
- `pages/admin/shop/items/[id]/index.vue` — Shop item details, pricing, stock, image, translations, archive, and delete actions.
- `pages/admin/shop/items/[id]/edit.vue` — Edit shop item metadata, translations, image, pricing, stock, and status.
- `pages/admin/shop/orders/index.vue` — Orders listing with search and status filters.
- `pages/admin/shop/orders/[id].vue` — Order details, customer/item/inventory information, and refund action.
- `pages/admin/shop/inventory/index.vue` — Browse/filter customer inventory and issued rewards.
- `pages/admin/shop/inventory/[id].vue` — Inventory details and status/code/expiry update form.
- `pages/admin/shop/transactions/index.vue` — Global loyalty ledger with filters and manual credit/debit adjustment form.
- `pages/admin/shop/stock/index.vue` — Current stock for tracked rewards plus recent purchase/refund movements derived from shop orders. There is no separate stock-movement ledger table.

### Fallback

- `pages/admin/[...slug].vue` — Placeholder for unimplemented administrative routes.

---

## 2. Customer-facing pages

### Home

- `pages/index.vue` — Public landing page with platform milestones, category shortcuts from `/api/categories`, and explore cards for products, reviews, shop, and account.
- `pages/about.vue` — Placeholder for planned public About content.

### Authentication

- `pages/login.vue` — Staff and customer login using an email or Saudi phone OTP with localized validation, resend countdown, and safe redirect handling. There is no public registration page.

### Products

- `pages/products/index.vue` — Public product catalogue listing active products ten per page with infinite scroll, product images, categories, brand, and excerpt. Search and category filtering are **Planned**.
- `pages/products/[slug].vue` — Product details with image, brand, category links, description, rendered Markdown content, an inline Markdown editor for staff with `products_update`, and the latest three published reviews (direct product links first, then the product's categories) with a "view more" link to the category page's `#reviews` section.

### Categories

- `pages/categories/[slug].vue` — Public localized category page with active products and published reviews sections and an `#reviews` anchor. Resolves active-locale → English fallback with an indication and hides archived categories and unpublished reviews.

### Reviews

- `pages/reviews/index.vue` — Public listing of published reviews with search, category filtering, and fallback-locale indication when a review lacks the active language.
- `pages/reviews/[slug].vue` — Individual published review details with rendered Markdown content, categories, related products, active-locale → English fallback, and a pen link to the administrative edit page for staff with `reviews_update`.

### Loyalty Shop

- `pages/shop/index.vue` — Browse active rewards with localized fallback indication, points balance, stock availability, and links to orders/inventory.
- `pages/shop/[id].vue` — Reward details, image, price, stock availability, redemption instructions, and redeem action (customer accounts only).
- `pages/shop/checkout.vue` — Confirm redemption using loyalty points, show current/remaining balance, and display the issued redemption code.
- `pages/shop/orders/index.vue` — Customer purchase history with status, points spent, issued redemption code, inventory status, and links to inventory/rewards.

### Customer Account

- `pages/notifications.vue` — In-app notification inbox with localized notification text (claim confirmation, shop order created/refunded, announcements), seen state, mark-as-seen, and mark-all-seen actions.
- `pages/account/index.vue` — Account overview with welcome message, loyalty points balance, phone, registration status, and shortcuts to profile, shop, orders, inventory, and points history.
- `pages/account/profile.vue` — View and update personal information; all users can update full name; staff can update job title and choose/upload a media-library profile picture; staff can change email or phone and customers can change phone through OTP verification for the new identifier, refreshing the session. Customers see and manage only their phone contact, never an email field.
- `pages/account/inventory.vue` — View purchased rewards, redemption codes/instructions, statuses, expiry dates, and mark available rewards as redeemed.
- `pages/account/transactions.vue` — Personal loyalty points ledger with balance, directions, types, references, and descriptions.
- `pages/account/claims.vue` — View product units successfully claimed by the customer. **Planned**.
- `pages/account/[...slug].vue` — Placeholder for unimplemented account routes such as claims.

### Public Verification

- `pages/verify/[segmentId].vue` — Public product verification page. Displays basic product information resolved through the segment and its associated item/product. Allows the customer to enter their six-character security code, displays the verification result together with the unit's scan count and scan dates, and after successful verification lets the customer claim the unit through Saudi phone number plus OTP confirmation when the item's loyalty program is enabled and the unit has not been claimed. Verification remains available any number of times, including after a claim. The product's long-form Markdown content is rendered below the verification and claim forms when a content document is linked.
