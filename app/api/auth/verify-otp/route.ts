import { NextRequest, NextResponse } from 'next/server'
import { ensureUserByEmail, updateUser } from '@/lib/db/models/user'
import { createSession, verifyOtp } from '@/lib/services/auth-service'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn'] as const
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

function toSupportedLanguage(language: string | undefined): SupportedLanguage {
  if (!language) {
    return 'hi'
  }

  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized
  }

  return 'hi'
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string
      otp?: string
      name?: string
      preferredLanguage?: string
    }

    const email = body.email?.trim().toLowerCase()
    const otp = body.otp?.trim()

    if (!email || !EMAIL_REGEX.test(email) || !otp || otp.length < 4) {
      return NextResponse.json({ error: 'Valid email and OTP are required' }, { status: 400 })
    }

    const otpValid = await verifyOtp(email, otp)
    if (!otpValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 401 })
    }

    const preferredLanguage = toSupportedLanguage(body.preferredLanguage)
    const user = await ensureUserByEmail({ email, name: body.name, preferredLanguage })

    if (!user._id) {
      return NextResponse.json({ error: 'User session creation failed' }, { status: 500 })
    }

    const updatedUser = await updateUser(user._id.toString(), {
      emailVerified: true,
      preferredLanguage,
      accountStatus: 'active',
    })

    const { token, expiresAt } = await createSession(user._id.toString(), email)

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: updatedUser?.name || user.name,
        email,
        preferredLanguage,
      },
    })

    response.cookies.set('fina_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    })

    return response
  } catch (error) {
    console.error('[auth] verify otp error:', error)
    return NextResponse.json({ error: 'Failed to verify OTP' }, { status: 500 })
  }
}
