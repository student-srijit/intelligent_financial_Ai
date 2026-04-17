import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedUserId } from '@/lib/services/auth-guard'

const CNN_SERVICE_URL = process.env.CNN_SERVICE_URL || 'http://127.0.0.1:8001'

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('image') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 })
    }

    const upstreamForm = new FormData()
    const buffer = await file.arrayBuffer()
    upstreamForm.append('file', new Blob([buffer], { type: file.type }), file.name || 'upload.jpg')

    const mlResponse = await fetch(`${CNN_SERVICE_URL}/predict`, {
      method: 'POST',
      body: upstreamForm,
    })

    const result = await mlResponse.json()
    if (!mlResponse.ok) {
      return NextResponse.json(
        { error: result?.detail || 'ML service rejected the image' },
        { status: mlResponse.status }
      )
    }

    return NextResponse.json({
      success: true,
      userId,
      ...result,
    })
  } catch (error) {
    console.error('[fraud] image-check error:', error)
    return NextResponse.json({ error: 'Failed to classify image' }, { status: 500 })
  }
}
