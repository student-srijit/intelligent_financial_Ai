import { ObjectId } from 'mongodb'
import { connectDB } from '../mongodb'

export interface EducationalContent {
  _id?: ObjectId
  contentId: string
  type: 'dbt_guide' | 'upi_tutorial' | 'safety_tips' | 'fraud_prevention' | 'banking_basics'
  title: {
    hi: string
    ta: string
    gu: string
    te: string
    bn: string
    kn: string
  }
  description: {
    hi: string
    ta: string
    gu: string
    te: string
    bn: string
    kn: string
  }
  content: {
    [language: string]: {
      text?: string
      voiceUrl?: string // URL to ElevenLabs audio
      videoUrl?: string
      steps?: Array<{
        title: string
        description: string
        imageUrl?: string
        audioUrl?: string
      }>
    }
  }
  dbtInfo?: {
    schemeName: string
    eligibility: string[]
    benefits: string[]
    applicationProcess: string[]
    contactInfo: {
      phone?: string
      website?: string
    }
  }
  videoThumbnail?: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration: number // in minutes
  tags: string[]
  createdAt: Date
  updatedAt: Date
  isActive: boolean
}

export async function getEducationalContent(
  type?: EducationalContent['type'],
  language?: string,
  limit: number = 10
): Promise<EducationalContent[]> {
  const db = await connectDB()
  const collection = db.collection<EducationalContent>('educational_content')

  const query: any = { isActive: true }
  if (type) query.type = type

  return collection
    .find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()
}

export async function getEducationalContentById(contentId: string): Promise<EducationalContent | null> {
  const db = await connectDB()
  const collection = db.collection<EducationalContent>('educational_content')
  return collection.findOne({ contentId })
}

export async function getDbtSchemes(
  language: string = 'en'
): Promise<Array<Pick<EducationalContent, 'contentId' | 'title' | 'dbtInfo'>>> {
  const db = await connectDB()
  const collection = db.collection<EducationalContent>('educational_content')

  const schemes = await collection
    .find({ type: 'dbt_guide', isActive: true })
    .project({ contentId: 1, title: 1, dbtInfo: 1 })
    .toArray()

  return schemes
}

export async function searchContent(
  query: string,
  language: string = 'hi'
): Promise<EducationalContent[]> {
  const db = await connectDB()
  const collection = db.collection<EducationalContent>('educational_content')

  return collection
    .find({
      $text: { $search: query },
      isActive: true,
    })
    .limit(10)
    .toArray()
}
