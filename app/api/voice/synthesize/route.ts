import { NextRequest, NextResponse } from 'next/server';
import {
  ElevenLabsPaymentRequiredError,
  synthesizeText,
} from '@/lib/services/elevenlabs-service';

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn', 'en'] as const;
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage;
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized;
  }

  return 'hi';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, language = 'hi' } = body as { text?: string; language?: string };

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const audioBuffer = await synthesizeText(text, toSupportedLanguage(language));

    // Return audio as base64
    const base64Audio = audioBuffer.toString('base64');

    return NextResponse.json({
      success: true,
      audio: `data:audio/mpeg;base64,${base64Audio}`,
      language: toSupportedLanguage(language)
    });
  } catch (error) {
    if (error instanceof ElevenLabsPaymentRequiredError) {
      return NextResponse.json(
        {
          error: 'Voice provider requires paid credits or plan',
          code: 'ELEVENLABS_PAYMENT_REQUIRED',
          fallback: 'BROWSER_TTS',
        },
        { status: 402 }
      );
    }

    console.error('[v0] Synthesis error:', error);
    return NextResponse.json(
      { error: 'Failed to synthesize speech' },
      { status: 500 }
    );
  }
}
