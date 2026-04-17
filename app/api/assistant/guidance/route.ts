import { NextRequest, NextResponse } from 'next/server';
import { generateAssistantResponse } from '@/lib/services/groq-service';
import { addAssistantResponse, addTranscription, createVoiceSession } from '@/lib/services/voice-session';
import { connectDB } from '@/lib/db/mongodb';

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'gu', 'te', 'bn', 'kn'] as const;
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage;
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized;
  }

  return 'hi';
}

function getFallbackSpokenMessage(language: SupportedLanguage): string {
  const messages: Record<SupportedLanguage, string> = {
    hi: 'माफ कीजिए, अभी नेटवर्क की समस्या है। कृपया दोबारा बोलिए, मैं आपकी मदद करूंगा।',
    ta: 'மன்னிக்கவும், தற்போது நெட்வொர்க் சிக்கல் உள்ளது. தயவுசெய்து மறுபடியும் சொல்லுங்கள், நான் உதவுகிறேன்.',
    gu: 'માફ કરશો, હાલમાં નેટવર્ક સમસ્યા છે. કૃપા કરીને ફરી કહો, હું મદદ કરીશ.',
    te: 'క్షమించండి, ప్రస్తుతం నెట్‌వర్క్ సమస్య ఉంది. దయచేసి మళ్లీ చెప్పండి, నేను సహాయం చేస్తాను.',
    bn: 'দুঃখিত, এখন নেটওয়ার্ক সমস্যা হচ্ছে। অনুগ্রহ করে আবার বলুন, আমি সাহায্য করব।',
    kn: 'ಕ್ಷಮಿಸಿ, ಈಗ ನೆಟ್ವರ್ಕ್ ಸಮಸ್ಯೆ ಇದೆ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ, ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
  }

  return messages[language]
}

export async function POST(request: NextRequest) {
  let normalizedLanguage: SupportedLanguage = 'hi';
  let normalizedUserId = 'anonymous';
  let context: 'general' | 'upi_transaction' | 'dbt_education' = 'general';

  try {
    await connectDB();

    const body = await request.json();
    const parsed = body as {
      userId?: string;
      userMessage?: string;
      language?: string;
      context?: 'general' | 'upi_transaction' | 'dbt_education';
    };

    const { userId, userMessage, language = 'hi' } = parsed;
    context = parsed.context || 'general';

    if (!userMessage) {
      return NextResponse.json(
        { error: 'User message is required' },
        { status: 400 }
      );
    }

    normalizedLanguage = toSupportedLanguage(language);
    normalizedUserId = userId || 'anonymous';
    const sessionData = await createVoiceSession(normalizedUserId, normalizedLanguage);
    await addTranscription(sessionData.sessionId, userMessage, 1);

    const response = await generateAssistantResponse(userMessage, {
      userId: normalizedUserId,
      language: normalizedLanguage,
      transactionContext: context === 'upi_transaction' ? { type: 'upi' } : undefined,
      messages: [],
    });

    await addAssistantResponse(sessionData.sessionId, response);

    return NextResponse.json({
      success: true,
      response,
      language: normalizedLanguage,
      context,
      sessionId: sessionData.sessionId
    });
  } catch (error) {
    console.error('[v0] Assistant error:', error);
    return NextResponse.json({
      success: false,
      response: getFallbackSpokenMessage(normalizedLanguage),
      language: normalizedLanguage,
      context,
      sessionId: null,
      fallback: true,
    });
  }
}
