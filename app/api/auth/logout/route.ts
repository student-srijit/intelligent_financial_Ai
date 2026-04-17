import { NextRequest, NextResponse } from 'next/server'
import { destroySession } from '@/lib/services/auth-service'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('fina_session')?.value
    if (token) {
      await destroySession(token)
    }

    const response = NextResponse.json({ success: true })
    response.cookies.set('fina_session', '', { path: '/', expires: new Date(0) })
    return response
  } catch (error) {
    console.error('[auth] logout error:', error)
    return NextResponse.json({ error: 'Failed to logout' }, { status: 500 })
  }
}
