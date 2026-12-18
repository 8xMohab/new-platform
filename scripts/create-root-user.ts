import { eq } from 'drizzle-orm'
import { normalizeEmail } from '../shared/utils/auth'
import { closeDb, getDb } from '../server/db'
import { users } from '../server/db/schema'

const email = normalizeEmail(process.argv[2] ?? 'root@example.com')

if (!email.includes('@')) {
  console.error(
    'Provide a valid email address, for example: pnpm db:create-root -- root@example.com',
  )
  process.exit(1)
}

const db = getDb()

try {
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  if (existing) {
    await db
      .update(users)
      .set({
        staff: true,
        isRoot: true,
        status: 'active',
      })
      .where(eq(users.id, existing.id))

    console.info(`Root user updated: ${email}`)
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
} finally {
  await closeDb()
}
