import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { getServerEnv } from '../utils/env'
import * as schema from './schema'

export type Database = PostgresJsDatabase<typeof schema>

interface DbConnection {
  client: postgres.Sql
  db: Database
}

// Nitro re-evaluates server modules on every development reload, so a
// module-level singleton would leave the previous pool's connections open.
// Caching on globalThis lets every reload reuse one pool per process.
const dbGlobal = globalThis as typeof globalThis & {
  __newPlatformDbConnection?: DbConnection | undefined
}

function connect(): DbConnection {
  const client = postgres(getServerEnv().DATABASE_URL)

  return { client, db: drizzle(client, { schema }) }
}

export function getDb(): Database {
  if (!dbGlobal.__newPlatformDbConnection) {
    dbGlobal.__newPlatformDbConnection = connect()
  }

  return dbGlobal.__newPlatformDbConnection.db
}

export async function closeDb(): Promise<void> {
  const connection = dbGlobal.__newPlatformDbConnection

  if (!connection) {
    return
  }

  dbGlobal.__newPlatformDbConnection = undefined
  // Without a limit, end() would wait forever on a query that never finishes.
  await connection.client.end({ timeout: 5 })
}
