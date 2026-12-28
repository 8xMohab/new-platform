import { eq } from 'drizzle-orm'
import { getDb } from '../../db'
import { users } from '../../db/schema'
import { getOptionalAuthUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getOptionalAuthUser(event)

  if (user) {
    // Logging out revokes every sealed session for this account, including
    // copied tokens and sessions on other devices.
    await getDb()
      .update(users)
      .set({ authVersion: user.authVersion + 1, updatedAt: new Date() })
      .where(eq(users.id, user.id))
  }

  await clearUserSession(event)

  return { loggedOut: true }
})
