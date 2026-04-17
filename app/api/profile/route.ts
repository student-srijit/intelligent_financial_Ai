import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/services/auth-service'
import { getUserById, updateUser } from '@/lib/db/models/user'
import type { User } from '@/lib/db/models/user'

export const runtime = 'nodejs'

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn'] as const
const TEXT_SIZES = ['small', 'medium', 'large'] as const

type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]
type TextSize = (typeof TEXT_SIZES)[number]

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().trim() as SupportedLanguage
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized
  }

  return 'hi'
}

function toTextSize(size: string): TextSize {
  const normalized = size.toLowerCase().trim() as TextSize
  if (TEXT_SIZES.includes(normalized)) {
    return normalized
  }

  return 'medium'
}

async function getAuthedUser(request: NextRequest) {
  const token = request.cookies.get('fina_session')?.value
  if (!token) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const session = await getSession(token)
  if (!session) {
    return { error: NextResponse.json({ error: 'Session expired' }, { status: 401 }) }
  }

  const user = await getUserById(session.userId)
  if (!user || !user._id) {
    return { error: NextResponse.json({ error: 'User not found' }, { status: 404 }) }
  }

  return { user, session }
}

function mapProfileResponse(user: User | null) {
  if (!user || !user._id) {
    return null
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email || '',
    phone: user.phone || '',
    preferredLanguage: user.preferredLanguage,
    emailVerified: Boolean(user.emailVerified),
    accountStatus: user.accountStatus || 'active',
    profileCompletion: user.profileCompletion || 0,
    kycVerified: Boolean(user.kyc?.verified),
    lastActive: user.lastActive,
    preferences: {
      voiceEnabled: Boolean(user.preferences?.voiceEnabled),
      autoplayAudio: Boolean(user.preferences?.autoplayAudio),
      highContrast: Boolean(user.preferences?.highContrast),
      textSize: user.preferences?.textSize || 'medium',
    },
  }
}

export async function GET(request: NextRequest) {
  try {
    const result = await getAuthedUser(request)
    if (result.error) {
      return result.error
    }

    const profile = mapProfileResponse(result.user)
    if (!profile) {
      return NextResponse.json({ error: 'Profile not available' }, { status: 404 })
    }

    return NextResponse.json({ success: true, profile })
  } catch (error) {
    console.error('[profile] get failed:', error)
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const result = await getAuthedUser(request)
    if (result.error) {
      return result.error
    }

    const body = await request.json()
    const parsed = body as {
      name?: string
      phone?: string
      preferredLanguage?: string
      preferences?: {
        voiceEnabled?: boolean
        autoplayAudio?: boolean
        highContrast?: boolean
        textSize?: string
      }
    }

    const nextName = (parsed.name || '').trim()
    if (!nextName || nextName.length < 2) {
      return NextResponse.json({ error: 'Name must be at least 2 characters' }, { status: 400 })
    }

    const updates: Partial<User> = {
      name: nextName,
      preferredLanguage: toSupportedLanguage(parsed.preferredLanguage || result.user.preferredLanguage),
      phone: (parsed.phone || '').trim() || undefined,
      preferences: {
        voiceEnabled: parsed.preferences?.voiceEnabled ?? result.user.preferences?.voiceEnabled ?? true,
        autoplayAudio: parsed.preferences?.autoplayAudio ?? result.user.preferences?.autoplayAudio ?? true,
        highContrast: parsed.preferences?.highContrast ?? result.user.preferences?.highContrast ?? false,
        textSize: toTextSize(parsed.preferences?.textSize || result.user.preferences?.textSize || 'medium'),
      },
    }

    const updated = await updateUser(result.session.userId, updates)
    const profile = mapProfileResponse(updated)
    if (!profile) {
      return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 })
    }

    return NextResponse.json({ success: true, profile })
  } catch (error) {
    console.error('[profile] update failed:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
