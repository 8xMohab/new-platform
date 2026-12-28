import { getSiteState } from '../services/site-settings'
import { throwApiError } from '../utils/api-error'
import { getOptionalAuthUser } from '../utils/auth'

const exemptExactPaths = new Set([
  '/api/site/status',
  '/api/admin',
  '/api/auth',
  '/api/_auth',
  '/api/_nuxt_icon',
  '/api/notifications',
  '/api/profile',
])

const exemptPathPrefixes = [
  '/api/admin/',
  '/api/auth/',
  '/api/_auth/',
  '/api/_nuxt_icon/',
  '/api/notifications/',
  '/api/profile/',
]

function isExemptApiPath(path: string): boolean {
  return (
    exemptExactPaths.has(path) ||
    exemptPathPrefixes.some((prefix) => path.startsWith(prefix))
  )
}

function isVerificationApiPath(path: string): boolean {
  return path.startsWith('/api/verify/') || path.startsWith('/api/claims/')
}

export default defineEventHandler(async (event) => {
  const rawPath = (event.path ?? '/').split('?')[0] ?? '/'
  const path = rawPath.replace(/\/+$/, '') || '/'

  if (!path.startsWith('/api/') || isExemptApiPath(path)) {
    return
  }

  let state

  try {
    state = await getSiteState()
  } catch {
    // Match page gating: a status lookup failure must not take every public
    // API offline or hide potentially useful service errors behind a 503.
    return
  }

  if (state === 'live') {
    return
  }

  if (state === 'coming_soon' && isVerificationApiPath(path)) {
    return
  }

  const user = await getOptionalAuthUser(event)

  if (user?.staff) {
    return
  }

  if (state === 'maintenance') {
    throwApiError(503, 'SITE_MAINTENANCE')
  }

  throwApiError(503, 'SITE_COMING_SOON')
})
