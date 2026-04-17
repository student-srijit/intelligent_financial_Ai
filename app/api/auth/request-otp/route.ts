import { NextRequest, NextResponse } from 'next/server'
import { ensureUserByEmail } from '@/lib/db/models/user'
import { createAndSendOtp, maskEmail } from '@/lib/services/auth-service'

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
      name?: string
      preferredLanguage?: string
    }

    const email = body.email?.trim().toLowerCase()
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }

    const preferredLanguage = toSupportedLanguage(body.preferredLanguage)
    const user = await ensureUserByEmail({
      email,
      name: body.name,
      preferredLanguage,
    })

    await createAndSendOtp(email, user.name)

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully',
      email: maskEmail(email),
    })
  } catch (error) {
    console.error('[auth] request otp error:', error)
    return NextResponse.json({ error: 'Failed to send OTP email' }, { status: 500 })
  }
}
