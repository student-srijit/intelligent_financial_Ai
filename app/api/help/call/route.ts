import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/services/auth-service'
import { initiateHelpCall, isTwilioConfigured } from '@/lib/services/twilio-call-service'

export const runtime = 'nodejs'

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn'] as const

type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized
  }

  return 'hi'
}

function isE164(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone)
}

export async function POST(request: NextRequest) {
  try {
    if (!isTwilioConfigured()) {
      return NextResponse.json(
        { error: 'Twilio credentials are not configured' },
        { status: 500 }
      )
    }

    const token = request.cookies.get('fina_session')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const session = await getSession(token)
    if (!session) {
      return NextResponse.json({ error: 'Session expired' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = body as {
      toPhoneNumber?: string
      language?: string
    }

    const toPhoneNumber = parsed.toPhoneNumber?.trim()
    if (!toPhoneNumber || !isE164(toPhoneNumber)) {
      return NextResponse.json(
        { error: 'toPhoneNumber must be a valid E.164 number' },
        { status: 400 }
      )
    }

    const language = toSupportedLanguage(parsed.language || 'hi')
    const call = await initiateHelpCall({
      toPhoneNumber,
      userId: session.userId,
      language,
    })

    return NextResponse.json({
      success: true,
      callSid: call.callSid,
    })
  } catch (error) {
    console.error('[help-call] failed to initiate call:', error)
    const message = error instanceof Error ? error.message : 'Failed to initiate help call'

    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
