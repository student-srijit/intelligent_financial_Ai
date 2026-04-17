import { ObjectId } from 'mongodb'
import { connectDB } from '../db/mongodb'

export interface VoiceSession {
  _id?: ObjectId
  sessionId: string
  userId: string
  language: 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'
  startTime: Date
  endTime?: Date
  duration?: number // in seconds
  status: 'active' | 'completed' | 'error'
  transcriptions: Array<{
    timestamp: Date
    text: string
    audioUrl?: string
    confidence: number
  }>
  responses: Array<{
    timestamp: Date
    assistantText: string
    audioUrl?: string
  }>
  intent?: string
  result?: 'successful' | 'abandoned' | 'error'
  errorMessage?: string
  metadata?: {
    deviceId?: string
    ipAddress?: string
  }
}

export async function createVoiceSession(
  userId: string,
  language: 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'
): Promise<VoiceSession> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  const session: VoiceSession = {
    sessionId: `VOICE_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    userId,
    language,
    startTime: new Date(),
    status: 'active',
    transcriptions: [],
    responses: [],
  }

  const result = await collection.insertOne(session)
  return { ...session, _id: result.insertedId }
}

export async function updateVoiceSession(
  sessionId: string,
  updates: Partial<VoiceSession>
): Promise<VoiceSession | null> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  const result = await collection.findOneAndUpdate(
    { sessionId },
    { $set: updates },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function addTranscription(
  sessionId: string,
  text: string,
  confidence: number,
  audioUrl?: string
): Promise<VoiceSession | null> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  const result = await collection.findOneAndUpdate(
    { sessionId },
    {
      $push: {
        transcriptions: {
          timestamp: new Date(),
          text,
          confidence,
          audioUrl,
        },
      },
    },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function addAssistantResponse(
  sessionId: string,
  text: string,
  audioUrl?: string
): Promise<VoiceSession | null> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  const result = await collection.findOneAndUpdate(
    { sessionId },
    {
      $push: {
        responses: {
          timestamp: new Date(),
          assistantText: text,
          audioUrl,
        },
      },
    },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function completeVoiceSession(
  sessionId: string,
  result: 'successful' | 'abandoned' | 'error',
  errorMessage?: string
): Promise<VoiceSession | null> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  const now = new Date()
  const session = await collection.findOne({ sessionId })

  if (!session) return null

  const duration = Math.round((now.getTime() - session.startTime.getTime()) / 1000)

  const updateData: Partial<VoiceSession> = {
    endTime: now,
    duration,
    status: result === 'error' ? 'error' : 'completed',
    result,
  }

  if (errorMessage) {
    updateData.errorMessage = errorMessage
  }

  const updated = await collection.findOneAndUpdate({ sessionId }, { $set: updateData }, { returnDocument: 'after' })

  return updated.value || null
}

export async function getVoiceSession(sessionId: string): Promise<VoiceSession | null> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')
  return collection.findOne({ sessionId })
}

export async function getUserVoiceSessions(
  userId: string,
  limit: number = 20
): Promise<VoiceSession[]> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  return collection
    .find({ userId })
    .sort({ startTime: -1 })
    .limit(limit)
    .toArray()
}

export async function getSuccessfulTransactions(userId: string): Promise<VoiceSession[]> {
  const db = await connectDB()
  const collection = db.collection<VoiceSession>('voice_sessions')

  return collection
    .find({ userId, result: 'successful', intent: 'send_money' })
    .sort({ startTime: -1 })
    .limit(10)
    .toArray()
}
