import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio } from '@/lib/services/elevenlabs-service';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const language = (formData.get('language') as string) || 'hi-IN';

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      );
    }

    const buffer = await audioFile.arrayBuffer();
    const transcription = await transcribeAudio(Buffer.from(buffer), language);

    return NextResponse.json({
      success: true,
      text: transcription.text,
      language,
      confidence: transcription.confidence
    });
  } catch (error) {
    console.error('[v0] Transcription error:', error);
    return NextResponse.json(
      { error: 'Failed to transcribe audio' },
      { status: 500 }
    );
  }
}
