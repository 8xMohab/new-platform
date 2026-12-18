import { defineConfig } from 'drizzle-kit'
import { getServerEnv } from './server/utils/env'

// https://orm.drizzle.team/kit-docs/config-reference
export default defineConfig({
  schema: './server/db/schema/index.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: getServerEnv().DATABASE_URL,
  },
})
