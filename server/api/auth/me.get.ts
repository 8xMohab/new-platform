export default defineEventHandler(async (event) => {
  const user = await getOptionalAuthUser(event)

  if (!user) {
    return { user: null }
  }

  const session = await getUserSession(event)

  if (JSON.stringify(session.user) !== JSON.stringify(user)) {
    await setUserSession(event, { user })
  }

  return { user }
})
