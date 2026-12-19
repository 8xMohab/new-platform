import { eq } from 'drizzle-orm'
import { normalizeEmail } from '../shared/utils/auth'
import { closeDb, getDb } from '../server/db'
import { users } from '../server/db/schema'
import { getServerEnv } from '../server/utils/env'

/**
 * Ensures the deployment database has exactly one usable root account.
 *
 * The email comes from ROOT_USER_EMAIL. If a root user already exists, its
 * email is updated in place; otherwise a matching user is promoted or a new
 * root user is created.
 */
const configuredEmail = getServerEnv().ROOT_USER_EMAIL

if (!configuredEmail) {
  console.error(
    'ROOT_USER_EMAIL is required, for example: ROOT_USER_EMAIL=admin@example.com',
  )
  process.exit(1)
}

const email = normalizeEmail(configuredEmail)

if (!email.includes('@')) {
  console.error('ROOT_USER_EMAIL must be a valid email address.')
  process.exit(1)
}

const db = getDb()

try {
  const [rootUser] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.isRoot, true))
    .limit(1)

  if (rootUser) {
    if (rootUser.email !== email) {
      const [conflict] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1)

      if (conflict && conflict.id !== rootUser.id) {
        console.error(
          `Cannot set root email to ${email}: another user already uses it.`,
        )
        process.exitCode = 1
      } else {
        await db
          .update(users)
          .set({
            email,
            staff: true,
            isRoot: true,
            status: 'active',
          })
          .where(eq(users.id, rootUser.id))

        console.info(`Root user email updated: ${rootUser.email} -> ${email}`)
      }
    } else {
      await db
        .update(users)
        .set({ staff: true, isRoot: true, status: 'active' })
        .where(eq(users.id, rootUser.id))

      console.info(`Root user already exists: ${email}`)
    }
  } else {
    const [matchingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (matchingUser) {
      await db
        .update(users)
        .set({ staff: true, isRoot: true, status: 'active' })
        .where(eq(users.id, matchingUser.id))

      console.info(`Existing user promoted to root: ${email}`)
    } else {
      await db.insert(users).values({
        email,
        fullName: 'Root User',
        staff: true,
        isRoot: true,
        status: 'active',
      })

      console.info(`Root user created: ${email}`)
    }
  }
} finally {
  await closeDb()
}
