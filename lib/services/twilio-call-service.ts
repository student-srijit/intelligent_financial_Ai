import twilio from 'twilio'
import { generateCallAssistantResponse } from '@/lib/services/groq-service'

type SupportedLanguage = 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER

const DONE_PHRASES = [
  'i am done',
  "i'm done",
  'done',
  'thats all',
  "that's all",
  'stop',
  'end call',
  'main done hu',
  'mai done hu',
  'ho gaya',
  'bas ho gaya',
  'kaam ho gaya',
  'mudinjudhu',
  'naan mudichen',
  'pothum',
  'ayipoyindi',
  'chalu',
  'thai gyu',
  'shesh',
  'mugitu',
  'aytu',
]

const LANGUAGE_LOCALE: Record<SupportedLanguage, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  gu: 'gu-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  kn: 'kn-IN',
}

const GREETING_BY_LANGUAGE: Record<SupportedLanguage, string> = {
  hi: 'Namaste. Main VYNX voice help assistant bol raha hoon. Aap jo kaam karna chahte hain, ab boliye.',
  ta: 'Vanakkam. Naan VYNX voice help assistant pesugiren. Ungaluku thevaiyana velaiyai ippoluthu sollunga.',
  gu: 'Namaste. Hu VYNX voice help assistant chhu. Tame shu karvu chho te have bolo.',
  te: 'Namaskaram. Nenu VYNX voice help assistant. Meeru emi cheyyali anukuntunnaro ippudu cheppandi.',
  bn: 'Nomoskar. Ami VYNX voice help assistant. Apni ki korte chan, ekhon bolun.',
  kn: 'Namaskara. Nanu VYNX voice help assistant. Neevu enu maadbeku anta iddira, iga heli.',
}

const GOODBYE_BY_LANGUAGE: Record<SupportedLanguage, string> = {
  hi: 'Theek hai. Aapka kaam complete ho gaya. Main call band kar raha hoon. Dhanyavaad.',
  ta: 'Sari. Ungal velai mudinthathu. Naan ippo call-ai mudikkiren. Nandri.',
  gu: 'Barabar. Tamaru kaam purna thayu. Hu have call band karu chhu. Aabhar.',
  te: 'Sare. Mee pani ayipoyindi. Nenu ippudu call end chesthunnanu. Dhanyavadalu.',
  bn: 'Thik ache. Apnar kaj shesh. Ami ekhon call kete dichhi. Dhonnobad.',
  kn: 'Sari. Nimma kelasa mugidide. Nanu iga call mugisuttidini. Dhanyavadagalu.',
}

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0]
  if (
    normalized === 'hi' ||
    normalized === 'ta' ||
    normalized === 'gu' ||
    normalized === 'te' ||
    normalized === 'bn' ||
    normalized === 'kn'
  ) {
    return normalized
  }

  return 'hi'
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function getPublicBaseUrl(): string {
  return process.env.APP_PUBLIC_URL || process.env.APP_URL || 'http://localhost:3000'
}

function ensurePublicCallbackUrl(): void {
  try {
    const parsed = new URL(getPublicBaseUrl())
    const hostname = parsed.hostname.toLowerCase()

    if (parsed.protocol !== 'https:') {
      throw new Error('APP_PUBLIC_URL must use https protocol for Twilio callbacks')
    }

    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.local')) {
      throw new Error('APP_PUBLIC_URL must be publicly reachable (not localhost)')
    }

    return
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `${error.message}. Run "pnpm run dev:voice" for automated ngrok + Next workflow.`
      )
    }

    throw new Error('Invalid APP_PUBLIC_URL. Run "pnpm run dev:voice" for automated ngrok + Next workflow.')
  }
}

function buildGatherTwiml(message: string, language: SupportedLanguage, userId: string): string {
  const gatherAction = `${getPublicBaseUrl()}/api/help/call/respond?language=${language}&userId=${encodeURIComponent(userId)}`
  const locale = LANGUAGE_LOCALE[language]

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<Response>',
    `<Gather input="speech" speechTimeout="auto" language="${locale}" method="POST" action="${escapeXml(gatherAction)}">`,
    `<Say language="${locale}" voice="alice">${escapeXml(message)}</Say>`,
    '</Gather>',
    `<Say language="${locale}" voice="alice">${escapeXml(message)}</Say>`,
    '<Redirect method="POST">' + escapeXml(gatherAction) + '</Redirect>',
    '</Response>',
  ].join('')
}

function buildHangupTwiml(message: string, language: SupportedLanguage): string {
  const locale = LANGUAGE_LOCALE[language]

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<Response>',
    `<Say language="${locale}" voice="alice">${escapeXml(message)}</Say>`,
    '<Hangup/>',
    '</Response>',
  ].join('')
}

function isDoneIntent(message: string): boolean {
  const normalized = message.toLowerCase().trim()
  if (!normalized) {
    return false
  }

  return DONE_PHRASES.some((phrase) => normalized.includes(phrase))
}

function getTwilioClient() {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
    throw new Error('Twilio credentials are not configured')
  }

  return twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
}

export function isTwilioConfigured(): boolean {
  return Boolean(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER)
}

export async function initiateHelpCall(options: {
  toPhoneNumber: string
  userId: string
  language: string
}): Promise<{ callSid: string }> {
  if (!isTwilioConfigured()) {
    throw new Error('Twilio is not configured')
  }

  ensurePublicCallbackUrl()

  const language = toSupportedLanguage(options.language)
  const userId = options.userId || 'anonymous'
  const greeting = GREETING_BY_LANGUAGE[language]
  const twiml = buildGatherTwiml(greeting, language, userId)

  const call = await getTwilioClient().calls.create({
    from: TWILIO_PHONE_NUMBER!,
    to: options.toPhoneNumber,
    twiml,
  })

  return { callSid: call.sid }
}

export async function buildHelpCallReply(options: {
  speechResult: string
  language: string
  userId: string
}): Promise<string> {
  const language = toSupportedLanguage(options.language)
  const speech = options.speechResult.trim()

  if (!speech) {
    return buildGatherTwiml(
      'Please tell me what help you need. You can say payment, scheme, or account help.',
      language,
      options.userId
    )
  }

  if (isDoneIntent(speech)) {
    return buildHangupTwiml(GOODBYE_BY_LANGUAGE[language], language)
  }

  const aiReply = await generateCallAssistantResponse(speech, language)
  return buildGatherTwiml(aiReply, language, options.userId)
}
