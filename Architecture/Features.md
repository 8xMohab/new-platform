# Platform Features & Business Requirements

## 1. Platform Overview

The platform is a counterfeit-protection and customer-loyalty system.

The company purchases products in production batches, generates QR codes and unique security codes, attaches them to physical products, and distributes those products through an external retailer network.

Customers can scan products to:

1. View basic product information.
    
2. Verify whether the product is genuine.
    
3. View how many times the product unit has been scanned and the dates of those scans.
    
4. Join the loyalty program after successful verification when the unit is eligible.
    
5. Earn loyalty points for eligible product claims.
    

The platform also provides a public product catalogue, expert-written reviews, a loyalty shop, customer accounts, and an administrative dashboard.

The platform initially supports two languages:

- English (`en`)
    
- Arabic (`ar`)
    

All public-facing and administrative functionality must support both languages, including right-to-left Arabic and left-to-right English layouts.

## 2. Product Catalogue

Products represent the actual products sold by the company.

Each product has:

- Name.
    
- Slug.
    
- SKU.
    
- Description.
    
- Brand.
    
- Categories.
    
- Active/archived status.
    

Product name, slug, and description are localized. SKU and brand are not inherently language-dependent.

Products exist independently of production batches.

A product can appear in multiple batches.

### Public functionality

- Browse products.
    
    The public catalogue lists active products only, ten per page, and loads further pages as the customer scrolls. Each card shows the product image (when assigned), the product name, brand, categories, and a short description derived from the product description.
    
- Search products.
    
- Filter products by category.
    
- View product details.
    
    The product page shows the product image when assigned, the name, brand, categories, and full description, with the product name as the page heading.
    
- Navigate to related reviews.
    
    The product page has a reviews section showing the latest three published reviews: reviews linked directly to the product come first, followed by reviews linked to one of the product's categories (without duplicates), plus a link to that category page's reviews section. Category badges on the product page link to the public category page. It shows an empty state when none are published.
    

### Administrative functionality

- Create products.
    
- Edit product information.
    
- Archive products.
    
- Manage product categories.
    
- Manage product translations.
    

A product can have one translation per supported locale. The same product must not be duplicated to support another language.

Refer to `Data Model.md` for the product schema and translation relationships.

#### Current implementation

- Public catalogue: active products with ten-item infinite scroll and product details are implemented, including media-library images, categories, rendered Markdown content, and latest-three review suggestions. Public search and category filtering are not implemented yet.
- Admin: the permission-aware searchable product card list and translation/content/image edit page are implemented. Product creation, product detail with associated batches, archiving, category assignment from the product form, server-side list filters, and pagination are not implemented yet.

## 3. Production & Batch Management

### Batches

A batch represents a production run.

A batch can contain multiple items, and each item references one product.

An archived batch is read-only. Products can only be added to active batches, and only active products can be added. Items in an archived batch cannot be deleted.

A batch has a plain text label and a unique batch number; batch translations are deferred (there is no batch translation table in the current schema).

### Items

An item represents the inclusion of a product in a particular batch.

An item defines:

- The product being manufactured.
    
- The total physical production quantity.
    
- Whether the loyalty program is enabled.
    
- The loyalty points awarded per successful claim.
    

Enabling the loyalty program requires a points-per-claim value greater than zero. When the loyalty program is disabled, the stored points value is zero.

An item can be deleted by staff with the `batches_update` permission only when none of its segments has a claim, verification, or invalidation. Deleting an item removes the item and all of its segments. An item with any of those records cannot be deleted. Items in archived batches cannot be deleted.

### Segments

An item can be divided into multiple segments.

When a product is added to a batch, its item is divided automatically. The quantity is split into segments of at most the maximum segment size, so only the last segment can be smaller. The item and its segments are created together.

Current implementation: batch creation, batch detail with item/segment counts, and adding products to active batches with automatic segment splitting are implemented. Editing/archiving batch metadata, batch-list filters/pagination, and localized batch labels are not implemented yet.

A segment is a technical subdivision of an item used for QR-code and security-code generation.

Segments cannot be deleted directly. They are removed only together with their parent item when the item is deleted.

A segment can be deactivated by staff with the `tokens_revoke` permission. Deactivating a segment sets its status to invalidated. Every unit in the segment stops verifying, while existing claims, verifications, and invalidations are kept intact.

Each segment has:

- A unique identity.
    
- A defined physical-unit quantity.
    
- A cryptographic key version.
    
- An algorithm version.
    
- An active or invalidated status.
    

Initial configuration:

|Setting|Value|
|---|---|
|Maximum physical units per segment|50,000|
|Security-code redundancy|10%|
|Security-code length|6 characters|
|Security-code alphabet|`A-Z`, `0-9`|
|Code radix|36|

The maximum segment size refers to physical units, not generated security codes.

The segment's total code quantity includes the reserve codes calculated using the redundancy percentage.

For example:

- Physical quantity: 50,000.
    
- Redundancy: 10%.
    
- Reserve codes: 5,000.
    
- Total code quantity: 55,000.
    
- Valid code-slot range: `1..55,000`.
    

The code quantity must always be an integer, rounded up using `Math.ceil()`.

Every integer in the resulting range must represent an allocated code slot. No undefined or unused gaps are permitted.

Current implementation: segment detail, exports, replacement, verification/claim/invalidation history, and segment deactivation are implemented. A global segments listing page is not implemented yet.

## 4. QR Codes & Security Codes

Every segment has one QR identity.

All physical units belonging to the segment share the same QR URL.

Each physical unit has its own unique six-character security code.

The QR code identifies the segment, while the security code identifies the individual physical unit.

### QR URL

The public route is:

`/verify/:segmentId`

The segment identifier is already present in the URL.

Opening the page retrieves basic product information through:

`segment → item → product`

The QR identifier does not itself prove authenticity.

### Security-code generation

Use a vetted AES-FF1 Format-Preserving Encryption implementation.

The algorithm transforms a code-slot number into a random-looking six-character base-36 string.

Requirements:

- Fixed-length output of six characters.
    
- Alphabet `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`.
    
- Radix 36.
    
- Unique output for every distinct code slot within a segment.
    
- Deterministic generation.
    
- Reversible verification without storing every generated code.
    
- Segment-specific cryptographic context.
    
- Versioned key and algorithm configuration.
    

Derive segment-specific keys using HKDF-SHA256 from a master secret held outside the database.

The master secret must never be exposed to the browser.

Do not implement AES-FF1 manually, truncate encrypted values, or use modulo-based mappings that can introduce collisions.

The full six-character domain contains 2,176,782,336 possible codes.

### Printer exports

The system must generate a complete printer export containing:

- Segment identification.
    
- Physical unit number.
    
- Generated security code.
    
- Code-slot information needed for reconciliation.
    

The generated codes do not need to be permanently stored in the database.

The export must be reproducible using the same segment identity, key version, algorithm version, and configuration.

Staff with `batches_generate_tokens` can download exports from the item page: one archive for a single segment or one archive containing all segments of the item. The server generates each segment's QR SVG and deterministic security codes, and the browser bundles them into a ZIP archive. Reserve code slots are excluded from printer exports because they do not represent physical units.

## 5. Redundancy & Replacement Codes

The system generates reserve codes to handle:

- Accidentally exposed security codes.
    
- Mistakenly unsealed products returned by retailers.
    
- Compromised or copied security codes.
    
- Other cases where a physical unit requires a replacement code.
    

Reserve codes must not represent additional physical products.

### Code ranges

For an item containing 50,000 physical units:

- Original code slots: `1..50,000`.
    
- Reserve code slots: `50,001..55,000`.
    

The original code slots map directly to physical unit numbers.

Reserve slots must be explicitly assigned to existing physical units.

### Replacement workflow

If unit 120 has a compromised security code:

1. Invalidate the original security code.
    
2. Select an unused reserve code slot.
    
3. Assign that slot to physical unit 120.
    
4. Generate the replacement security code.
    
5. Print and attach the replacement code.
    
6. Ensure the original code can no longer authenticate.
    

A physical unit can only have one active security code at a time.

A replacement code must resolve to the original physical unit, not a new unit.

The assignment history must be preserved.

The initial table shows physical-unit numbers for illustration. In the admin interface, staff enter the current six-character security code printed on the unit (the server resolves it to the physical unit, including active replacement codes), not the unit number. Replacing a code revokes the current active code for that unit and assigns the next unused reserve slot.

A batch replacement workflow supports uploading a text/CSV file with one security code per line (blank lines and `//`/`#` comments are ignored; hyphens/spaces inside codes are optional). A downloadable template provides placeholder lines (`x-x-x-x-x-x`), and after processing the results can be downloaded as CSV with input code, physical unit, replacement code, reserve slot, and any error. Validation distinguishes invalid security codes (default invalid message), revoked/replaced security codes, duplicate unit invalidations, insufficient reserve codes, and revoked/deactivated segments, with localized messages for each case.

The implementation requires a code-assignment structure, documented in the data model, to track reserve-slot assignments and their active/inactive state.

Reserve assignments are stored in `code_assignments` with `active`/`revoked` states. Replacement assigns the next unused reserve slot, revokes any prior active assignment for the unit, and preserves history. Once a unit has an active reserve assignment, its original code and any earlier replacement code stop authenticating; the active replacement code resolves to the same physical unit.

## 6. Customer Verification

### Customer journey

1. Customer scans the product QR code.
    
2. The application opens `/verify/:segmentId`.
    
3. The application retrieves basic product information.
    
4. The customer sees the product information and a verification interface.
    
5. The customer enters the six-character security code.
    
6. The application verifies the code.
    
7. The application displays whether the product is genuine and, after successful verification, shows how many times the product unit has been scanned and the dates of those scans.
    
8. Verification is independent from claiming: anyone can verify the unit any number of times, including after it has been claimed.
    
9. If the product is genuine, the item's loyalty program is enabled, and the unit has not been claimed, the customer can join the loyalty program.
    
10. Once the unit has been claimed, verification still succeeds, but the claim flow is no longer shown.
    

### Verification process

The backend must:

1. Resolve the segment.
    
2. Confirm that the segment exists.
    
3. Confirm that the segment is active.
    
4. Validate the security-code format.
    
5. Load the segment's key and algorithm versions.
    
6. Derive the appropriate segment key.
    
7. Decrypt the security code using AES-FF1.
    
8. Confirm that the resulting code slot belongs to the segment's valid range.
    
9. Resolve the code slot to its physical unit:
    
    - Original slot: direct mapping.
        
    - Reserve slot: active code assignment.
        
10. Check whether the physical unit is invalidated.
    
11. Record the verification attempt.
    
12. Return the verification result.
    

Verification does not check whether the unit has been claimed. A successful verification identifies one physical unit and returns whether that unit is already claimed, along with its successful scan count and scan dates.

A valid security code alone does not mean the unit has been claimed.

### Verification history

Every submitted verification attempt must be recorded.

Record:

- Segment.
    
- Resolved unit number, if available.
    
- Success/failure.
    
- Attempt timestamp.
    
- User agent.
    
- IP address.
    
- Failure reason.
    

Possible failure reasons:

- `invalid_security_code`
    
- `invalid_segment`
    
- `invalidated_segment`
    
- `invalidated_unit`
    

The unit number is nullable because an invalid security code may not resolve to a physical unit.

Verification history must be separate from claims. Successful verification attempts for a resolved unit form its scan history; the public verification result shows the unit's scan count and scan dates.

The verification result escalates with the unit's scan count:

- Up to 10 scans: normal success.
- More than 10 scans: a warning explaining that the product is still original but the unit has been scanned many times.
- More than 50 scans: an error explaining that the product might be original, but the excessive scans suggest a fake product using a stolen code.

Successful verification remains available any number of times for a unit, including after the unit is claimed.

## 7. Product Invalidation

The system supports invalidating individual physical units and entire segments.

### Individual unit invalidation

Administrators invalidate a physical unit by entering its six-character security code. The server decrypts the code using the segment context and resolves its active code assignment to the physical unit number before recording the invalidation. Replaced or invalid codes are rejected, and the stored invalidation record still contains the resolved physical unit number.

An individual physical unit can be invalidated because of:

- Theft.
    
- Excessive scans.
    
- Suspected counterfeit.
    
- Manual administrative action.
    

The invalidation record contains:

- Segment.
    
- Physical unit number.
    
- Reason.
    
- Optional notes.
    
- Creation timestamp.
    
- Administrator responsible.
    

Once invalidated:

- All security codes assigned to that physical unit must stop authenticating.
    
- Future claims must be rejected.
    
- Historical verification attempts and claims must remain intact.
    

Replacing a security code does not reverse the physical unit's invalidation.

### Segment-wide invalidation

An administrator can invalidate an entire segment.

This is handled by changing the segment status.

When invalidated:

- Every physical unit in the segment becomes invalid.
    
- Original codes stop working.
    
- Reserve codes stop working.
    
- Future verification attempts must fail.
    
- Future claims must be rejected.
    

Do not create thousands of individual invalidation records when invalidating an entire segment.

## 8. Claims & Loyalty Program

The loyalty program incentivizes customers to consistently scan and verify the products they purchase.

A claim represents a customer successfully claiming one physical product unit.

### Claim flow

After a successful verification, when the item's loyalty program is enabled and the unit has not already been claimed:

1. Offer the customer the option to join the loyalty program.
    
2. Ask for their Saudi phone number.
    
3. Validate and normalize the Saudi phone number.
    
4. Send a six-digit OTP to the phone and verify it before creating the claim.
    
5. Find an existing user by phone number. Reject staff phone numbers and inactive accounts.
    
6. If no user exists, create a provisional customer account with the normalized phone number inside the claim transaction.
    
7. Associate the claim with the customer in the same transaction. If claiming fails, roll back any newly created customer account.
    
8. Award loyalty points and record the loyalty transaction if the item's loyalty program is enabled.
    
9. Sign the customer in only after the claim transaction succeeds.
    

### Claim constraints

A physical unit can only be claimed once, and a claim belongs to a single customer.

Verification and claiming are independent. Anyone can verify a unit any number of times at any time, before or after it is claimed. Once a unit has been claimed, verification still succeeds and remains available, but the public verification page no longer shows the claiming process and new claim attempts are rejected.

Enforce:

`UNIQUE (segment_id, unit_number)`

This must be a database constraint, not merely an application-level check.

The claim and its corresponding loyalty transaction must be committed atomically.

Store the points awarded on the claim as a historical snapshot.

If loyalty is disabled for an item, successful verification must still work, but the customer is not offered the loyalty claim flow, and claim attempts are rejected.

### User registration

Users can enter the platform through different paths:

- Customer joining the loyalty program.
    
- Standard account registration.
    
- Administrative account creation.
    

A provisional user can later complete registration.

Preserve existing user data and claims when upgrading a provisional account.

Phone numbers and email addresses must be normalized and unique when present.

Current implementation: customers enter through successful claims as provisional accounts; staff are created administratively; there is no public self-registration route and no provisional-to-registered upgrade flow yet. Profile editing supports name/contact updates through OTP validation.

## 9. Users & Accounts

The platform supports customers, editors, administrators, and other operational users.

A user can have:

- Email.
    
- Phone number.
    
- Full name.
    
- Password hash, when applicable.
    
- Email verification status.
    
- Phone verification status.
    
- Registration status.
    
- Account status.
    
- Available loyalty points.
    
- Assigned role/class.
    

Account statuses:

- `active`
    
- `suspended`
    
- `disabled`
    

Registration statuses:

- `provisional`
    
- `registered`
    

Customers can access:

- Account overview.
    
- Profile management.
    
- Loyalty points balance.
    
- Loyalty transactions.
    
- Claimed products.
    
- Purchased rewards and inventory.
    
- Order history.

### Profile management

Both staff and customers can view and update their own profile at `/account/profile`. The profile is reachable from the sidebar Settings category (alongside the theme and language switchers), the top-bar profile menu, the account overview, and (for staff) the administrative dashboard.

- All users can change their full name. Staff can also change their job title and choose a profile picture from the shared media library; customers cannot set a profile picture.
- Staff have email as their required credential and phone as an optional secondary credential; customers have only a phone credential. Customers cannot add, set, or change an email address through the profile UI/API or admin user edit, and cannot sign in by email.
- Staff can change email or phone, and customers can change phone. Each change requires a verification code sent for the new identifier before the change is applied; the current identifier remains active until verification succeeds. OTP delivery follows the existing authentication channel rules (email goes to the new address, while phone OTPs go to `ROOT_USER_EMAIL` because SMS is not implemented yet).
- Successful identifier-change verification updates the account and session; no separate email/phone verified flag or timestamp is stored because identifiers are only registered or changed through OTP validation.
- Phone numbers are globally unique across staff and customers, and all writes normalize Saudi mobile numbers first. Staff phone numbers are optional and can only be added or changed through the OTP-validated profile flow (the admin user edit form does not expose phone). Once attached to a staff account, the phone is locked to that account: claim OTP request/verification rejects it with `409 CLAIMS_PHONE_UNAVAILABLE`, and staff accounts are also rejected from shop redemption and manual loyalty adjustments, so an employee phone cannot earn loyalty points.
- Profile updates are available to any authenticated active user and do not require administrative permissions.
    

### Authentication requirements

Sign-in depends on the account type:

- Staff sign in with an email address. Staff accounts are created by administrators.
- Customers sign in with a Saudi mobile phone number. Customer accounts are created through a successful product claim.
- There is no public self-registration route for either staff or customers.
- An identifier that does not match an active account cannot sign in.

For the initial implementation:

- Accept syntactically valid email addresses.
    
- Support Saudi mobile phone numbers only.
    
- Phone numbers must use international format, such as `+966596784528`.
    
- Normalize identifiers before looking up users.
    
- Development logs the OTP; non-development builds send OTP codes by email through SMTP. Actual SMS delivery is not implemented, so phone OTPs are delivered by email.
    
- OTP emails go to the staff email address, or to `ROOT_USER_EMAIL` for phone-login and claim OTPs that have no email address.
    
- A successful login preserves a safe internal redirect target so users return to the page they requested.
    

No separate email or phone verified flag is persisted on users; identifiers are only registered or changed through OTP validation, and OTP authentication grants only a session.

### Rate limiting and abuse protection

In non-development environments, all public API endpoints are protected by sliding-window rate limiters implemented in `server/utils/rate-limit.ts`, applied by `server/middleware/public-rate-limit.ts` for every non-admin, non-authenticated `/api/` route. All public API limiters and the OTP resend cooldown are disabled when `NODE_ENV=development`; development OTP responses return `resendAfterSeconds: 0` and no rate-limit headers are emitted. Rules live in `shared/config/rate-limits.ts`. Requests are keyed by client IP (honoring forwarded client addresses) and, where applicable, by narrower subjects (OTP identifier/phone, failed verification segment, and so on). Responses include `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`; blocked requests return `429 RATE_LIMITED` with `Retry-After` and `data.retryAfterSeconds`.

- OTP requests for login, claims, and profile identifier changes have a server-enforced **two-minute resend cooldown** for the same purpose, channel, and identifier. Attempts inside the cooldown return `429 AUTH_OTP_RESEND_COOLDOWN` with `Retry-After`, `data.retryAfterSeconds`, and `resendAfterSeconds: 120` on successful issuance. Successful OTP verification clears the cooldown. Login and claim OTP UIs show a resend countdown while the button is disabled.
- Login and claim OTP request/verification endpoints have per-IP limits; verification endpoints additionally limit per identifier/phone. Profile identifier-change OTP requests/verification have their own per-IP and per-identifier limits. OTP challenges retain their five-attempt maximum.
- Product verification applies a general per-IP attempt limiter plus failed-attempt limits per IP and per IP+segment. Ten failed attempts for the same IP and segment lock out that pair for ten minutes; successful verification resets the segment failure counter. Every non-rate-limited verification attempt, including failures, is still recorded.
- Public read endpoints (products, reviews, categories, shop catalogue/items, verification info, and session lookup) apply per-IP limits to every public route; other public API paths receive a generic per-IP fallback rule. Admin, notification, and profile APIs are outside the public limiter.
- Rate-limit buckets are in-memory and stored on `globalThis` so development reloads retain state; a multi-instance production deployment should replace the bucket store with a shared store (for example Redis or Durable Objects).

## 10. Reviews & Editorial Content

The platform has an editorial section called **Reviews**.

Experts write reviews about:

- Individual products.
    
- Product categories.
    
- Relevant product-related subjects.
    

Review content is localized. Each review can have separate titles, slugs, descriptions, and editorial content for each supported locale.

### Public functionality

- Browse reviews.
    
- Search reviews.
    
- Filter by category.
    
- View individual reviews.
    
- Navigate to related products.
    

### Administrative functionality

- Create reviews.
    
- Edit reviews.
    
- Publish reviews.
    
- Archive reviews.
    
- Manage categories and metadata.
    
- Manage review translations.
    

### Content editing

Editorial content is stored as Markdown in PostgreSQL and edited with the Nuxt UI rich editor. There is no Nuxt Studio or filesystem content collection.

- Staff with `products_update` can edit detailed product Markdown on the admin product page and inline directly from the public product page through a pin control.
- Product metadata (name, slug, and short description) is edited only on the admin product page.
- Markdown is rendered server-side with raw HTML disabled and heading levels normalized beneath the page title.
- Review Markdown, titles, slugs, and descriptions are edited on the admin review pages under `reviews_update` using the same server-rendered Markdown approach as products.
- Staff with `reviews_update` can open a published review's administrative edit page from a pen control on the public review page.

Media assets are stored in Cloudflare R2 through the shared media library. Staff with the media permissions can upload images, edit titles and alt text, and copy URLs from `/admin/media`. Editors select product images, review cover images, and shop item images through the media picker; staff can select or upload a profile picture from their profile page (staff only). Public product, review, and shop views render the resolved image URL and alt text; deleting an image still referenced by a product, review, shop item, or staff profile picture is blocked.

The editorial system should keep review content and transactional business data appropriately separated.

Publishing a review requires a complete English translation; other translations are optional and fall back to English with a clear fallback indication.

## 11. Categories

Categories organize the public product catalogue and review content.

Category names, slugs, and descriptions are localized.

A category is a single entity shared across locales, not a separate category per language.

### Administrative functionality

- Create categories.
    
- Edit categories.
    
- Archive categories.
    
- Manage associated products and reviews.
    
    Staff can link or unlink active products and existing reviews from the category create/edit forms and review the associations on the category detail page.
    
- Manage category translations.
    
    Category translations carry a name, slug, and optional description. English is required; Arabic is optional and falls back to English publicly with a fallback indication.

Archived categories are hidden from public endpoints and cannot be selected for new product or review links, while existing links remain intact. A category can be deleted only after its product and review links are removed.

### Public functionality

- Browse categories.
    
- Filter products and reviews by category.
    
- Browse a category page.
    
    `/categories/[slug]` shows the localized category name and description with active products and published reviews sections, including the `#reviews` anchor. It hides archived categories and unpublished reviews, supports active-locale → English fallback with an indication, and links from product pages, review details, and the category's review section.
    

## 12. Localization

Localization is a foundational platform requirement, not a later enhancement.

The initial supported locales are:

|Locale|Language|Direction|
|---|---|---|
|`en`|English|LTR|
|`ar`|Arabic|RTL|

The platform must support both locales across public pages, customer accounts, verification, the loyalty shop, and the administrative dashboard.

### User interface translations

All predefined user-facing interface text must be localized.

This includes:

- Page titles and headings.
    
- Buttons and form labels.
    
- Navigation menus.
    
- Table columns and filters.
    
- Validation messages.
    
- Empty states.
    
- Loading states.
    
- Error and success messages.
    
- Status labels.
    
- Notifications.
    
- Confirmation dialogs.
    
- Authentication messages.
    

Do not hardcode user-facing interface strings in Vue components.

Use centralized locale message files as the source of truth for predefined interface text.

### Language selection and routing

Use Nuxt i18n for locale management and localized routing.

The platform must:

- Support English and Arabic routes.
    
- Preserve the selected locale during navigation.
    
- Display the appropriate text direction for the active locale.
    
- Use English as the configured fallback locale.
    
- Validate server-side locale values against the supported locale list.
    

Localized public URLs should use localized slugs where applicable. For example:

- `/en/products/face-wash`
    
- `/ar/products/غسول-الوجه`
    

Use one set of application pages with locale-aware routing. Do not duplicate page implementations for each language.

### Database content translations

User-facing content stored in the database must use relational translation records rather than JSON translation blobs or duplicated parent entities.

The following entities require translations:

|Entity|Localized fields|
|---|---|
|Products|Name, slug, description|
|Reviews|Title, slug, description, editorial Markdown content|
|Categories|Name, slug, description|
|Shop items|Name, description, redemption instructions|

Batch labels are currently plain text (`batches.label`); batch translation tables are deferred and not implemented.

Each parent entity can have one translation per supported locale.

Localized slugs must be unique within their locale.

Operational identifiers, enums, permission keys, security-code data, and business logic must remain language-independent.

User-provided data, such as names and profile information, must not be automatically translated.

### Translation availability and fallback

English is the fallback locale when a translation is unavailable.

Fallback must not result in silently missing content or blank pages.

Publishing must be blocked for a locale when its required translation is incomplete.

The application should clearly distinguish between:

- Content that has a translation in the active locale.
    
- Content being displayed through the fallback locale.
    

The fallback mechanism must not create duplicate database entities or alter the original content.

### RTL and LTR support

The interface must adapt to the active locale's writing direction.

Requirements:

- Arabic pages use RTL direction.
    
- English pages use LTR direction.
    
- Use CSS logical properties instead of hardcoded left/right positioning wherever possible.
    
- Navigation, forms, tables, dialogs, icons, and layouts must be tested in both directions.
    
- Locale-aware date, number, and currency formatting must be used where applicable.
    

### Notifications

Notifications must store a notification type and structured data rather than a fixed English or Arabic sentence.

The application should render notification text using the active locale's message files.

## 13. Loyalty Shop

The platform includes a shop where customers can redeem loyalty points.

Shop item types:

- Coupon.
    
- Voucher.
    
- Gift card.
    
- Physical item.
    
- Other.
    

Each shop item can have:

- Name.
    
- Description.
    
- Redemption instructions.
    
- Image.
    
- Type.
    
- Stock quantity, if stock tracking is enabled.
    
- Price in loyalty points.
    
- Status.
    

Name, description, and redemption instructions are localized.

Customers can:

- Browse available rewards.
    
- View item details.
    
- Redeem points.
    
- View purchase history.
    
- View their inventory.
    
- Redeem available rewards.
    

### Administrative functionality

- Manage shop items.
    
- Manage shop item translations.
    
- Manage stock.
    
- View orders.
    
- Manage inventory.
    
- View loyalty transactions.
    

### Loyalty transactions

Every points movement must be represented in the loyalty transaction ledger.

Transaction types:

- Product verification earning.
    
- Shop purchase.
    
- Shop refund.
    
- Manual adjustment.
    

Available points are calculated from earned points, redeemed points, and adjustments.

Any stored balance must remain consistent with the transaction ledger.

### Implemented shop behavior

- Active shop items are public with active-locale → English translation fallback, resolved media-library images, points pricing, stock availability, and optional redemption instructions. Archived/inactive/discontinued items are hidden from public listing and detail endpoints.
- Shop item images use `shop_items.image_media_id` with media-library deletion protection; legacy `image_url` remains a fallback.
- Redemption is one atomic transaction: lock item and customer, reject staff and non-active customers, enforce active status, tracked stock, and sufficient points, decrement tracked stock, deduct points, create a completed shop order, issue user inventory with a redemption code, record a `shop_purchase` debit ledger entry, and create a `shop.order_created` notification. Unlimited stock is represented by `stock = NULL`.
- Customers can mark an available inventory reward as redeemed once; ownership is enforced and non-available rewards reject with `INVENTORY_NOT_AVAILABLE`.
- Staff with `shop_orders_refund` can refund pending/completed orders atomically: mark the order refunded, return points, restock tracked items by one, revoke the order's inventory rows, record a `shop_refund` credit ledger entry, and create a `shop.order_refunded` notification. Already refunded orders are rejected and cancelled orders cannot be refunded.
- Staff with `loyalty_transactions_adjust` can record manual credit/debit adjustments for customer accounts only; debits cannot exceed the customer's available points. Balance updates and ledger rows are committed atomically.
- Staff with `user_inventory_update` can update inventory status, redemption code, and expiry date. Customers and staff only read their permitted scopes.
- The admin stock page shows current tracked stock and recent purchase/refund movements derived from completed/refunded shop orders; there is no separate stock-movement ledger table.

## 14. Notifications

The platform supports in-app user notifications at `/notifications`, with a top-bar unread badge, mark-one-seen, and mark-all-seen actions.

Implemented notification types are registered in `shared/config/notifications.ts`:

- `claim.created` — claim confirmation and awarded loyalty points (written in the claim transaction).
- `shop.order_created` — completed reward redemption.
- `shop.order_refunded` — refunded order and restored points.
- `announcement` — localized administrative announcements resolved through announcement translations with English fallback.

Notification messages are rendered in the user's active locale from the notification type and structured `data`; no localized sentence is stored in the `notifications` table. New notification types can be added without changing the notification schema. Email/SMS notification delivery is not implemented.

Administrative announcements are authored in the dashboard by staff with `announcements_read`/`announcements_create`. They target customers, staff, or everyone, carry localized titles, descriptions, and optional call-to-action labels with a shared CTA URL, and are delivered to each recipient's in-app notification inbox.

## 15. Administrative Dashboard

The admin dashboard is the operational control center.

Current implementation: `pages/admin/index.vue` shows account status, role, and permission summary; permission-aware quick-access cards across Catalogue, Content, Verification process (batches, verifications, invalidations), Loyalty (shop overview/items/orders/inventory/transactions/stock, claims), Administration, and Settings (profile); and category shortcut chips. The loyalty shop has its own statistics overview (`/admin/shop`). Routes render non-blocking client-side skeletons while data loads (with SSR data still prefetched), and heavy editors, media pickers, permission editors, and administrative forms are lazily loaded with skeleton fallbacks. Global platform statistics, date-filtered reporting, and per-user activity subpages remain planned.

It must provide access to:

- Dashboard statistics.
    
- Products.
    
- Batches.
    
- Items.
    
- Segments.
    
- Security-code generation and exports.
    
- Reserve-code assignments.
    
- Verifications.
    
- Claims.
    
- Invalidations.
    
- Users.
    
- Classes and permissions.
    
- Reviews.
    
- Categories.
    
- Loyalty shop.
    
- Orders.
    
- Inventory.
    
- Loyalty transactions.
    

Administrators should be able to navigate from a batch to its items, from an item to its segments, and from a segment to its verification history, claims, and invalidations.

All administrative functionality must be available in English and Arabic.

Administrative forms and tables must use localized labels, validation messages, status labels, and feedback messages.

## 16. Role-Based Permissions

The platform uses a predefined class-based permission system.

Classes define which operations a user is allowed to perform.

Examples include:

- Reading and managing products.
    
- Reading and managing batches.
    
- Managing batch items and segments.
    
- Generating security codes.
    
- Assigning replacement codes.
    
- Reading and revoking tokens/segments.
    
- Reading verification history.
    
- Managing claims and invalidations.
    
- Managing users.
    
- Assigning roles.
    
- Managing reviews and categories.
    
- Managing shop items.
    
- Reading orders and inventory.
    
- Updating customer inventory.
    
- Adjusting loyalty transactions.
    

Permissions must be enforced on the backend for every protected operation.

Frontend navigation and UI visibility should reflect permissions, but they are not security boundaries.

### Root permission

A root class has unrestricted access.

Users cannot modify users at the same permission level or users with root privileges. Root users can perform all administrative operations.

The database permission model, TypeScript permission types, and predefined classes must have one consistent source of truth.

Permission identifiers must remain language-independent. Permission labels displayed in the interface must be localized.

## 17. Implementation Status and Priorities

The platform is implemented incrementally in the following order.

### Phase 1 — Infrastructure (Complete)

- Environment validation (`server/utils/env.ts`), PostgreSQL connection, Drizzle ORM, domain schemas and migrations (`0000` through `0012`), ESLint/Prettier, typechecking, build and custom commit scripts, Nuxt UI layout, Nuxt i18n, English/Arabic locales, RTL/LTR support, and locale-aware formatting.

### Phase 2 — Authentication & Authorization (Complete)

- Email OTP login for staff and Saudi phone OTP login for customers (no public registration route); user creation/lookup; provisional customer accounts created through claims; roles and permission classes; backend and frontend permission enforcement; hierarchy checks; profile management; rate limiting and OTP resend cooldown.
- Remote staging deployment via `scripts/build-stage.sh` syncs local/remote repositories, installs locked dependencies, regenerates/applies migrations, builds, uploads and activates the standalone artifact, and restarts the systemd service.

### Phase 3 — Product & Production Management (Partially complete)

- Implemented: public product catalogue with infinite scroll and detail pages; product translations/content/image editing; batch list/create/detail and adding items with automatic segment generation; item detail, deletion, code exports, and segment deactivation; segment detail, code replacement (single/batch), verification/claim/invalidation history; localized administrative interfaces; verification/claim/invalidation listings.
- Planned: admin product creation/detail/archive and category assignment; public product search and category filtering; batch editing/archival and list filters/pagination; item editing; global segments listing; batch label translations.

### Phase 4 — Verification Engine (Complete)

- Shared verification configuration, AES-FF1 via a vetted package, HKDF-SHA256 segment keys, deterministic code generation/decryption, printer exports, reserve-code assignment/replacement, public verification page with scan history and escalating warnings, verification history, individual unit invalidation, segment deactivation, and localized verification experience.
- Abuse protection includes per-IP verification limits and failed-attempt lockouts (10 failures/10 min per IP+segment, 30 failures/10 min per IP), resetting the segment failure bucket on success.

### Phase 5 — Claims & Loyalty (Mostly complete)

- Implemented: customer claim flow with phone OTP and two-minute resend cooldown, provisional customer creation, duplicate claim prevention, atomic loyalty transaction ledger and points snapshot, points awarding, customer shop orders/inventory/ledger pages, claim/order/refund notifications, and self-service profiles.
- Planned: customer account claims page (`/account/claims`), admin user activity subpages, and provisional-to-registered account completion flow.

### Phase 6 — Public Content (Complete)

- Public catalogue, category and review pages with active-locale → English fallback, review search/category filtering, database-backed Markdown content rendered server-side with raw HTML disabled, inline admin/public editors, categories administration, announcements, and Cloudflare R2 media integration.

### Phase 7 — Loyalty Shop (Complete)

- Implemented: shop item CRUD/translations/media/pricing/stock status, public shop browsing/detail/checkout, atomic redemption with inventory codes and ledger entries, customer orders/inventory/transactions, admin overview/items/orders/refunds/inventory/transactions/manual adjustments/stock, and localized shop/notification/error messages.
- Stock movements are derived from completed/refunded orders on the stock page; a separate stock-movement ledger table is not implemented.

### Phase 8 — Administration & Reporting (Partially complete)

- Implemented: full RBAC role/user administration, permission-aware navigation/dashboard quick access, verifications/claims/invalidations listings and details, reviews/categories/announcements/media administration, loyalty shop administration and statistics, and thorough English/Arabic administrative UI.
- Planned: global dashboard statistics/operational reporting, date-filtered reports, per-user transactions/inventory/notifications/claims subpages, and admin product create/detail/archive, batch/item edit, global segments listing, and public catalogue search/category filtering.

## 18. Source of Truth

Use the following documents together:

- `Architecture/Initialization.md` — technical stack, conventions, infrastructure, and development workflow.
    
- `Architecture/Features.md` — functional requirements and business processes.
    
- `Architecture/Data Model.md` — entities, fields, relationships, and database constraints.
    

When implementing a feature, consult all relevant documents first.

If an implementation decision changes a business rule or data relationship, update the appropriate documentation rather than allowing the code and specifications to drift apart.