export type AppPage = 'home' | 'assistant' | 'dbt' | 'upi'
export type AssistantContext = 'general' | 'upi_transaction' | 'dbt_education'

export type VoiceAction =
  | 'none'
  | 'navigate'
  | 'fill_upi'
  | 'confirm_payment'
  | 'cancel_payment'
  | 'repeat_help'

export interface VoiceCommandResult {
  action: VoiceAction
  confidence: number
  targetPage?: AppPage
  payload?: {
    amount?: string
    recipientUpi?: string
  }
  spokenResponse: string
}

const PAYMENT_KEYWORDS = [
  'payment',
  'pay',
  'send money',
  'transfer',
  'upi',
  'पैसे',
  'पेमेंट',
  'भुगतान',
  'payment karna',
  'பணம்',
  'கட்டணம்',
  'పేమెంట్',
  'డబ్బు పంప',
  'ચુકવણી',
  'પેમેન્ટ',
  'টাকা পাঠ',
  'পেমেন্ট',
  'ಪಾವತಿ',
  'ಹಣ ಕಳುಹ',
]

const DBT_KEYWORDS = [
  'dbt',
  'scheme',
  'schemes',
  'yojana',
  'benefit',
  'government scheme',
  'सरकारी योजना',
  'योजना',
  'திட்ட',
  'ஸ்கீம்',
  'పథకం',
  'యోజన',
  'યોજના',
  'স্কিম',
  'যোজনা',
  'ಯೋಜನೆ',
]

const ASSISTANT_KEYWORDS = [
  'assistant',
  'help',
  'guide',
  'support',
  'सहायता',
  'मदद',
  'உதவி',
  'సహాయం',
  'મદદ',
  'সহায়তা',
  'ಸಹಾಯ',
]

const HOME_KEYWORDS = [
  'home',
  'back',
  'dashboard',
  'main page',
  'वापस',
  'होम',
  'முகப்பு',
  'హోమ్',
  'હોમ',
  'হোম',
  'ಹೋಮ್',
]

const CONFIRM_KEYWORDS = [
  'confirm',
  'yes',
  'proceed',
  'done',
  'हाँ',
  'हां',
  'कन्फर्म',
  'உறுதி',
  'ஆம்',
  'కన్ఫర్మ్',
  'అవును',
  'હા',
  'કન્ફર્મ',
  'হ্যাঁ',
  'কনফার্ম',
  'ಹೌದು',
  'ದೃಢೀಕರಿಸಿ',
]

const CANCEL_KEYWORDS = [
  'cancel',
  'stop',
  'abort',
  'no',
  'रोक',
  'कैंसल',
  'नहीं',
  'ரத்து',
  'வேண்டாம்',
  'రద్దు',
  'లేదు',
  'રદ',
  'না',
  'বন্ধ',
  'ರದ್ದು',
  'ಬೇಡ',
]

function includesAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword))
}

function normalizeMessage(message: string): string {
  return message.toLowerCase().replace(/\s+/g, ' ').trim()
}

function extractAmount(normalized: string): string | undefined {
  const amountMatch = normalized.match(/\b(\d{1,6}(?:\.\d{1,2})?)\b/)
  return amountMatch?.[1]
}

function extractUpi(normalized: string): string | undefined {
  const upiMatch = normalized.match(/([a-z0-9._-]{2,}@[a-z]{2,})/i)
  return upiMatch?.[1]
}

function getLanguageMessage(language: string, action: VoiceAction): string {
  const lang = language.toLowerCase().split('-')[0]

  const messages: Record<string, Partial<Record<VoiceAction, string>>> = {
    hi: {
      navigate: 'ठीक है, मैं आपको सही स्क्रीन पर ले जा रहा हूं।',
      fill_upi: 'ठीक है, मैंने भुगतान विवरण समझ लिया है। कृपया जांचकर आगे बढ़ें।',
      confirm_payment: 'ठीक है, मैं भुगतान पुष्टि चरण पर आगे बढ़ता हूं।',
      cancel_payment: 'ठीक है, मैंने भुगतान प्रक्रिया रोक दी है।',
      repeat_help: 'आप कह सकते हैं: मुझे पेमेंट करना है, योजनाएं दिखाओ, या होम पर वापस।',
      none: 'मैंने पूरी तरह नहीं समझा। कृपया धीरे से दोबारा बोलें।',
    },
    ta: {
      navigate: 'சரி, உங்களை தேவையான திரைக்கு அழைத்துச் செல்கிறேன்.',
      fill_upi: 'சரி, கட்டண விவரங்கள் கிடைத்தது. சரிபார்த்து தொடருங்கள்.',
      confirm_payment: 'சரி, கட்டண உறுதிப்படுத்தலுக்கு செல்கிறேன்.',
      cancel_payment: 'சரி, கட்டண செயல்முறை நிறுத்தப்பட்டது.',
      repeat_help: 'நீங்கள் இப்படி சொல்லலாம்: பணம் அனுப்ப வேண்டும், திட்டங்கள் காண்பி, முகப்புக்கு போ.',
      none: 'பூரணமாக புரியவில்லை. தயவுசெய்து மீண்டும் மெதுவாக சொல்லுங்கள்.',
    },
    te: {
      navigate: 'సరే, మీను అవసరమైన స్క్రీన్‌కు తీసుకెళ్తున్నాను.',
      fill_upi: 'సరే, చెల్లింపు వివరాలు అందాయి. చెక్ చేసి కొనసాగండి.',
      confirm_payment: 'సరే, చెల్లింపు నిర్ధారణ దశకు వెళ్తున్నాను.',
      cancel_payment: 'సరే, చెల్లింపు ప్రక్రియను ఆపేశాను.',
      repeat_help: 'మీరు ఇలా చెప్పవచ్చు: నాకు పేమెంట్ చేయాలి, పథకాలు చూపించు, హోమ్‌కు వెళ్ళు.',
      none: 'నాకు పూర్తిగా అర్థం కాలేదు. దయచేసి మళ్లీ నెమ్మదిగా చెప్పండి.',
    },
    gu: {
      navigate: 'બરાબર, હું તમને જરૂરી સ્ક્રીન પર લઈ જાઉં છું.',
      fill_upi: 'બરાબર, પેમેન્ટ વિગતો મળી ગઈ. ચકાસીને આગળ વધો.',
      confirm_payment: 'બરાબર, હું પેમેન્ટ કન્ફર્મેશન સ્ટેપ પર જાઉં છું.',
      cancel_payment: 'બરાબર, મેં પેમેન્ટ પ્રક્રિયા બંધ કરી.',
      repeat_help: 'તમે કહી શકો: મને પેમેન્ટ કરવું છે, યોજનાઓ બતાવો, હોમ પર જાઓ.',
      none: 'મને પૂરું સમજાયું નથી. કૃપા કરીને ધીમેથી ફરી કહો.',
    },
    bn: {
      navigate: 'ঠিক আছে, আপনাকে দরকারি স্ক্রিনে নিয়ে যাচ্ছি।',
      fill_upi: 'ঠিক আছে, পেমেন্টের তথ্য পেয়েছি। দেখে এগোন।',
      confirm_payment: 'ঠিক আছে, পেমেন্ট কনফার্ম ধাপে যাচ্ছি।',
      cancel_payment: 'ঠিক আছে, পেমেন্ট প্রক্রিয়া বন্ধ করেছি।',
      repeat_help: 'আপনি বলতে পারেন: আমার পেমেন্ট করতে হবে, স্কিম দেখাও, হোমে যাও।',
      none: 'আমি পুরোটা বুঝতে পারিনি। অনুগ্রহ করে ধীরে আবার বলুন।',
    },
    kn: {
      navigate: 'ಸರಿ, ನಿಮಗೆ ಬೇಕಾದ ಪರದೆಗೆ ಕರೆದೊಯ್ಯುತ್ತೇನೆ.',
      fill_upi: 'ಸರಿ, ಪಾವತಿ ವಿವರಗಳು ಸಿಕ್ಕಿವೆ. ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಯಿರಿ.',
      confirm_payment: 'ಸರಿ, ಪಾವತಿ ದೃಢೀಕರಣ ಹಂತಕ್ಕೆ ಸಾಗುತ್ತೇನೆ.',
      cancel_payment: 'ಸರಿ, ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯನ್ನು ನಿಲ್ಲಿಸಿದ್ದೇನೆ.',
      repeat_help: 'ನೀವು ಹೀಗೆ ಹೇಳಬಹುದು: ನನಗೆ ಪಾವತಿ ಮಾಡಬೇಕು, ಯೋಜನೆಗಳನ್ನು ತೋರಿಸು, ಹೋಮ್‌ಗೆ ಹೋಗು.',
      none: 'ನನಗೆ ಸಂಪೂರ್ಣ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ನಿಧಾನವಾಗಿ ಹೇಳಿ.',
    },
  }

  return messages[lang]?.[action] || messages.hi[action] || messages.hi.none || 'Please say that again slowly.'
}

export function parseVoiceCommand(
  message: string,
  language: string,
  context: AssistantContext = 'general'
): VoiceCommandResult {
  const normalized = normalizeMessage(message)
  const amount = extractAmount(normalized)
  const recipientUpi = extractUpi(normalized)

  if (includesAny(normalized, ASSISTANT_KEYWORDS) && normalized.includes('repeat')) {
    return {
      action: 'repeat_help',
      confidence: 0.8,
      spokenResponse: getLanguageMessage(language, 'repeat_help'),
    }
  }

  if (context === 'upi_transaction') {
    if (includesAny(normalized, CONFIRM_KEYWORDS)) {
      return {
        action: 'confirm_payment',
        confidence: 0.9,
        spokenResponse: getLanguageMessage(language, 'confirm_payment'),
      }
    }

    if (includesAny(normalized, CANCEL_KEYWORDS)) {
      return {
        action: 'cancel_payment',
        confidence: 0.9,
        spokenResponse: getLanguageMessage(language, 'cancel_payment'),
      }
    }

    if (includesAny(normalized, PAYMENT_KEYWORDS) || amount || recipientUpi) {
      if (amount || recipientUpi) {
        return {
          action: 'fill_upi',
          confidence: 0.88,
          targetPage: 'upi',
          payload: {
            amount,
            recipientUpi,
          },
          spokenResponse: getLanguageMessage(language, 'fill_upi'),
        }
      }
    }
  }

  if (includesAny(normalized, PAYMENT_KEYWORDS)) {
    return {
      action: 'navigate',
      confidence: 0.92,
      targetPage: 'upi',
      payload: {
        amount,
        recipientUpi,
      },
      spokenResponse: getLanguageMessage(language, 'navigate'),
    }
  }

  if (includesAny(normalized, DBT_KEYWORDS)) {
    return {
      action: 'navigate',
      confidence: 0.9,
      targetPage: 'dbt',
      spokenResponse: getLanguageMessage(language, 'navigate'),
    }
  }

  if (includesAny(normalized, ASSISTANT_KEYWORDS)) {
    return {
      action: 'navigate',
      confidence: 0.82,
      targetPage: 'assistant',
      spokenResponse: getLanguageMessage(language, 'navigate'),
    }
  }

  if (includesAny(normalized, HOME_KEYWORDS)) {
    return {
      action: 'navigate',
      confidence: 0.82,
      targetPage: 'home',
      spokenResponse: getLanguageMessage(language, 'navigate'),
    }
  }

  return {
    action: 'none',
    confidence: 0.3,
    spokenResponse: getLanguageMessage(language, 'none'),
  }
}
