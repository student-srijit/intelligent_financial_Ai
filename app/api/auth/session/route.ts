import { NextRequest, NextResponse } from 'next/server'
import { getUserById } from '@/lib/db/models/user'
import { destroySession, getSession } from '@/lib/services/auth-service'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('fina_session')?.value
    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    const session = await getSession(token)
    if (!session) {
      const response = NextResponse.json({ authenticated: false }, { status: 401 })
      response.cookies.set('fina_session', '', { path: '/', expires: new Date(0) })
      return response
    }

    const user = await getUserById(session.userId)
    if (!user || !user._id) {
      await destroySession(token)
      const response = NextResponse.json({ authenticated: false }, { status: 401 })
      response.cookies.set('fina_session', '', { path: '/', expires: new Date(0) })
      return response
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
      },
    })
  } catch (error) {
    console.error('[auth] session error:', error)
    return NextResponse.json({ authenticated: false }, { status: 500 })
  }
}
