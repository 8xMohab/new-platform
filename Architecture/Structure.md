# Nuxt Application – Pages

## 1. Admin dashboard pages

### Dashboard

- `pages/admin/index.vue` — Main dashboard with a status summary, permission-aware quick access cards for administrative areas, a Settings quick-access link to the signed-in staff member's profile, and links to each catalogue category.
    

### Products

- `pages/admin/products/index.vue` — Products listing, search, filtering, and pagination. Currently a permission-aware searchable card list.
    
- `pages/admin/products/create.vue` — Create a new product. Not implemented yet.
    
- `pages/admin/products/[id].vue` — Product details and information, including associated batches. Not implemented yet.
    
- `pages/admin/products/[id]/edit.vue` — Edit product information. Edits the English and Arabic translations, their detailed Markdown content stored on the translation rows, and the product image selected from the media library.
    

### Batches

- `pages/admin/batches/index.vue` — Batches listing with filtering by product, batch number, and status.
    
- `pages/admin/batches/create.vue` — Create a new batch.
    
- `pages/admin/batches/[id].vue` — Batch details, associated items, production quantities, segment statistics, and loyalty configuration. Currently a card list of items and segments with a form for adding a product; each item links to its item page.
    
- `pages/admin/batches/[id]/edit.vue` — Edit batch information.
    

### Items

- `pages/admin/items/[id].vue` — Item details, associated product, batch information, production quantity, loyalty configuration, and associated segments. Shows segment reference counts, item deletion, segment deactivation controls, links to each segment's management page, and QR/security-code ZIP downloads for the item or an individual segment; editing remains pending.
    
- `pages/admin/items/[id]/edit.vue` — Edit item information and loyalty configuration.
    

Items are created and managed within their parent batch. There is no need for a separate global items listing or creation page.

### Segments

- `pages/admin/segments/index.vue` — Segments listing with filtering by batch, product, status, and segment ID.
    
- `pages/admin/segments/[id]/index.vue` — Segment details, associated item and product, quantity, generated code quantity, reserve-code availability, key/algorithm versions, counts, and status, with links to the segment management pages.
    
- `pages/admin/segments/[id]/codes.vue` — Security-code export, reserve-code availability, single replacement by current security code (server resolves the physical unit and displays the new code), batch replacement by uploading one security code per line with downloadable template and downloadable CSV results, and replacement assignment history.
    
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

- `pages/admin/users/index.vue` — Users listing, search, filtering, and status management.
    
- `pages/admin/users/create.vue` — Create a user.
    
- `pages/admin/users/[id].vue` — User details, account information, roles, loyalty balance, and activity.
    
- `pages/admin/users/[id]/edit.vue` — Edit user information.
    
- `pages/admin/users/[id]/transactions.vue` — View the user's loyalty transaction history.
    
- `pages/admin/users/[id]/inventory.vue` — View rewards and items owned by the user.
    
- `pages/admin/users/[id]/notifications.vue` — View notifications sent to the user.
    
- `pages/admin/users/[id]/claims.vue` — View product claims made by the user.
    

### Roles & Permissions

- `pages/admin/roles/index.vue` — List available roles and permission groups.
    
- `pages/admin/roles/create.vue` — Create a role.
    
- `pages/admin/roles/[id].vue` — View role details and assigned permissions.
    
- `pages/admin/roles/[id]/edit.vue` — Edit role information and permissions.
    

### Reviews

- `pages/admin/reviews/index.vue` — Reviews listing with status, category, and title search filters; create action only for `reviews_create`.
    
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

- `pages/admin/media/index.vue` — Shared media library with image upload (file, title, alt), search, preview grid (dimensions, file size, alt, upload date), metadata editing, copy URL, and deletion gated by media permissions; in-use deletion is blocked.
    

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
    
- `pages/admin/shop/stock/index.vue` — Stock levels for tracked rewards and recent purchase/refund stock movements.
    

---

## 2. Customer-facing pages

### Home

- `pages/index.vue` — Public landing page with platform milestones, category shortcuts, and links to the main customer areas.

### Authentication

- `pages/login.vue` — Staff and customer login using an email or Saudi phone OTP. There is no public registration page.
    

### Products

- `pages/products/index.vue` — Public product catalog with search and category filtering. Lists active products with infinite scroll in a responsive card grid; search and category filtering are not implemented yet.
    
- `pages/products/[slug].vue` — Product details, description, brand, category links, and a section with the latest three published reviews (direct product links first, then the product's categories) plus a "view more" link to the category page's reviews section.
    

### Categories

- `pages/categories/[slug].vue` — Public localized category page with active products and published reviews sections and an `#reviews` anchor. Resolves active-locale → English fallback with an indication and hides archived categories and unpublished reviews.
    

### Reviews

- `pages/reviews/index.vue` — Public listing of published reviews with search, category filtering, and fallback-locale indication when a review lacks the active language.
    
- `pages/reviews/[slug].vue` — Individual published review details with rendered Markdown content, categories, related products, active-locale → English fallback, and a pen link to the administrative edit page for staff with `reviews_update`.
    

### Loyalty Shop

- `pages/shop/index.vue` — Browse available rewards with localized fallback indication, points balance, stock availability, and links to orders/inventory.
    
- `pages/shop/[id].vue` — Reward details, image, price, stock availability, redemption instructions, and redeem action.
    
- `pages/shop/checkout.vue` — Confirm redemption using loyalty points, show remaining balance, and display the issued redemption code.
    
- `pages/shop/orders/index.vue` — Customer purchase history with status, points spent, issued redemption code, and inventory status.
    

### Customer Account

- `pages/notifications.vue` — In-app notification inbox for the signed-in user, with localized notification text, seen state, and mark-as-seen actions.
    
- `pages/account/index.vue` — Account overview and loyalty points balance.
    
- `pages/account/profile.vue` — View and update personal information, change email or phone through OTP verification for the new identifier, and (staff only) select a profile picture from the media library.
    
- `pages/account/inventory.vue` — View purchased rewards, redemption codes/instructions, statuses, and mark available rewards as redeemed.
    
- `pages/account/transactions.vue` — Personal loyalty points ledger with balance, directions, types, references, and descriptions.
    
- `pages/account/claims.vue` — View product units successfully claimed by the customer.
    

### Public Verification

- `pages/verify/[segmentId].vue` — Public product verification page. Displays basic product information resolved through the segment and its associated item/product. Allows the customer to enter their six-character security code, displays the verification result together with the unit's scan count and scan dates, and after successful verification lets them claim the unit through Saudi phone number plus OTP confirmation when the item's loyalty program is enabled and the unit has not been claimed. Verification remains available any number of times, including after a claim. The product's long-form Markdown content is rendered below the verification and claim forms when a content document is linked.