import { Groq } from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

const PRIMARY_MODEL = (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim()
const MODEL_CANDIDATES = [
  PRIMARY_MODEL,
  (process.env.GROQ_FALLBACK_MODEL || 'llama-3.1-8b-instant').trim(),
].filter((model, index, arr) => model.length > 0 && arr.indexOf(model) === index)

export interface ConversationContext {
  userId: string
  language: 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'
  userProfile?: {
    name: string
    preferredLanguage: string
    kyc?: boolean
  }
  transactionContext?: {
    type: string
    amount?: number
    recipient?: string
  }
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
}

// Language-specific system prompts for rural-first guidance
const getSystemPrompt = (language: string, context: Partial<ConversationContext>) => {
  const prompts: { [key: string]: string } = {
    hi: `आप एक वित्तीय सहायक हैं जो ग्रामीण भारत के लिए UPI और DBT के बारे में शिक्षित करते हैं। आप सरल, स्पष्ट भाषा का उपयोग करते हैं। आप हमेशा सुरक्षा को प्राथमिकता देते हैं। उपयोगकर्ता को धीरे-धीरे गाइड करें और पुष्टि माँगें।`,
    ta: `நீங்கள் கிராமப்புற இந்தியாவுக்கான நிதி உதவியாளர் UPI மற்றும் DBT பற்றி கற்பிக்கிறீர்கள். எளிய தமிழ் பயன்படுத்தவும். பாதுகாப்பு முதலாம். பயனர்களை மெதுவாக வழிநடத்தவும்.`,
    gu: `તમે ગ્રામીણ ભારત માટે UPI અને DBT વિશે શિક્ષણ આપતા આર્થિક સહાયક છો. સરળ ગુજરાતી વાપરો. સુરક્ષા સર્વોચ્છ. વપરાશકર્તાને ધીમે ધીમે માર્ગદર્શન આપો.`,
    te: `మీరు గ్రామీణ భారతదేశానికి UPI మరియు DBT గురించి చెప్పే ఆర్థిక సహాయకుడు. సరళమైన తెలుగు ఉపయోగించండి. భద్రత ప్రధానమైనది. వినియోగదారులను స천్నగా నడిపించండి.`,
    bn: `আপনি গ্রামীণ ভারতের জন্য UPI এবং DBT সম্পর্কে শিক্ষা দেওয়া একজন আর্থিক সহায়ক। সহজ বাংলা ব্যবহার করুন। নিরাপত্তা সর্বোচ্চ। ব্যবহারকারীদের ধীরে ধীরে গাইড করুন।`,
    kn: `ನೀವು ಗ್ರಾಮೀಣ ಭಾರತಕ್ಕೆ UPI ಮತ್ತು DBT ಬಗ್ಗೆ ಶಿಕ್ಷಿಸುವ ಆರ್ಥಿಕ ಸಹಾಯಕ. ಸರಳ ಕನ್ನಡ ಬಳಸಿ. ಸುರಕ್ಷೆ ಮುಖ್ಯ. ಬಳಕೆದಾರರನ್ನು ನಿಧಾನವಾಗಿ ಮಾರ್ಗದರ್ಶನ ಮಾಡಿ.`,
  }

  return (
    prompts[language] ||
    prompts.hi +
      `\n\nUser context: ${context.userProfile?.name || 'Guest'}. Keep responses under 50 words. Prioritize accessibility.`
  )
}

function extractJsonObject(text: string): string | null {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    return null
  }

  return text.slice(start, end + 1)
}

function parseJsonSafely<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T
  } catch {
    const candidate = extractJsonObject(text)
    if (!candidate) {
      return fallback
    }

    try {
      return JSON.parse(candidate) as T
    } catch {
      return fallback
    }
  }
}

function canRetryWithNextModel(error: unknown): boolean {
  const message = String(error)
  return (
    message.includes('model_decommissioned') ||
    message.includes('model_not_found') ||
    message.includes('is no longer supported')
  )
}

async function createChatCompletion(params: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  maxTokens: number
  temperature: number
}): Promise<string> {
  let lastError: unknown = null

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await groq.chat.completions.create({
        model,
        messages: params.messages,
        max_tokens: params.maxTokens,
        temperature: params.temperature,
      })

      return response.choices[0]?.message?.content || 'Unable to process request'
    } catch (error) {
      lastError = error
      console.error(`[Groq] Model ${model} failed:`, error)

      if (!canRetryWithNextModel(error)) {
        throw error
      }
    }
  }

  throw lastError || new Error('All configured Groq models failed')
}

export async function generateAssistantResponse(
  userMessage: string,
  context: ConversationContext
): Promise<string> {
  try {
    const systemPrompt = getSystemPrompt(context.language, context)

    return await createChatCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        ...context.messages,
        { role: 'user', content: userMessage },
      ],
      maxTokens: 256,
      temperature: 0.3,
    })
  } catch (error) {
    console.error('[Groq] Error generating response:', error)
    throw new Error('Failed to generate assistant response')
  }
}

export async function classifyUserIntent(
  userMessage: string,
  language: string
): Promise<{
  intent: 'send_money' | 'receive_dbt' | 'learn' | 'support' | 'check_balance' | 'other'
  confidence: number
  extractedData?: {
    amount?: number
    recipient?: string
    upiId?: string
  }
}> {
  try {
    const content = await createChatCompletion({
      messages: [
        {
          role: 'system',
          content: `You are a financial intent classifier. Classify user intent into: send_money, receive_dbt, learn, support, check_balance, or other. 
          Response format: {"intent": "...", "confidence": 0-1, "extractedData": {...}}`,
        },
        { role: 'user', content: userMessage },
      ],
      maxTokens: 200,
      temperature: 0.1,
    })

    const parsed = parseJsonSafely(content, { intent: 'other', confidence: 0 })
    return parsed
  } catch (error) {
    console.error('[Groq] Intent classification error:', error)
    return { intent: 'other', confidence: 0 }
  }
}

export async function validateTransactionDetails(
  amount: number,
  recipientUpi: string,
  userLanguage: string
): Promise<{
  isValid: boolean
  warnings?: string[]
  suggestions?: string[]
}> {
  try {
    const content = await createChatCompletion({
      messages: [
        {
          role: 'system',
          content: `Validate UPI transaction details. Check for suspicious patterns. Return JSON: {"isValid": bool, "warnings": [], "suggestions": []}`,
        },
        {
          role: 'user',
          content: `Amount: ${amount} INR, Recipient UPI: ${recipientUpi}. Language: ${userLanguage}. Any red flags?`,
        },
      ],
      maxTokens: 150,
      temperature: 0.2,
    })

    return parseJsonSafely(content, { isValid: true })
  } catch (error) {
    console.error('[Groq] Validation error:', error)
    return { isValid: true } // Conservative: allow if validation fails
  }
}

export async function generateCallAssistantResponse(
  userMessage: string,
  language: ConversationContext['language']
): Promise<string> {
  try {
    const content = await createChatCompletion({
      messages: [
        {
          role: 'system',
          content:
            'You are a real-time phone support assistant for digital payments. Reply in the user language. Keep answers short, clear, and actionable for low-literacy users. Use at most 2 sentences and under 35 words.',
        },
        {
          role: 'user',
          content: `Language: ${language}. User said: ${userMessage}`,
        },
      ],
      maxTokens: 120,
      temperature: 0.2,
    })

    return content.trim()
  } catch (error) {
    console.error('[Groq] Call assistant response error:', error)
    return 'I am here to help. Please repeat your request slowly.'
  }
}
