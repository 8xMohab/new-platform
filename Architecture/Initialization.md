# Project Initialization & Development Guidelines

## 1. Project Overview

This repository contains the Nuxt application for a counterfeit-protection, product-verification, and customer-loyalty platform.

The company purchases products in production batches, attaches QR codes and individual security codes to physical units, and distributes those products through an external retailer network.

Customers can scan products, view basic product information, verify authenticity, and join the loyalty program.

The platform also includes:

- A public product catalogue.
    
- An expert-written review platform.
    
- A loyalty rewards shop.
    
- Customer accounts and loyalty management.
    
- An administrative dashboard.
    
- A predefined class-based permission system.
    
- Multilingual support throughout the application.
    

Read the following documents before implementing features:

- `Architecture/Features.md` — functional requirements and business processes.
    
- `Architecture/Data Model.md` — entities, relationships, fields, and database constraints.
    

## 2. Technology Stack

|Area|Technology|
|---|---|
|Framework|Nuxt|
|Language|TypeScript|
|UI framework|Vue|
|UI components|Nuxt UI|
|Icons|Lucide|
|Localization|Nuxt i18n|
|Database|PostgreSQL|
|ORM|Drizzle ORM|
|Validation|Zod|
|Formatting|Prettier|
|Linting|ESLint|
|Media storage|Cloudflare R2|
|Editorial management|Database-backed Markdown with Nuxt UI editor|

The Nuxt repository has already been initialized. Do not recreate the project or replace its existing configuration without a clear reason.

Prefer Nuxt's native conventions and avoid unnecessary dependencies.

## 3. Project Structure

Follow Nuxt conventions and keep responsibilities separated.

Suggested structure:

```
.
├── app/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   └── utils/
│
├── localization/
│   ├── en.json
│   └── ar.json
│
├── shared/
│   ├── config/
│   ├── types/
│   └── utils/
│
├── server/
│   ├── api/
│   ├── db/
│   │   ├── schema/
│   │   └── index.ts
│   ├── middleware/
│   ├── utils/
│   │   └── env.ts
│   └── services/
│
├── Architecture/
│   ├── Initialization.md
│   ├── Features.md
│   └── Data Model.md
│
├── scripts/
├── public/
└── package.json
```

This is a suggested organizational structure, not a requirement to create empty directories immediately. Inspect the existing repository before changing its structure.

### Responsibilities

- `app/`: Frontend pages, components, layouts, and client-side functionality.
    
- `localization/`: Predefined UI translation messages.
    
- `shared/`: Code shared between frontend and backend, including configuration and common types.
    
- `server/`: API endpoints, database access, business logic, and server-only utilities.
    
- `server/db/schema/`: Drizzle database schemas.
    
- `server/utils/`: Server utilities, including environment validation.
    
- `server/services/`: Reusable business logic independent of HTTP request handling.
    
- `scripts/`: Development, maintenance, and automation scripts.
    
- `Architecture/`: Project documentation and implementation specifications.
    

Keep database access and sensitive operations on the server. The browser must never connect directly to PostgreSQL.

## 4. Localization

Localization is a foundational part of the application. It must be implemented early and considered in every feature.

Use Nuxt i18n for application localization.

Initially supported locales:

- `en` — English.
    
- `ar` — Arabic.
    

Keep the supported locale configuration centralized. Do not maintain independent, conflicting locale lists across the application.

### UI localization

All predefined user-interface text must live in the `localization/` directory.

Requirements:

- No hardcoded user-facing UI strings in Vue components.
    
- All buttons, labels, headings, table columns, menus, validation messages, notifications, empty states, and error messages must use localization keys.
    
- Every supported locale must use the same translation-key structure.
    
- Use English as the default fallback locale.
    
- Missing translations must be identifiable and must not silently become hardcoded text.
    
- Use locale-aware formatting for dates, numbers, and currencies.
    
- API responses should return stable error codes or structured data; the frontend should translate user-facing messages.
    
- Database enums and internal identifiers must remain language-independent.
    

### RTL and LTR

Arabic must use right-to-left layout. English must use left-to-right layout.

Requirements:

- The document direction must follow the active locale.
    
- Components and layouts must work in both directions.
    
- Prefer logical CSS properties over hardcoded left/right positioning.
    
- Navigation, forms, tables, dialogs, icons, and responsive layouts must be tested in both directions.
    
- Changing the locale must update the interface direction without requiring a separate application implementation.
    

### Database content localization

Database entities containing user-facing content must use dedicated translation tables.

Examples include:

- Products and product translations.
    
- Categories and category translations.
    
- Reviews and review translations.
    
- Shop items and shop item translations.
    
- Batch labels are currently plain text columns (`batches.label`); batch translation tables are deferred and no batch translations exist yet.
    

Translation records must:

- Reference their parent entity.
    
- Contain a locale identifier.
    
- Have at most one translation per parent and locale.
    
- Use locale-scoped slug uniqueness where applicable.
    
- Be validated against the application's supported locales.
    

Do not store predefined UI messages in the database.

Do not duplicate an entity for each language. A product, category, review, or shop item has one identity and multiple translations.

Use the database model in `Architecture/Data Model.md` as the authoritative specification.

### Translation fallback

When a translation is unavailable:

1. Use the active locale's translation when available.
    
2. Fall back to English.
    
3. If neither exists, handle the missing content explicitly rather than displaying an empty or misleading value.
    

Publishing rules must prevent public content from being published in a locale without its required content.

### Shared locale configuration

Create a centralized locale configuration under `shared/config/`.

Use it as the source of truth for:

- Supported locales.
    
- Default locale.
    
- Fallback locale.
    
- Locale validation in shared or server-side code where appropriate.
    

Do not expose server-only configuration through client bundles.

## 5. Environment Variables

All environment variables must be centralized and validated using Zod in:

`server/utils/env.ts`

Do not access `process.env` directly throughout the application.

Requirements:

- Define a Zod schema for all required and optional environment variables.
    
- Validate environment variables during server initialization.
    
- Fail fast when required configuration is missing or invalid.
    
- Keep secrets server-side.
    
- Never expose database credentials, API secrets, or cryptographic master keys through public runtime configuration.
    
- Maintain an `.env.example` containing variable names and safe example values, never actual secrets.
    

As the project grows, add new environment variables to the centralized schema rather than introducing independent environment access patterns.

Currently validated server variables include `NODE_ENV`, `DATABASE_URL`, optional `NUXT_APP_SECRET`, required `VERIFICATION_MASTER_SECRETS`, `PUBLIC_SITE_URL`, `ROOT_USER_EMAIL`, SMTP/DKIM/DMARC mail settings, and R2 settings (`R2_URL`, `R2_PORT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, optional `R2_PUBLIC_URL`). When `NODE_ENV=development`, OTP codes are logged instead of emailed and all public API rate limiters and the OTP resend cooldown are disabled; non-development builds enforce rate limits and send OTP email when configured.

## 6. Database & ORM

Use PostgreSQL with Drizzle ORM.

All database schemas must live under:

`server/db/schema/`

Database initialization and connection management belong in:

`server/db/index.ts`

Requirements:

- Use Drizzle for all database queries and schema definitions.
    
- Use Drizzle Kit for migrations.
    
- Keep schema definitions organized by domain.
    
- Use PostgreSQL-native types and constraints where appropriate.
    
- Enforce important uniqueness and integrity rules at the database level.
    
- Use transactions for operations that must succeed or fail together.
    
- Never perform database queries directly from Vue components.
    
- Keep database operations behind server-side services or API handlers.
    
- Use dedicated translation tables for translatable entities.
    
- Use relational junction tables for many-to-many relationships rather than storing arrays of foreign keys.
    

The authoritative business data model is:

`Architecture/Data Model.md`

Do not introduce conflicting schemas or duplicate sources of truth. If implementation requires a model change, update the data model documentation accordingly. Current migrations live in `server/db/migrations/` and run through `0012_hesitant_apocalypse`.

## 7. Authentication

The application supports two login identifiers, tied to account type:

1. Email address — staff accounts created by administrators.
    
2. Saudi mobile phone number — customer accounts created through a product claim.
    

There is no public registration route. Staff accounts are created administratively, and customer accounts are created when a customer joins the loyalty program through a successful claim.

### Email authentication

- Accept any syntactically valid email address.
    
- Email addresses must be normalized before lookup.
    
- Only active staff accounts can sign in by email.
    

### Phone authentication

- Phone numbers must use international format.
    
- Only Saudi mobile numbers are supported initially.
    
- Expected format: `+966596784528`.
    
- Validate the country code and Saudi mobile number format.
    
- Normalize phone numbers before lookup.
    
- Only active customer accounts can sign in by phone.
    
- SMS delivery is not implemented yet. Until it is, phone OTPs are delivered through the email service.
    

### Authentication implementation

Implement the authentication flow with OTP delivery separated from account lookup and sessions.

- OTP challenges are generated server-side and are never exposed in API responses.
- In development, the server logs the OTP and does not send email. Non-development builds send the OTP by email through SMTP using `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`.
- OTP emails are delivered to the email address used for staff sign-in. Phone logins and claims have no email address, so their OTPs are delivered to `ROOT_USER_EMAIL` (the root account's address).
- OTP emails are rendered in the active English or Arabic locale from the localized message files and include both plain-text and HTML bodies.
- `scripts/generate-mail-dns.ts` (`pnpm mail:dns`) generates a new 2048-bit DKIM key pair on every run, writes the private key to `DKIM_PRIVATE_KEY_PATH` (default `secrets/dkim/<selector>.private.pem`), and prints SPF, DKIM, and DMARC TXT records from `MAIL_DOMAIN`, `MAIL_HOST`, `DKIM_SELECTOR`, `DMARC_RUA`, and `DMARC_POLICY`. When `DKIM_PRIVATE_KEY_PATH` is set for the app, outgoing OTP mail is DKIM-signed with that key; otherwise the provided mail server may sign with the generated key.
- A failed OTP delivery returns the stable server error code `AUTH_OTP_DELIVERY_FAILED` without storing the challenge.
- Sessions are sealed cookies managed by `nuxt-auth-utils`.
- Protected routes preserve the requested internal path and return the user there after login.
- Login is available at `/login`; there is no `/register` route.
- Staff email/phone changes and customer phone changes require OTP verification for the new identifier through the profile endpoints, and phone numbers are globally unique across staff and customers. Customers use only a phone credential and cannot set or change an email address. Staff phone numbers are locked to the employee account and rejected by customer claim/loyalty earning flows.
- Login, claim, and profile identifier-change OTP flows are protected by sliding-window rate limiting in non-development environments; `NODE_ENV=development` disables all rate limiters and the two-minute OTP resend cooldown (see `shared/config/rate-limits.ts`, `server/utils/rate-limit.ts`, and `server/middleware/public-rate-limit.ts`).

There is no persisted email or phone verified flag; identifiers are only registered or changed through OTP validation, and successful OTP authentication grants only a session.

### Customer registration

Customers can join the loyalty program after successfully verifying a product.

When a customer provides their phone number:

- Find an existing user by normalized phone number.
    
- If one exists, associate the customer with that account.
    
- Otherwise, create a new provisional user.
    
- Preserve the distinction between provisional and registered accounts.
    

Refer to `Architecture/Features.md` for the complete customer flow.

## 8. UI & Design System

Use Nuxt UI as the primary component library.

Use Lucide icons throughout the application.

Requirements:

- Prefer existing Nuxt UI components over custom implementations.
    
- Keep UI components reusable and consistent.
    
- Use the application's shared design tokens and theme configuration.
    
- Avoid introducing additional UI component libraries.
    
- Use proper loading, empty, success, and error states.
    
- Mount Nuxt's route loading indicator for client-side navigation progress and use the shared `AppPageSkeleton`/`AppFormSkeleton` components for page and embedded-form loading placeholders with localized screen-reader loading status.

- Fetch route data with `useLazyFetch`/`useLazyAsyncData` so client-side navigation renders the page shell and skeleton immediately; SSR still prefetches data before rendering, and error navigation still reaches the Nuxt error page.

- Lazy-load non-critical/heavy components (`MarkdownEditor`, `MediaPicker`, `MediaUploadForm`, `RolePermissionsEditor`, and administrative forms) with Nuxt `Lazy` imports and `<Suspense>` skeleton fallbacks. Keep layout-critical navigation/header components eagerly loaded.

- Make administrative interfaces responsive and usable.
    
- Keep business logic out of presentational components.
    
- Ensure all components support the application's supported locales and text directions.
    
- Use localization keys for all predefined UI text.
    

Use Nuxt UI's existing form and validation integrations where appropriate.

## 9. Code Quality & Formatting

Use ESLint for linting and Prettier for formatting.

Prettier conventions:

- No semicolons.
    
- Single quotes.
    
- Consistent formatting enforced automatically.
    
- No formatting exceptions without a documented reason.
    

The ESLint configuration must enforce the agreed formatting conventions so that formatting issues are caught by linting.

Do not manually ignore linting errors just to make a check pass.

## 10. Required Development Checks

Before committing any changes, all three checks must pass:

1. Lint.
    
2. Typecheck.
    
3. Production build.
    

The expected commands should be available through package scripts:

```
pnpm lint
pnpm typecheck
pnpm build
```

Inspect the existing repository scripts and package manager first. Do not assume a command exists without verifying it.

### Custom commit script

Create a custom commit script under:

`scripts/commit.ts`

Expose it through a package script:

```
pnpm commit -- "commit message"
```

The script must:

1. Validate that a commit message was supplied.
    
2. Run lint.
    
3. Run typecheck.
    
4. Run the production build.
    
5. Stop immediately if any check fails.
    
6. Only after all checks pass, execute the Git commit using the supplied message.
    
7. Return a non-zero exit code if any operation fails.
    

The script must not commit when any validation fails.

Do not automatically stage all files. The developer should explicitly stage the changes they intend to commit.

The normal development workflow is:

```
git add <files>
pnpm commit -- "Implement product management"
```

Never skip the checks to make a commit succeed.

## 11. Security & Implementation Principles

- Validate all API input on the server using Zod.
    
- Treat all client input as untrusted.
    
- Enforce permissions on the server, not just by hiding UI elements.
    
- Keep secrets and cryptographic keys out of client bundles.
    
- Use database transactions for claims, loyalty transactions, and other related operations.
    
- Use database constraints to prevent duplicate claims and other invalid states.
    
- Avoid exposing internal identifiers or sensitive implementation details unnecessarily.
    
- Keep audit and verification history intact.
    
- Prefer simple, maintainable implementations over unnecessary abstractions.
    
- Keep internal identifiers, enums, and permission keys language-independent.
    
- Never trust a locale supplied by a client without validating it against supported locales.
    

## 12. Media & Editorial Management

The platform has an editorial section called **Reviews**.

Product and review content is stored as Markdown in PostgreSQL and rendered server-side. Editors use the Nuxt UI rich editor instead of a Git-based content system. Shop item descriptions, redemption instructions, and translations are stored in PostgreSQL using dedicated translation tables; profile data (name, job title) is user-provided and is not automatically translated.

Media files are stored in Cloudflare R2 through its S3-compatible API.

The media library stores image metadata in PostgreSQL (`key`, file name, MIME type, byte size, width/height, title, alt, audit timestamps) and keeps the object itself in R2. Uploads are validated as JPEG, PNG, WebP, GIF, or AVIF images with size and dimension limits. Products, reviews, shop items, and staff profile avatars store media references; public responses resolve media URLs and alt text. Deleting media referenced by any of those entities is blocked with `409 MEDIA_IN_USE`.

For local development, a lightweight S3-compatible simulator stores objects under `.r2-simulator/`:

```bash
pnpm r2:start
pnpm r2:stop
pnpm r2:status
```

R2 configuration lives in `server/utils/env.ts` (`R2_URL`, `R2_PORT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, optional `R2_PUBLIC_URL`). Defaults point at the local simulator; production deployments supply real Cloudflare R2 credentials and bucket endpoint. Credentials and storage access remain server-side.

Requirements:

- Store editorial Markdown on translation rows and render it server-side with raw HTML disabled.
    
- Configure R2 as the media storage backend.
    
- Keep R2 credentials server-side.
    
- Store media references in product, review, shop-item, and staff-profile metadata; legacy external URL columns remain fallbacks for reviews/shop items/profile avatars.
    
- Keep editorial content separate from transactional database entities where appropriate.
    
- Ensure review content and slugs can be managed per locale.
    
- Do not duplicate editorial content between files or external storage and PostgreSQL.
    

Cloudflare R2 is the current media backend. Staging deploys the Nuxt Node server to a VPS and runs it under systemd; avoid coupling business logic to deployment tooling.

### Staging deployment

`pnpm build:stage` runs `scripts/build-stage.sh`:

1. Pulls the latest local branch with `git pull --ff-only`.
2. SSHes to the staging VPS repository (`/home/deploy/new-platform`) and runs `git pull --ff-only`, `pnpm install --frozen-lockfile`, `pnpm db:generate`, and `pnpm db:migrate` so the remote source and staging database match the repository.
3. Builds the production artifact locally (`pnpm build`), which also runs `db:create-root`.
4. Uploads `.output/` into a timestamped release directory under `/home/deploy/apps/new-platform/releases`, verifies the entrypoint, atomically switches the `current` symlink, restarts `new-platform` via systemd, and verifies the service is active.

Staging uses the remote repository's `.env` for its staging database and service environment. Secrets remain on the server and are never copied into the build artifact.

## 13. Implementation Workflow

Develop incrementally.

For each feature:

1. Understand the relevant business requirements in `Architecture/Features.md`.
    
2. Review the corresponding models in `Architecture/Data Model.md`.
    
3. Identify localization requirements for the feature.
    
4. Implement or update the database schema.
    
5. Generate and apply migrations.
    
6. Implement server-side services and API endpoints.
    
7. Implement the frontend pages and components.
    
8. Add all required UI localization keys.
    
9. Validate permissions, locale handling, and input.
    
10. Test the feature in both English and Arabic, including RTL/LTR behavior.
    
11. Run lint, typecheck, and build.
    
12. Commit using the custom commit script.
    

Do not implement large portions of the application without testing the underlying functionality.

Keep documentation updated when business rules, data models, or architectural decisions change.

**The priority is a clean, maintainable, multilingual foundation that can grow with the platform without introducing unnecessary complexity.**
