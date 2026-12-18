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

Schema definitions live in `server/db/schema/`. `server/db/schema/index.ts` is the single entry point shared by Drizzle Kit and the server client, so export every schema module from it. The initial schema and migration define the full data model documented in `Architecture/Data Model.md` (roles and permissions, users, catalog, production, verification, claims, invalidations, reviews, notifications, loyalty shop, and loyalty ledger). The centralized permission registry lives in `shared/permissions.ts`.

```bash
pnpm db:generate # generate a migration from schema changes
pnpm db:migrate  # apply pending migrations to DATABASE_URL
pnpm db:studio   # open Drizzle Studio at https://local.drizzle.studio
```

After changing a schema file, run `pnpm db:generate`, review the generated SQL in `server/db/migrations/`, then run `pnpm db:migrate`. Generated migrations are committed with the schema changes that produced them.

## Authentication

Authentication uses OTP codes with sealed cookie sessions through `nuxt-auth-utils`. Staff sign in with their email address; customers sign in with a Saudi mobile number. Accounts are not self-registered: staff accounts are created by administrators, and customer accounts are created through the product-claim flow.

For local development, OTP delivery is a placeholder. The code is printed in the development server logs and is never returned by the API. The login page is available at `/login`; there is no `/register` route.

Set `NUXT_APP_SECRET` in `.env` to a random value of at least 32 characters to keep sessions valid across restarts. Nuxt generates a development secret automatically when it is unset.

Create or refresh the local root test account:

```bash
pnpm db:create-root                 # root@example.com
pnpm db:create-root -- you@example.com
```

The root account is a staff user with root privileges. It is not seeded by a migration.

## Demo products

The administrative product pages are not built yet, so a local script fills the catalogue with demo data for reviewing the public pages:

```bash
pnpm db:seed:demo-products             # create or refresh 4 categories and 18 products
pnpm db:seed:demo-products -- --clean  # remove the demo data again
```

It requires the root account and is safe to re-run. Two of the demo products have no Arabic translation, which shows how pages fall back to English.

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

- `Architecture/Initialization.md`: infrastructure and implementation guidelines
- `Architecture/Features.md`: functional and business requirements
- `Architecture/Data Model.md`: authoritative database model
- `shared/config/locales.ts`: supported locales, default locale, and fallback locale
- `localization/`: predefined English and Arabic UI messages
- `server/utils/env.ts`: centralized server environment validation
- `server/db/index.ts`: lazy PostgreSQL connection and Drizzle client
- `server/db/schema/`: Drizzle schema definitions, loaded through `index.ts`
- `server/db/migrations/`: migrations generated by Drizzle Kit
- `drizzle.config.ts`: Drizzle Kit configuration
