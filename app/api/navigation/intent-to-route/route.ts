import { NextRequest, NextResponse } from 'next/server'
import {
  AssistantContext,
  parseVoiceCommand,
} from '@/lib/services/intent-router'

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn'] as const

type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized
  }

  return 'hi'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = body as {
      userMessage?: string
      language?: string
      context?: AssistantContext
    }

    if (!parsed.userMessage) {
      return NextResponse.json({ error: 'userMessage is required' }, { status: 400 })
    }

    const language = toSupportedLanguage(parsed.language || 'hi')
    const context = parsed.context || 'general'

    const command = parseVoiceCommand(parsed.userMessage, language, context)

    return NextResponse.json({
      success: true,
      command,
    })
  } catch (error) {
    console.error('[navigation] intent route error:', error)
    return NextResponse.json({
      success: false,
      command: {
        action: 'none',
        confidence: 0,
        spokenResponse: 'Please say that again slowly.',
      },
    })
  }
}
