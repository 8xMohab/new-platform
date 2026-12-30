# New Platform

Nuxt foundation for a counterfeit-protection, product-verification, and customer-loyalty platform.

## Stack

- Nuxt 4, Vue, and TypeScript
- Nuxt UI, Tailwind CSS, and Lucide icons
- Nuxt i18n with English (`en`) and Arabic (`ar`)
- Zod for server environment validation
- PostgreSQL with Drizzle ORM, using Drizzle Kit for migrations
- ESLint and Prettier for code quality

## Requirements

- Node.js 22
- pnpm 10

## Setup

Install dependencies:

```bash
pnpm install
```

Create the local environment file:

```bash
cp .env.example .env
```

Update `DATABASE_URL` in `.env` for your local PostgreSQL instance. The example contains safe local-development values only. Environment variables are validated when the Nitro server starts.

Never commit `.env` or real credentials. Add future server environment variables to `server/utils/env.ts` and safe examples to `.env.example`.

Set `PUBLIC_SITE_URL` to the customer-facing origin (optionally with a base path) when printer QR exports are generated from a different host, such as localhost. When it is unset, exports use the origin of the incoming request.

## Database

The server connects to PostgreSQL through Drizzle ORM using the `postgres` driver. Connection management lives in `server/db/index.ts`: the pool is created lazily on the first query, so importing the module never opens a connection.

Schema definitions live in `server/db/schema/`. `server/db/schema/index.ts` is the single entry point shared by Drizzle Kit and the server client, so export every schema module from it. The schema and migrations implement the data model documented in `FEATURE_MAP.md` (roles and permissions, users, catalog, production, verification, claims, invalidations, reviews, notifications, loyalty shop, and loyalty ledger). The centralized permission registry lives in `shared/permissions.ts`.

```bash
pnpm db:generate # generate a migration from schema changes
pnpm db:migrate  # apply pending migrations to DATABASE_URL
pnpm db:studio   # open Drizzle Studio at https://local.drizzle.studio
```

After changing a schema file, run `pnpm db:generate`, review the generated SQL in `server/db/migrations/`, then run `pnpm db:migrate`. Generated migrations are committed with the schema changes that produced them.

## Authentication

Authentication uses OTP codes with sealed cookie sessions through `nuxt-auth-utils`. Staff sign in with their email address; customers sign in with a Saudi mobile number. Accounts are not self-registered: staff accounts are created by administrators, and customer accounts are created through the product-claim flow. Sessions expire after seven days. Logging out revokes all sessions for the account on every device; changing a login identifier also revokes older sessions and outstanding login OTPs.

## Media storage

Product and review images are stored in Cloudflare R2 (S3-compatible). Local development uses the bundled simulator:

```bash
pnpm r2:start  # start the local R2 simulator on R2_URL:R2_PORT
pnpm r2:status # check whether it is running
pnpm r2:stop   # stop it
```

Configure `R2_URL`, `R2_PORT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and optionally `R2_PUBLIC_URL` in `.env`. Defaults point at the local simulator (`http://localhost:8787/verify-reward-media`). Manage uploads, alt text, titles, sizes, and references from `/admin/media`; product and review editors use the media picker.

## Email and OTP delivery

Development logs OTP codes to the server console and does not send email. Non-development builds send OTP codes through SMTP:

```bash
SMTP_HOST=mail.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM="Verify & Reward <no-reply@example.com>"
```

`SMTP_USER` and `SMTP_PASSWORD` must be set together. `SMTP_SECURE` defaults to `true` when the port is 465 and `false` otherwise.

OTP emails go to the email address used for staff sign-in. Customer phone logins and product claims have no email address, so their OTPs are delivered to `ROOT_USER_EMAIL` instead. The email is localized to the active English or Arabic locale. If SMTP delivery fails, the API returns `503 AUTH_OTP_DELIVERY_FAILED` and does not store the challenge.

Generate the mail DNS records and a new DKIM key:

```bash
pnpm mail:dns
```

Every run generates a new 2048-bit DKIM key pair and prints the SPF, DKIM, and DMARC TXT records. Configure the DNS values in `.env`:

```bash
MAIL_DOMAIN=example.com          # required
MAIL_HOST=mail.example.com       # optional; adds a:<host> to SPF
DKIM_SELECTOR=mail               # optional; defaults to mail
DKIM_PRIVATE_KEY_PATH=secrets/dkim/mail.private.pem  # default shown
DMARC_RUA=dmarc@example.com      # optional
DMARC_POLICY=none                # none, quarantine, or reject
```

The private key is written with mode `600` under the git-ignored `secrets/` directory and replaces the previous key on every run, so update the DKIM TXT record in DNS after each run. Set `DKIM_PRIVATE_KEY_PATH` and `MAIL_DOMAIN` for the app to sign outgoing email with DKIM; otherwise the provided mail server can sign with the generated key.

For local development, OTP delivery is a placeholder. The code is printed in the development server logs and is never returned by the API. The login page is available at `/login`; there is no `/register` route.

Set `NUXT_APP_SECRET` in `.env` to a random value of at least 32 characters to keep sessions valid across restarts. It is required outside development; Nuxt generates a development secret automatically when it is unset in development.

Create or refresh the root account:

```bash
pnpm db:create-root
```

`ROOT_USER_EMAIL` is required and comes from the environment (`.env` locally). If a root user already exists, the script updates that user's email in place; otherwise it promotes a matching user or creates a new root user. `pnpm build` runs the script after the Nuxt build, so deployments always have a root account.

The root account is a staff user with root privileges. It is not seeded by a migration.

## In-app documentation

Staff can open `/admin/docs` after signing in to read the admin and developer handbook. Documentation has its own Documentation sidebar category and includes localized guides for verification and codes, claims and invalidations, loyalty shop and inventory, bulk operations, catalogue and content, users/roles/security, and a developer guide. Content is kept in `localization/en.json` and `localization/ar.json` under `docs`, with route metadata in `shared/config/docs.ts`.

## Product content

Product and review content is stored as Markdown in PostgreSQL on translation rows; there is no filesystem content collection.

- Administrators with `products_update` edit detailed product content on the product management page.
- The same staff can edit the detailed content inline from the public product page using the pin control next to the content section.
- Product metadata (name, slug, short description) is edited only on the product management page.
- Markdown is rendered server-side with raw HTML disabled.
- There is no Nuxt Studio or `NUXT_STUDIO_*` environment configuration.

## Demo products

A local script fills the catalogue with demo data for reviewing the public pages:

```bash
pnpm db:seed:demo-products             # create or refresh 4 categories and 18 products
pnpm db:seed:demo-products -- --clean  # remove the demo data again
```

It requires the root account and is safe to re-run. Two of the demo products have no Arabic translation, which shows how pages fall back to English.

The presentation seed loads the 15 bilingual products from `presentation/seeding-products.json`, uploads their source images to R2, generates three published reviews with cover images, and creates three loyalty shop rewards. Generated coupon images come from `presentation/seed-assets/`; the physical toner reward reuses its catalogue product image:

```bash
pnpm db:seed:presentation
```

Run it on a clean database after `pnpm db:migrate` and `pnpm db:create-root`.

## Development

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for English or [http://localhost:3000/ar](http://localhost:3000/ar) for Arabic. Locale switching updates the route and document direction automatically.

## Quality checks

Run the required checks before committing:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Formatting commands are also available:

```bash
pnpm format:check
pnpm format
```

## Commits

Stage only the files you intend to commit, then use the custom commit command:

```bash
git add <files>
pnpm commit -- "Describe the change"
```

The command runs lint, typecheck, and the production build in sequence. It stops on the first failure and never stages files automatically.

## Project conventions

- `FEATURE_MAP.md`: authoritative feature map, business logic, data rules, and UI feature standard
- `AGENTS.md`: coding-agent workflow and repository rules
- `shared/config/locales.ts`: supported locales, default locale, and fallback locale
- `localization/`: predefined English and Arabic UI messages
- `server/utils/env.ts`: centralized server environment validation
- `server/db/index.ts`: lazy PostgreSQL connection and Drizzle client
- `server/db/schema/`: Drizzle schema definitions, loaded through `index.ts`
- `server/db/migrations/`: migrations generated by Drizzle Kit
- `drizzle.config.ts`: Drizzle Kit configuration
