import { NextRequest } from 'next/server'
import { getSession } from './auth-service'

export async function getAuthenticatedUserId(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get('fina_session')?.value
  if (!token) {
    return null
  }

  const session = await getSession(token)
  return session?.userId || null
}
