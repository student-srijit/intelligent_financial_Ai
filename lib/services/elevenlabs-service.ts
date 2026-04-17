import axios from 'axios'

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY
const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1'
const ELEVENLABS_SHARED_VOICE_ID = process.env.ELEVENLABS_VOICE_ID

type SupportedLanguage = 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn' | 'en'

interface ElevenLabsVoice {
  voice_id: string
  name?: string
  labels?: Record<string, string>
}

let cachedAccountVoiceId: string | null = null

const ELEVENLABS_MODEL_CANDIDATES = [
  process.env.ELEVENLABS_MODEL,
  'eleven_flash_v2_5',
  'eleven_turbo_v2_5',
  'eleven_multilingual_v2',
].filter((model): model is string => Boolean(model && model.trim()))

export class ElevenLabsPaymentRequiredError extends Error {
  constructor(message: string = 'ElevenLabs payment required for text-to-speech') {
    super(message)
    this.name = 'ElevenLabsPaymentRequiredError'
  }
}

const LANGUAGE_ENV_KEYS: Record<SupportedLanguage, string | undefined> = {
  hi: process.env.ELEVENLABS_VOICE_ID_HI,
  ta: process.env.ELEVENLABS_VOICE_ID_TA,
  gu: process.env.ELEVENLABS_VOICE_ID_GU,
  te: process.env.ELEVENLABS_VOICE_ID_TE,
  bn: process.env.ELEVENLABS_VOICE_ID_BN,
  kn: process.env.ELEVENLABS_VOICE_ID_KN,
  en: process.env.ELEVENLABS_VOICE_ID_EN,
}

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0]
  if (
    normalized === 'hi' ||
    normalized === 'ta' ||
    normalized === 'gu' ||
    normalized === 'te' ||
    normalized === 'bn' ||
    normalized === 'kn' ||
    normalized === 'en'
  ) {
    return normalized
  }

  return 'en'
}

function sanitizeVoiceId(voiceId?: string): string | null {
  if (!voiceId) {
    return null
  }

  const trimmed = voiceId.trim()
  if (!trimmed || trimmed.startsWith('default_') || trimmed.includes('your_')) {
    return null
  }

  return trimmed
}

function isVoiceNotFoundError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false
  }

  if (error.response?.status !== 404) {
    return false
  }

  const responseData = error.response?.data
  let message = ''

  if (typeof responseData === 'string') {
    message = responseData
  } else if (responseData instanceof Buffer) {
    message = responseData.toString('utf-8')
  } else if (responseData && typeof responseData === 'object') {
    message = JSON.stringify(responseData)
  }

  return message.includes('voice_not_found') || message.includes('not_found')
}

function readErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return ''
  }

  const responseData = error.response?.data
  if (typeof responseData === 'string') {
    return responseData
  }

  if (responseData instanceof Buffer) {
    return responseData.toString('utf-8')
  }

  if (responseData && typeof responseData === 'object') {
    return JSON.stringify(responseData)
  }

  return ''
}

function isPaymentRequiredError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false
  }

  const status = error.response?.status
  if (status === 402) {
    return true
  }

  const message = readErrorMessage(error).toLowerCase()
  return (
    message.includes('payment_required') ||
    message.includes('paid_feature') ||
    message.includes('insufficient')
  )
}

async function fetchAccountVoices(): Promise<ElevenLabsVoice[]> {
  if (!ELEVENLABS_API_KEY) {
    return []
  }

  const response = await axios.get(`${ELEVENLABS_API_URL}/voices`, {
    headers: {
      'xi-api-key': ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
    },
  })

  const voices = (response.data?.voices || []) as ElevenLabsVoice[]
  return voices
}

async function getAccountVoiceId(language: SupportedLanguage): Promise<string | null> {
  if (cachedAccountVoiceId) {
    return cachedAccountVoiceId
  }

  const voices = await fetchAccountVoices()
  if (!voices.length) {
    return null
  }

  const languageMatch = voices.find((voice) => {
    const locale = `${voice.labels?.locale || ''}`.toLowerCase()
    const gender = `${voice.labels?.gender || ''}`.toLowerCase()
    const name = `${voice.name || ''}`.toLowerCase()
    const target = language.toLowerCase()

    return locale.includes(target) || name.includes(target) || gender.includes(target)
  })

  const selected = languageMatch?.voice_id || voices[0].voice_id
  cachedAccountVoiceId = selected
  return selected
}

async function resolveVoiceId(language: SupportedLanguage): Promise<string | null> {
  const sharedVoice = sanitizeVoiceId(ELEVENLABS_SHARED_VOICE_ID)
  if (sharedVoice) {
    return sharedVoice
  }

  const languageVoice = sanitizeVoiceId(LANGUAGE_ENV_KEYS[language])
  if (languageVoice) {
    return languageVoice
  }

  const englishVoice = sanitizeVoiceId(LANGUAGE_ENV_KEYS.en)
  if (englishVoice) {
    return englishVoice
  }

  return getAccountVoiceId(language)
}

async function synthesizeWithVoiceId(text: string, voiceId: string, modelId: string): Promise<Buffer> {
  const url = `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`

  const response = await axios.post(
    url,
    {
      text,
      model_id: modelId,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    },
    {
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      responseType: 'arraybuffer',
    }
  )

  return Buffer.from(response.data)
}

async function synthesizeWithModelFallback(text: string, voiceId: string): Promise<Buffer> {
  let lastError: unknown = null
  let paymentRequiredFailures = 0

  for (const modelId of ELEVENLABS_MODEL_CANDIDATES) {
    try {
      return await synthesizeWithVoiceId(text, voiceId, modelId)
    } catch (error) {
      lastError = error

      if (isPaymentRequiredError(error)) {
        paymentRequiredFailures += 1
        continue
      }

      throw error
    }
  }

  if (paymentRequiredFailures > 0 && paymentRequiredFailures === ELEVENLABS_MODEL_CANDIDATES.length) {
    throw new ElevenLabsPaymentRequiredError()
  }

  throw lastError instanceof Error ? lastError : new Error('Failed to synthesize audio')
}

async function getVoiceId(language: SupportedLanguage): Promise<string> {
  const voiceId = await resolveVoiceId(language)
  if (!voiceId) {
    throw new Error('No valid ElevenLabs voice found. Set ELEVENLABS_VOICE_ID or configure account voices.')
  }

  return voiceId
}

export async function synthesizeText(
  text: string,
  language: SupportedLanguage = 'hi',
  speed: number = 0.9
): Promise<Buffer> {
  try {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not set')
    }

    const normalizedLanguage = toSupportedLanguage(language)
    const configuredVoiceId = await getVoiceId(normalizedLanguage)

    try {
      return await synthesizeWithModelFallback(text, configuredVoiceId)
    } catch (error) {
      if (!isVoiceNotFoundError(error)) {
        throw error
      }

      console.warn('[ElevenLabs] Configured voice not found. Fetching a valid account voice and retrying...')
      cachedAccountVoiceId = null
      const fallbackVoiceId = await getAccountVoiceId(normalizedLanguage)

      if (!fallbackVoiceId) {
        throw error
      }

      return await synthesizeWithModelFallback(text, fallbackVoiceId)
    }
  } catch (error) {
    if (isPaymentRequiredError(error) || error instanceof ElevenLabsPaymentRequiredError) {
      console.error('[ElevenLabs] Synthesis blocked by plan/credits:', readErrorMessage(error))
      throw new ElevenLabsPaymentRequiredError('ElevenLabs TTS blocked by plan or credits')
    }

    console.error('[ElevenLabs] Synthesis error:', error)
    throw new Error('Failed to synthesize audio')
  }
}

export async function synthesizeTextStream(
  text: string,
  language: SupportedLanguage = 'hi'
): Promise<ReadableStream<Uint8Array>> {
  try {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not set')
    }

    const voiceId = await getVoiceId(toSupportedLanguage(language))
    const url = `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}/stream`

    // For Node.js fetch, we need to handle streaming differently
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    return response.body as ReadableStream<Uint8Array>
  } catch (error) {
    console.error('[ElevenLabs] Stream synthesis error:', error)
    throw new Error('Failed to synthesize audio stream')
  }
}

export async function detectLanguageFromAudio(audioBuffer: Buffer): Promise<string> {
  try {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not set')
    }

    // Using Groq for language detection might be better
    // This is a placeholder for potential language detection
    console.log('[ElevenLabs] Language detection - using Groq for better accuracy')
    return 'hi' // Default to Hindi
  } catch (error) {
    console.error('[ElevenLabs] Language detection error:', error)
    return 'hi'
  }
}

export interface VoiceConversionRequest {
  audioBuffer: Buffer
  targetLanguage: 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'
  preserveEmotion?: boolean
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  languageCode: string = 'hi-IN'
): Promise<{ text: string; confidence: number }> {
  try {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not set')
    }

    const formData = new FormData()
    formData.append('file', new Blob([audioBuffer], { type: 'audio/webm' }), 'audio.webm')
    formData.append('model_id', 'scribe_v1')
    formData.append('language_code', toSupportedLanguage(languageCode))

    const response = await fetch(`${ELEVENLABS_API_URL}/speech-to-text`, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`ElevenLabs transcription error: ${response.status}`)
    }

    const data = (await response.json()) as { text?: string; confidence?: number }
    return {
      text: data.text || '',
      confidence: data.confidence ?? 0.9,
    }
  } catch (error) {
    console.error('[ElevenLabs] Transcription error:', error)
    throw new Error('Failed to transcribe audio')
  }
}

export async function convertAudioLanguage(
  request: VoiceConversionRequest
): Promise<Buffer> {
  try {
    // Note: ElevenLabs doesn't have direct language conversion
    // This would require: Speech-to-Text -> Translation -> Text-to-Speech
    console.log('[ElevenLabs] Language conversion requires multi-step processing')

    // For now, we'd need to integrate with:
    // 1. Google Cloud Speech-to-Text for transcription
    // 2. Translation API
    // 3. ElevenLabs TTS for target language
    throw new Error('Language conversion requires multi-service orchestration')
  } catch (error) {
    console.error('[ElevenLabs] Conversion error:', error)
    throw error
  }
}

export async function getAvailableVoices(language: string): Promise<string[]> {
  const normalizedLanguage = toSupportedLanguage(language)
  const voices = await fetchAccountVoices()
  if (voices.length > 0) {
    return voices.map((voice) => voice.voice_id)
  }

  const voiceId = await getVoiceId(normalizedLanguage)
  return [voiceId]
}
