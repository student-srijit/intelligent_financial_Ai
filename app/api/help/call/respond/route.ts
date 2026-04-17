import { NextRequest, NextResponse } from 'next/server'
import { buildHelpCallReply } from '@/lib/services/twilio-call-service'

export const runtime = 'nodejs'

function xmlResponse(body: string): NextResponse {
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    const language = request.nextUrl.searchParams.get('language') || 'hi'
    const userId = request.nextUrl.searchParams.get('userId') || 'anonymous'

    const formData = await request.formData()
    const speechResult = `${formData.get('SpeechResult') || ''}`

    const twiml = await buildHelpCallReply({
      speechResult,
      language,
      userId,
    })

    return xmlResponse(twiml)
  } catch (error) {
    console.error('[help-call] twiml response error:', error)

    return xmlResponse(
      '<?xml version="1.0" encoding="UTF-8"?><Response><Say>Sorry, I could not process that. Please try again.</Say><Hangup/></Response>'
    )
  }
}
